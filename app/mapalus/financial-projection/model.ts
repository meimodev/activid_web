// Three-year projection for the Mapalus services. Money is in Rupiah, 36 months from launch.

export const YEARS = 3;
export const MONTHS = YEARS * 12;

export const YEAR_KEYS = [
  "team", "salary", "infra", "mkt", "workspace", "transport", "phone", "admin", "support", "otherOps",
] as const;
export type YearKey = (typeof YEAR_KEYS)[number];

const OPS_KEYS: YearKey[] = ["workspace", "transport", "phone", "admin", "support", "otherOps"];

export const SERVICES = ["food", "groceries", "laundry", "intercity"] as const;
export type ServiceId = (typeof SERVICES)[number];

export const SERVICE_KEYS = [
  "start", "extraFixed", "mult", "aov", "commission", "selfDeliveryShare", "selfDeliveryCommission", "serviceFee",
  "deliveryFee", "deliveryCut", "promoNormal", "techCost", "freeMonths", "promoLaunch", "guaranteeMonths",
  "guaranteeCost",
] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export const SHARED_KEYS = ["serverFreeOrders", "infraPerOrder", "unpaidMonths"] as const;
export type SharedKey = (typeof SHARED_KEYS)[number];

/** Assumptions that can be left out of the projection without losing their numbers. */
export const COUNTED_KEYS = ["freeCommission", "promos", "guarantee", "team", "ops", "servers", "mkt"] as const;
export type CountedKey = (typeof COUNTED_KEYS)[number];

/**
 * `start` is the month the service opens; its launch offers and `ramp` count from there.
 * `mult` multiplies every month of `ramp`, which is orders per day.
 */
export type ServiceSettings = Record<ServiceKey, number> & { ramp: number[] };

export interface Settings {
  on: Record<ServiceId, boolean>;
  counted: Record<CountedKey, boolean>;
  services: Record<ServiceId, ServiceSettings>;
  shared: Record<SharedKey, number>;
  /** One value per year. */
  years: Record<YearKey, number[]>;
}
type Assumptions = Pick<Settings, "services" | "shared" | "years">;

const RAMP = [
  20, 35, 50, 65, 80, 95, 105, 115, 125, 135, 145, 150,
  165, 180, 195, 210, 225, 240, 255, 270, 290, 310, 330, 350,
  365, 375, 390, 400, 415, 425, 440, 450, 465, 475, 490, 500,
];
const rampShare = (share: number) => RAMP.map((v) => Math.round(v * share));

const FOOD: ServiceSettings = {
  start: 1, extraFixed: 0, mult: 0.6, aov: 25000, commission: 15, selfDeliveryShare: 0, selfDeliveryCommission: 0,
  serviceFee: 3000, deliveryFee: 8000, deliveryCut: 15, promoNormal: 1500, techCost: 500,
  freeMonths: 3, promoLaunch: 3000, guaranteeMonths: 2, guaranteeCost: 1000, ramp: RAMP,
};
// Food is the owner's model. The other three are starting estimates; the laundry order (4 kg at Rp 12.000)
// and the intercity fare are the prices shown in the Mapalus app.
const ADDED = { ...FOOD, extraFixed: 500000, guaranteeMonths: 0, guaranteeCost: 0 };
const BASE: Assumptions = {
  services: {
    food: FOOD,
    groceries: { ...ADDED, start: 7, aov: 75000, commission: 8, deliveryFee: 10000, ramp: rampShare(0.25) },
    laundry: { ...ADDED, start: 10, aov: 48000, deliveryFee: 14000, ramp: rampShare(0.12) },
    intercity: { ...ADDED, start: 13, aov: 85000, commission: 10, deliveryFee: 0, deliveryCut: 0, ramp: rampShare(0.06) },
  },
  shared: { serverFreeOrders: 100, infraPerOrder: 500, unpaidMonths: 12 },
  years: {
    team: [3, 3, 3],
    salary: [1000000, 2000000, 3000000],
    infra: [1000000, 1000000, 1500000],
    mkt: [3000000, 4000000, 5000000],
    workspace: [1000000, 1000000, 1000000],
    transport: [600000, 800000, 1000000],
    phone: [300000, 300000, 300000],
    admin: [100000, 100000, 100000],
    support: [100000, 150000, 200000],
    otherOps: [200000, 200000, 200000],
  },
};
const servicesWith = (mult: number, food: Partial<ServiceSettings>): Settings["services"] => ({
  food: { ...BASE.services.food, mult, ...food },
  groceries: { ...BASE.services.groceries, mult },
  laundry: { ...BASE.services.laundry, mult },
  intercity: { ...BASE.services.intercity, mult },
});

export const SCENARIOS = {
  conservative: {
    ...BASE,
    services: servicesWith(0.4, { aov: 20000, deliveryFee: 7000 }),
    years: {
      ...BASE.years,
      salary: [1000000, 1000000, 1000000],
      infra: [1000000, 1000000, 1000000],
      mkt: [3000000, 3000000, 3000000],
      transport: [600000, 600000, 600000],
      support: [100000, 100000, 100000],
    },
  },
  base: BASE,
  optimistic: {
    ...BASE,
    services: servicesWith(0.8, { aov: 30000, promoNormal: 1000, freeMonths: 2 }),
    years: {
      ...BASE.years,
      team: [3, 3, 4],
      salary: [1000000, 3000000, 4000000],
      infra: [1000000, 1500000, 2000000],
      mkt: [3000000, 5000000, 7000000],
      workspace: [1000000, 1000000, 1500000],
      transport: [600000, 1000000, 1200000],
      support: [100000, 200000, 300000],
    },
  },
} satisfies Record<string, Assumptions>;
export type ScenarioId = keyof typeof SCENARIOS;

/** Shown until the owner saves: the original food-only model. */
export const DEFAULTS: Settings = {
  on: { food: true, groceries: false, laundry: false, intercity: false },
  counted: { freeCommission: true, promos: true, guarantee: true, team: true, ops: true, servers: true, mkt: true },
  ...BASE,
};

const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isBoolean = (v: unknown): v is boolean => typeof v === "boolean";
const isList = (length: number) => (v: unknown): v is number[] =>
  Array.isArray(v) && v.length === length && v.every(isNumber);

function pick<K extends string, V>(keys: readonly K[], from: unknown, valid: (v: unknown) => v is V) {
  if (typeof from !== "object" || from === null) return null;
  const result = {} as Record<K, V>;
  for (const key of keys) {
    const value = (from as Record<string, unknown>)[key];
    if (!valid(value)) return null;
    result[key] = value;
  }
  return result;
}

/** Checks settings from the browser or the database. Keeps known fields only, always in the same order. */
export function parseSettings(value: unknown): Settings | null {
  if (typeof value !== "object" || value === null) return null;
  const s = value as Partial<Record<keyof Settings, unknown>>;
  const on = pick(SERVICES, s.on, isBoolean);
  const counted = pick(COUNTED_KEYS, s.counted, isBoolean);
  const shared = pick(SHARED_KEYS, s.shared, isNumber);
  const years = pick(YEAR_KEYS, s.years, isList(YEARS));
  const services = {} as Settings["services"];
  for (const id of SERVICES) {
    const from = (s.services as Record<string, unknown> | undefined)?.[id];
    const numbers = pick(SERVICE_KEYS, from, isNumber);
    const lists = pick(["ramp"], from, isList(MONTHS));
    if (!numbers || !lists) return null;
    services[id] = { ...numbers, ...lists };
  }
  return on && counted && shared && years ? { on, counted, services, shared, years } : null;
}

export const sameSettings = (a: Settings, b: Settings) =>
  JSON.stringify(parseSettings(a)) === JSON.stringify(parseSettings(b));

/** The settings with everything that is switched off set to zero. */
export function countedOnly(s: Settings): Settings {
  const { freeCommission, promos, guarantee, team, ops, servers, mkt } = s.counted;
  const services = { ...s.services };
  for (const id of SERVICES) {
    const x = services[id];
    services[id] = {
      ...x,
      extraFixed: ops ? x.extraFixed : 0,
      freeMonths: freeCommission ? x.freeMonths : 0,
      promoNormal: promos ? x.promoNormal : 0,
      promoLaunch: promos ? x.promoLaunch : 0,
      guaranteeMonths: guarantee ? x.guaranteeMonths : 0,
    };
  }
  const years = { ...s.years };
  const off: YearKey[] = [
    ...(team ? [] : ["salary" as const]), ...(ops ? [] : OPS_KEYS),
    ...(servers ? [] : ["infra" as const]), ...(mkt ? [] : ["mkt" as const]),
  ];
  for (const key of off) years[key] = years[key].map(() => 0);
  return { ...s, services, years, shared: { ...s.shared, infraPerOrder: servers ? s.shared.infraPerOrder : 0 } };
}

export const opsPerMonth = (s: Settings, year: number) =>
  OPS_KEYS.reduce((total, k) => total + s.years[k][year], 0);

export const teamPerMonth = (s: Settings, year: number) => s.years.team[year] * s.years.salary[year];

export const fixedPerMonth = (s: Settings, year: number) =>
  teamPerMonth(s, year) + opsPerMonth(s, year) + s.years.infra[year] + s.years.mkt[year];

/** What one order earns and costs, before servers and fixed costs. */
export function perOrder(s: ServiceSettings, free: boolean, guaranteed: boolean) {
  const selfShare = s.selfDeliveryShare / 100;
  const commission = free
    ? 0
    : s.aov * (((1 - selfShare) * s.commission) / 100 + (selfShare * s.selfDeliveryCommission) / 100);
  const deliveryCut = ((1 - selfShare) * s.deliveryFee * s.deliveryCut) / 100;
  const take = commission + s.serviceFee + deliveryCut;
  const promo = free ? s.promoLaunch : s.promoNormal;
  const guarantee = guaranteed ? s.guaranteeCost : 0;
  return { commission, deliveryCut, take, promo, guarantee, left: take - promo - s.techCost - guarantee };
}

export interface Month {
  m: number;
  ordersPerDay: number;
  orders: number;
  gmv: number;
  revenue: number;
  /** Left from an average order before fixed costs. */
  contrib: number;
  serverUsage: number;
  team: number;
  /** Shared operations plus the extra costs of each open service. */
  ops: number;
  infra: number;
  mkt: number;
  /** Every fixed cost except the team. */
  other: number;
  fixed: number;
  net: number;
  cum: number;
  /** Per service: left from its orders after its own extra costs, before shared costs. */
  margins: Record<ServiceId, number>;
}

const isActive = (s: Settings) => (id: ServiceId) => s.on[id];

export function project(input: Settings): Month[] {
  const s = countedOnly(input);
  const active = SERVICES.filter(isActive(s));
  let cum = 0;
  return Array.from({ length: MONTHS }, (_, i) => {
    const m = i + 1;
    const year = Math.floor(i / 12);
    const margins = { food: 0, groceries: 0, laundry: 0, intercity: 0 };
    let ordersPerDay = 0;
    let gmv = 0;
    let revenue = 0;
    let earned = 0;
    let extra = 0;
    for (const id of active) {
      const x = s.services[id];
      const age = m - Math.max(1, Math.round(x.start)) + 1;
      if (age < 1) continue;
      const perDay = Math.round(x.ramp[age - 1] * x.mult);
      const orders = perDay * 30;
      const order = perOrder(x, age <= x.freeMonths, age <= x.guaranteeMonths);
      ordersPerDay += perDay;
      gmv += orders * x.aov;
      revenue += orders * order.take;
      earned += orders * order.left;
      extra += x.extraFixed;
      margins[id] = orders * order.left - x.extraFixed;
    }
    const orders = ordersPerDay * 30;
    const serverUsage = Math.max(0, ordersPerDay - s.shared.serverFreeOrders) * 30 * s.shared.infraPerOrder;
    const team = m <= s.shared.unpaidMonths ? 0 : teamPerMonth(s, year);
    const ops = opsPerMonth(s, year) + extra;
    const infra = s.years.infra[year] + serverUsage;
    const mkt = s.years.mkt[year];
    const other = infra + mkt + ops;
    const fixed = team + other;
    const net = earned - fixed;
    cum += net;
    return {
      m, ordersPerDay, orders, gmv, revenue, contrib: orders ? earned / orders : 0,
      serverUsage, team, ops, infra, mkt, other, fixed, net, cum, margins,
    };
  });
}

/** Left per order once launch offers have ended, weighted by each service's year 1 orders. */
function steadyContrib(s: Settings) {
  const active = SERVICES.filter(isActive(s)).map((id) => {
    const x = s.services[id];
    const age = Math.min(MONTHS, Math.max(x.freeMonths, x.guaranteeMonths) + 1);
    const openMonths = Math.max(0, 13 - Math.max(1, Math.round(x.start)));
    return {
      left: perOrder(x, age <= x.freeMonths, age <= x.guaranteeMonths).left,
      orders: x.ramp.slice(0, openMonths).reduce((total, v) => total + Math.round(v * x.mult), 0),
    };
  });
  const orders = active.reduce((total, x) => total + x.orders, 0);
  // None open in year 1: count them equally.
  return active.reduce((total, x) => total + x.left * (orders ? x.orders / orders : 1 / active.length), 0);
}

export function summarize(input: Settings, months: Month[]) {
  const s = countedOnly(input);
  const trough = months.reduce((low, r) => (r.cum < low.cum ? r : low));
  const contrib = steadyContrib(s);
  const fixedYear1 = months[11].fixed - months[11].serverUsage;
  let breakEven: number | null = null;
  for (let d = 1; d <= 20000; d++) {
    const servers = Math.max(0, d - s.shared.serverFreeOrders) * 30 * s.shared.infraPerOrder;
    if (d * 30 * contrib - servers - fixedYear1 >= 0) {
      breakEven = d;
      break;
    }
  }
  return {
    trough,
    firstProfit: months.find((r) => r.net > 0),
    payback: trough.cum < 0 ? months.find((r) => r.m > trough.m && r.cum >= 0) : undefined,
    /** Orders per day that cover year 1 fixed costs, or null if no volume does. */
    breakEven,
  };
}

/** Reads Indonesian-style numbers: "1.500.000", "2,5", "Rp 25.000". NaN when it is not a number. */
export function parseNumber(text: string): number {
  let t = text.replace(/\s|rp/gi, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  return parseFloat(t);
}
