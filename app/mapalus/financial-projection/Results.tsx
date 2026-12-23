"use client";

import { CashChart } from "./CashChart";
import { Card, Choices } from "./controls";
import { count, jt, monthLabel, rp, sign } from "./format";
import { serviceField } from "./copy";
import { useCopy } from "./language";
import {
  MONTHS, SERVICES, YEARS, countedOnly, perOrder, summarize,
  type Month, type ServiceId, type Settings,
} from "./model";

type Amount = Exclude<keyof Month, "margins">;

const YEAR_INDEXES = Array.from({ length: YEARS }, (_, i) => i);
const YEAR_ROWS = ["gmv", "revenue", "team", "ops", "serverUsage", "infra", "mkt"] as const;

export function Results({ settings, months, service, onService }: {
  settings: Settings;
  months: Month[];
  service: ServiceId;
  onService: (id: ServiceId) => void;
}) {
  const t = useCopy();
  const { trough, firstProfit, payback, breakEven } = summarize(settings, months);
  const years = YEAR_INDEXES.map((y) => months.slice(y * 12, y * 12 + 12));
  const sum = (list: Month[], key: Amount) => list.reduce((total, r) => total + r[key], 0);
  const active = SERVICES.filter((id) => settings.on[id]);
  const margin = (list: Month[], ids: readonly ServiceId[]) =>
    list.reduce((total, r) => ids.reduce((x, id) => x + r.margins[id], total), 0);
  const lastYear = years[YEARS - 1];
  const never = t.never(YEARS);

  const money = (v: number) => `Rp ${jt(v)} jt`;

  const kpis: [title: string, value: string, detail: string][] = [
    trough.cum < 0
      ? [t.need, money(-trough.cum), t.needAt(monthLabel(t, trough.m), trough.m)]
      : [t.need, t.needNone, t.needNoneDetail],
    [t.firstProfit, firstProfit ? t.month(firstProfit.m) : never, firstProfit ? monthLabel(t, firstProfit.m) : t.firstProfitDetail],
    [t.payback, trough.cum >= 0 ? t.paybackStart : payback ? t.month(payback.m) : never, payback ? monthLabel(t, payback.m) : t.paybackDetail],
    [t.breakEven, breakEven === null ? t.breakEvenNever : t.ordersPerDay(count(breakEven)), t.breakEvenDetail],
    [t.yearProfit(YEARS), money(sum(lastYear, "net")), t.yearRevenue(money(sum(lastYear, "revenue")))],
    [t.cashAfter(YEARS), money(months[MONTHS - 1].cum), t.cashAfterDetail],
  ];

  return (
    <div className="fp-results">
      <dl className="fp-kpis">
        {kpis.map(([title, value, detail]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>
              <b>{value}</b>
              {detail}
            </dd>
          </div>
        ))}
      </dl>

      <Card title={t.chart}>
        <CashChart months={months} trough={trough} />
        <p className="fp-note">{t.chartNote}</p>
      </Card>

      <Card title={t.unit}>
        <Choices options={SERVICES.map((id) => [id, t.services[id]] as const)} value={service} onChange={onService} />
        <UnitTable settings={settings} id={service} />
      </Card>

      <Card title={t.byService}>
        <div className="fp-scroll" tabIndex={0} role="region" aria-label={t.byServiceTable}>
          <table>
            <thead>
              <tr>
                <td />
                {YEAR_INDEXES.map((i) => <th key={i} scope="col">{t.year(i + 1)}</th>)}
                <th scope="col">{t.years(YEARS)}</th>
              </tr>
            </thead>
            <tbody>
              {active.map((id) => (
                <tr key={id}>
                  <th scope="row">{t.services[id]}</th>
                  {[...years, months].map((list, i) => {
                    const left = margin(list, [id]);
                    return <td key={i} className={sign(left)}>{jt(left)}</td>;
                  })}
                </tr>
              ))}
              <tr>
                <th scope="row">{t.sharedCosts}</th>
                {[...years, months].map((list, i) => <td key={i}>{jt(sum(list, "net") - margin(list, active))}</td>)}
              </tr>
              <tr className="fp-strong">
                <th scope="row">{t.yearlyRows.net}</th>
                {[...years, months].map((list, i) => {
                  const net = sum(list, "net");
                  return <td key={i} className={sign(net)}>{jt(net)}</td>;
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="fp-note">{t.byServiceNote}</p>
      </Card>

      <Card title={t.yearly}>
        <div className="fp-scroll" tabIndex={0} role="region" aria-label={t.yearlyTable}>
          <table>
            <thead>
              <tr>
                <td />
                {YEAR_INDEXES.map((i) => <th key={i} scope="col">{t.year(i + 1)}</th>)}
                <th scope="col">{t.years(YEARS)}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{t.yearlyRows.ordersPerDay}</th>
                {years.map((y) => <td key={y[0].m}>{count(y[11].ordersPerDay)}</td>)}
                <td />
              </tr>
              <tr>
                <th scope="row">{t.yearlyRows.orders}</th>
                {[...years, months].map((list, i) => <td key={i}>{count(sum(list, "orders"))}</td>)}
              </tr>
              {YEAR_ROWS.map((key) => (
                <tr key={key}>
                  <th scope="row">{t.yearlyRows[key]}</th>
                  {[...years, months].map((list, i) => <td key={i}>{jt(sum(list, key))}</td>)}
                </tr>
              ))}
              <tr className="fp-strong">
                <th scope="row">{t.yearlyRows.net}</th>
                {[...years, months].map((list, i) => {
                  const net = sum(list, "net");
                  return <td key={i} className={sign(net)}>{jt(net)}</td>;
                })}
              </tr>
              <tr>
                <th scope="row">{t.yearlyRows.cum}</th>
                {years.map((y) => <td key={y[0].m} className={sign(y[11].cum)}>{jt(y[11].cum)}</td>)}
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <details className="fp-card">
        <summary>{t.monthly(MONTHS)}</summary>
        <div className="fp-scroll" tabIndex={0} role="region" aria-label={t.monthlyTable}>
          <table>
            <thead>
              <tr>
                {t.monthlyColumns.map((label) => <th key={label} scope="col">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {months.map((r) => (
                <tr key={r.m}>
                  <th scope="row">{r.m} · {monthLabel(t, r.m)}</th>
                  <td>{count(r.ordersPerDay)}</td>
                  <td>{jt(r.gmv)}</td>
                  <td>{jt(r.revenue)}</td>
                  <td className={sign(r.contrib)}>{rp(r.contrib)}</td>
                  <td>{jt(r.team)}</td>
                  <td>{jt(r.other)}</td>
                  <td className={sign(r.net)}>{jt(r.net)}</td>
                  <td className={sign(r.cum)}>{jt(r.cum)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function UnitTable({ settings, id }: { settings: Settings; id: ServiceId }) {
  const t = useCopy();
  const { services, shared } = countedOnly(settings);
  const s = services[id];
  const label = t.unitRows;
  const months = [perOrder(s, false, false)];
  const hasLaunch = s.freeMonths > 0 || s.guaranteeMonths > 0;
  if (hasLaunch) months.push(perOrder(s, s.freeMonths > 0, s.guaranteeMonths > 0));

  const trip = id === "intercity";
  type Order = (typeof months)[number];
  const rows: [label: string, value: (o: Order) => number, total?: boolean][] = [
    [serviceField(t, id, "commission")[0], (o) => o.commission],
    [label.serviceFee, () => s.serviceFee],
    ...(trip ? [] : [[label.deliveryCut, (o: Order) => o.deliveryCut] satisfies [string, (o: Order) => number]]),
    [label.take, (o) => o.take, true],
    [label.promo, (o) => -o.promo],
    [label.tech, () => -s.techCost],
    [label.guarantee, (o) => -o.guarantee],
    [label.left, (o) => o.left, true],
    [label.server(count(shared.serverFreeOrders)), () => -shared.infraPerOrder],
    [
      trip ? label.driverTrip : label.driver,
      (o) => (trip ? s.aov - o.commission : s.deliveryFee * (1 - s.deliveryCut / 100)) + o.guarantee,
    ],
  ];

  return (
    <div className="fp-scroll" tabIndex={0} role="region" aria-label={t.unitTable}>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">{t.normalMonth}</th>
            {hasLaunch && <th scope="col">{t.launchMonth}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, value, total]) => (
            <tr key={name} className={total ? "fp-strong" : undefined}>
              <th scope="row">{name}</th>
              {months.map((o, i) => (
                <td key={i} className={total ? sign(value(o)) : undefined}>{rp(value(o) + 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
