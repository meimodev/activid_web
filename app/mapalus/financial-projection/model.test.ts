import { describe, expect, it } from "vitest";
import {
  COUNTED_KEYS, DEFAULTS, MONTHS, SCENARIOS, SERVICES,
  countedOnly, parseNumber, parseSettings, project, sameSettings, summarize,
  type CountedKey, type ScenarioId, type ServiceId, type Settings,
} from "./model";

const only = (...ids: ServiceId[]): Settings => ({
  ...DEFAULTS,
  on: { food: false, groceries: false, laundry: false, intercity: false, ...Object.fromEntries(ids.map((id) => [id, true])) },
});
const without = (key: CountedKey): Settings => ({ ...DEFAULTS, counted: { ...DEFAULTS.counted, [key]: false } });
const cash = (s: Settings) => project(s)[MONTHS - 1].cum;

// Read from the original mapalus-financial-model.html, scenario by scenario.
const EXPECTED: Record<ScenarioId, object> = {
  conservative: { peak: -23223000, peakMonth: 6, firstProfit: 7, payback: 18, breakEven: 42, end: 245298000 },
  base: { peak: -18567000, peakMonth: 3, firstProfit: 4, payback: 9, breakEven: 36, end: 492625500 },
  optimistic: { peak: -12996000, peakMonth: 2, firstProfit: 3, payback: 5, breakEven: 30, end: 900744000 },
};

describe("Mapalus projection", () => {
  it.each(Object.keys(EXPECTED) as ScenarioId[])("food alone matches the original model: %s", (id) => {
    const s = { ...DEFAULTS, ...SCENARIOS[id] };
    const months = project(s);
    const { trough, firstProfit, payback, breakEven } = summarize(s, months);
    expect({
      peak: trough.cum,
      peakMonth: trough.m,
      firstProfit: firstProfit?.m,
      payback: payback?.m,
      breakEven,
      end: months[MONTHS - 1].cum,
    }).toEqual(EXPECTED[id]);
  });

  it("reports no break-even when every order loses money", () => {
    const food = { ...DEFAULTS.services.food, commission: 0, serviceFee: 0, deliveryCut: 0 };
    const s = { ...DEFAULTS, services: { ...DEFAULTS.services, food } };
    expect(summarize(s, project(s))).toMatchObject({ breakEven: null, firstProfit: undefined, payback: undefined });
  });

  it.each([
    ["1.500.000", 1500000],
    ["2,5", 2.5],
    ["1.500,25", 1500.25],
    ["0.6", 0.6],
    ["Rp 25.000", 25000],
    ["", NaN],
    ["abc", NaN],
  ])("parses %j", (text, value) => expect(parseNumber(text)).toBe(value));

  it("adds up: every service's margin minus shared costs is the profit", () => {
    const all = project(only(...SERVICES));
    const none = project(only());
    all.forEach((r, i) => {
      const margins = SERVICES.reduce((total, id) => total + r.margins[id], 0);
      const alone = SERVICES.map((id) => project(only(id))[i]);
      expect(r.orders).toBe(alone.reduce((total, x) => total + x.orders, 0));
      SERVICES.forEach((id, n) => expect(r.margins[id]).toBe(alone[n].margins[id]));
      // The free server tier is shared, so server usage is the only cost that depends on the mix.
      expect(r.net).toBeCloseTo(margins + none[i].net - r.serverUsage, 3);
    });
  });

  it("opens a service, its ramp and its launch offers in its start month", () => {
    const months = project(only("groceries"));
    const { start, ramp, mult } = DEFAULTS.services.groceries;
    expect(months[start - 2].orders).toBe(0);
    expect(months[start - 1].ordersPerDay).toBe(Math.round(ramp[0] * mult));
    expect(months[start - 1].contrib).toBeLessThan(months[start + 2].contrib);
    expect(summarize(only("intercity"), project(only("intercity"))).breakEven).toBeGreaterThan(0);
  });

  it.each(COUNTED_KEYS)("leaving out %s raises the cash left and keeps its numbers", (key) => {
    expect(cash(without(key))).toBeGreaterThan(cash(DEFAULTS));
    expect(without(key).services).toEqual(DEFAULTS.services);
    expect(countedOnly(DEFAULTS)).toEqual(DEFAULTS);
  });

  it("has no sales and no break-even with every service off", () => {
    const s = only();
    const months = project(s);
    expect(months.every((r) => r.revenue === 0 && r.contrib === 0)).toBe(true);
    expect(summarize(s, months).breakEven).toBeNull();
  });

  it("reads saved settings in any key order and rejects missing or broken parts", () => {
    const reversed = Object.fromEntries(Object.entries(JSON.parse(JSON.stringify(DEFAULTS))).reverse());
    const parsed = parseSettings({ ...reversed, unknown: 1 });
    expect(parsed).toEqual(DEFAULTS);
    expect(sameSettings(parsed!, DEFAULTS)).toBe(true);
    expect(sameSettings(DEFAULTS, only("laundry"))).toBe(false);

    const food = DEFAULTS.services.food;
    for (const broken of [
      null, "text", {},
      { ...DEFAULTS, years: {} },
      { ...DEFAULTS, on: { food: true } },
      { ...DEFAULTS, services: { food } },
      { ...DEFAULTS, services: { ...DEFAULTS.services, food: { ...food, aov: "25000" } } },
      { ...DEFAULTS, services: { ...DEFAULTS.services, food: { ...food, aov: Infinity } } },
      { ...DEFAULTS, services: { ...DEFAULTS.services, food: { ...food, ramp: [1, 2] } } },
    ]) expect(parseSettings(broken)).toBeNull();
  });
});
