// What the API sells and enforces: prices from internal/billing/service.go,
// limits from internal/plan/plan.go (api-tozzo.uk). Keep them in step.
export const PLAN_PRICES = {
  paidMonthlyCents: 1490,
  paidAnnualCents: 6091,
  enterpriseMonthlyCents: 7990,
  extraDeviceCents: 800,
} as const

/** Rounded up, so the monthly figure never promises less than the annual charge. */
export const PAID_ANNUAL_PER_MONTH_CENTS = Math.ceil(PLAN_PRICES.paidAnnualCents / 12)

export const PLAN_LIMITS = {
  freeProducts: 60,
  freeDevices: 3,
  freePrintsPerDay: 30,
  freeReportsPerMonth: 5,
  paidDevices: 8,
} as const
