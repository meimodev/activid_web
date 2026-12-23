"use client";

import { useState } from "react";
import { Card, Choices, NumberField, Switch } from "./controls";
import { serviceField } from "./copy";
import { rp } from "./format";
import { useCopy } from "./language";
import {
  COUNTED_KEYS, MONTHS, SCENARIOS, SERVICES, YEARS, YEAR_KEYS,
  countedOnly, fixedPerMonth, opsPerMonth, project, sameSettings, teamPerMonth,
  type ScenarioId, type ServiceId, type ServiceKey, type ServiceSettings, type Settings, type SharedKey, type YearKey,
} from "./model";
import { Results } from "./Results";
import { SaveBar } from "./SaveBar";
import type { SavedProjection } from "./store";

const SCENARIO_IDS = Object.keys(SCENARIOS) as ScenarioId[];
const NO_SERVICES = { food: false, groceries: false, laundry: false, intercity: false };

const VOLUME_FIELDS: ServiceKey[] = ["start", "mult", "extraFixed"];
const ORDER_FIELDS: ServiceKey[] = [
  "aov", "commission", "selfDeliveryShare", "selfDeliveryCommission", "serviceFee", "deliveryFee", "deliveryCut",
  "promoNormal", "techCost",
];
/** A ride has no separate delivery: the fare is the order. */
const DELIVERY_FIELDS: ServiceKey[] = ["selfDeliveryShare", "selfDeliveryCommission", "deliveryFee", "deliveryCut"];
const LAUNCH_FIELDS: ServiceKey[] = ["freeMonths", "promoLaunch", "guaranteeMonths", "guaranteeCost"];
const SHARED_FIELDS: SharedKey[] = ["serverFreeOrders", "infraPerOrder", "unpaidMonths"];
const YEAR_GROUPS: {
  title: "team" | "ops" | "serversMarketing";
  fields: YearKey[];
  total?: { label: "teamTotal" | "opsTotal"; of: (s: Settings, year: number) => number };
}[] = [
  { title: "team", fields: ["team", "salary"], total: { label: "teamTotal", of: teamPerMonth } },
  {
    title: "ops",
    fields: ["workspace", "transport", "phone", "admin", "support", "otherOps"],
    total: { label: "opsTotal", of: opsPerMonth },
  },
  { title: "serversMarketing", fields: ["infra", "mkt"] },
];

const replaceAt = (list: number[], index: number, value: number) => list.map((v, i) => (i === index ? value : v));

function YearChoice({ value, onChange }: { value: number; onChange: (year: number) => void }) {
  const t = useCopy();
  return <Choices options={Array.from({ length: YEARS }, (_, i) => [i, t.year(i + 1)] as const)} value={value} onChange={onChange} />;
}

export function Projection({ saved, canEdit }: { saved: SavedProjection; canEdit: boolean }) {
  const t = useCopy();
  const [settings, setSettings] = useState(saved.settings);
  const [service, setService] = useState<ServiceId>("food");
  const [copied, setCopied] = useState<"done" | "blocked" | null>(null);
  const months = project(settings);

  const update = (next: Settings) => {
    setSettings(next);
    setCopied(null);
  };
  const setOn = (id: ServiceId, on: boolean) => {
    update({ ...settings, on: { ...settings.on, [id]: on } });
    if (on) setService(id);
  };
  const copyJson = () =>
    navigator.clipboard.writeText(JSON.stringify(settings)).then(() => setCopied("done"), () => setCopied("blocked"));

  return (
    <>
      <div className="fp-grid">
        <Card title={t.include} className="fp-include">
          <h3>{t.includeServices}</h3>
          <div className="fp-switches fp-switches--services">
            {SERVICES.map((id) => (
              <Switch
                key={id}
                label={t.services[id]}
                detail={t.opens(settings.services[id].start)}
                on={settings.on[id]}
                onChange={(on) => setOn(id, on)}
              />
            ))}
          </div>
          <h3>{t.includeAssumptions}</h3>
          <div className="fp-switches">
            {COUNTED_KEYS.map((key) => (
              <Switch
                key={key}
                label={t.counted[key]}
                on={settings.counted[key]}
                onChange={(on) => update({ ...settings, counted: { ...settings.counted, [key]: on } })}
              />
            ))}
          </div>
          <p className="fp-note">{t.includeNote}</p>
        </Card>

        <div className="fp-inputs">
          <Card title={t.scenario} className="fp-scenario">
            <div className="fp-buttons">
              {SCENARIO_IDS.map((id) => {
                const next = { ...settings, ...SCENARIOS[id] };
                return (
                  <button key={id} type="button" aria-pressed={sameSettings(settings, next)} onClick={() => update(next)}>
                    {t.scenarios[id]}
                  </button>
                );
              })}
            </div>
            <p className="fp-note">{t.scenarioNote}</p>
            <div className="fp-buttons">
              <button type="button" onClick={copyJson}>{t.copyJson}</button>
            </div>
            <p className="fp-note" role="status">
              {copied === "done" && t.copied}
              {copied === "blocked" && t.copyBlocked}
            </p>
            {copied === "blocked" && (
              <textarea readOnly aria-label={t.json} value={JSON.stringify(settings)} onFocus={(e) => e.target.select()} />
            )}
          </Card>

          <Card title={t.perService}>
            <Choices options={SERVICES.map((id) => [id, t.services[id]] as const)} value={service} onChange={setService} />
            <ServiceInputs
              id={service}
              values={settings.services[service]}
              onChange={(values) => update({ ...settings, services: { ...settings.services, [service]: values } })}
            />
            <div className="fp-buttons">
              <button type="button" onClick={() => update({ ...settings, on: { ...NO_SERVICES, [service]: true } })}>
                {t.showOnly(t.services[service])}
              </button>
              {!SERVICES.every((id) => settings.on[id]) && (
                <button
                  type="button"
                  onClick={() => update({ ...settings, on: { food: true, groceries: true, laundry: true, intercity: true } })}
                >
                  {t.showAll}
                </button>
              )}
            </div>
          </Card>

          <SharedInputs settings={settings} onChange={update} />
        </div>

        <Results settings={settings} months={months} service={service} onService={setService} />
      </div>
      <SaveBar
        saved={saved}
        settings={settings}
        cash={months[MONTHS - 1].cum}
        canEdit={canEdit}
        onUndo={() => update(saved.settings)}
      />
    </>
  );
}

function ServiceInputs({ id, values, onChange }: {
  id: ServiceId;
  values: ServiceSettings;
  onChange: (values: ServiceSettings) => void;
}) {
  const t = useCopy();
  const [year, setYear] = useState(0);
  const fields = (keys: ServiceKey[]) =>
    keys.map((key) => {
      const [label, unit] = serviceField(t, id, key);
      return (
        <NumberField
          key={key}
          label={label}
          unit={unit}
          value={values[key]}
          onChange={(value) => onChange({ ...values, [key]: value })}
        />
      );
    });

  return (
    <>
      {fields(VOLUME_FIELDS)}
      <h3>{t.perOrder}</h3>
      {fields(id === "intercity" ? ORDER_FIELDS.filter((key) => !DELIVERY_FIELDS.includes(key)) : ORDER_FIELDS)}
      <h3>{t.launch}</h3>
      {fields(LAUNCH_FIELDS)}
      <h3>{t.ramp}</h3>
      <p className="fp-note">{t.rampNote}</p>
      <YearChoice value={year} onChange={setYear} />
      <div className="fp-ramp">
        {Array.from({ length: 12 }, (_, i) => year * 12 + i).map((i) => (
          <NumberField
            key={i}
            label={t.month(i + 1)}
            value={values.ramp[i]}
            onChange={(value) => onChange({ ...values, ramp: replaceAt(values.ramp, i, value) })}
          />
        ))}
      </div>
    </>
  );
}

function SharedInputs({ settings, onChange }: { settings: Settings; onChange: (settings: Settings) => void }) {
  const t = useCopy();
  const [year, setYear] = useState(0);
  const copyYearForward = () => {
    const years = { ...settings.years };
    for (const key of YEAR_KEYS) years[key] = years[key].map((v, i) => (i > year ? years[key][year] : v));
    onChange({ ...settings, years });
  };

  return (
    <Card title={t.shared}>
      {SHARED_FIELDS.map((key) => (
        <NumberField
          key={key}
          label={t.sharedSettings[key][0]}
          unit={t.sharedSettings[key][1]}
          value={settings.shared[key]}
          onChange={(value) => onChange({ ...settings, shared: { ...settings.shared, [key]: value } })}
        />
      ))}
      <YearChoice value={year} onChange={setYear} />
      {YEAR_GROUPS.map((group) => (
        <div key={group.title}>
          <h3>{t[group.title]}</h3>
          {group.fields.map((key) => (
            <NumberField
              key={`${key}-${year}`}
              label={t.yearSettings[key][0]}
              unit={t.yearSettings[key][1]}
              value={settings.years[key][year]}
              onChange={(value) =>
                onChange({ ...settings, years: { ...settings.years, [key]: replaceAt(settings.years[key], year, value) } })
              }
            />
          ))}
          {group.total && (
            <p className="fp-total">
              <span>{t[group.total.label]}</span>
              <span>{rp(group.total.of(settings, year))}</span>
            </p>
          )}
        </div>
      ))}
      <p className="fp-total">
        <span>{t.fixedTotal}</span>
        <span>{rp(fixedPerMonth(countedOnly(settings), year))}</span>
      </p>
      <button type="button" className="fp-wide" onClick={copyYearForward} disabled={year === YEARS - 1}>
        {t.copyForward}
      </button>
    </Card>
  );
}
