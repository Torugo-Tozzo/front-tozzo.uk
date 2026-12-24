import { For } from "solid-js"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useTranslation } from "@/i18n/solid"
import { formatNumber } from "@/i18n/format"
import { formatCents } from "@/lib/money"
import { PLAN_LIMITS, PLAN_PRICES } from "@/lib/plans"

/** The limits of each plan side by side, in the table style of the dashboard. */
export function PlanComparison() {
  const { t, language } = useTranslation("common")
  const { t: tSettings } = useTranslation("settings")
  const number = (value: number) => formatNumber(value, language())

  const rows = () => {
    const unlimited = t("plans.compare.unlimited")
    return [
      [t("plans.compare.products"), number(PLAN_LIMITS.freeProducts), unlimited, unlimited],
      [t("plans.compare.devices"), number(PLAN_LIMITS.freeDevices), number(PLAN_LIMITS.paidDevices),
        t("plans.compare.extraDevice", { price: formatCents(PLAN_PRICES.extraDeviceCents, language()) })],
      [t("plans.compare.prints"), number(PLAN_LIMITS.freePrintsPerDay), unlimited, unlimited],
      [t("plans.compare.reports"), number(PLAN_LIMITS.freeReportsPerMonth), unlimited, unlimited],
      [t("plans.compare.access"), t("plans.compare.ownerOnly"), t("plans.compare.ownerManagers"), t("plans.compare.ownerManagers")],
      [t("plans.compare.billing"), t("plans.compare.noCharge"), t("plans.compare.monthlyOrAnnual"), t("plans.compare.monthlyOnly")],
    ]
  }

  return (
    <div>
      <h3 id="plan-comparison" class="mb-4 text-xl font-semibold">{t("plans.compare.title")}</h3>
      {/* Focusable, so the keyboard can scroll it on a phone. */}
      <div role="region" aria-labelledby="plan-comparison" tabindex="0" class="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div class="min-w-[640px]">
      <Table aria-labelledby="plan-comparison" class="bg-card">
        <TableHeader>
          <TableRow>
            <TableHead scope="col" class="w-1/4">{t("plans.compare.limit")}</TableHead>
            <TableHead scope="col" class="w-1/4">{tSettings("plan.tiers.FREE")}</TableHead>
            <TableHead scope="col" class="w-1/4">{tSettings("plan.tiers.PAGO")}</TableHead>
            <TableHead scope="col" class="w-1/4">{tSettings("plan.tiers.ENTERPRISE")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <For each={rows()}>
            {([label, ...values]) => (
              <TableRow>
                <th scope="row" class="p-4 text-left align-middle font-medium">{label}</th>
                <For each={values}>{(value) => <TableCell>{value}</TableCell>}</For>
              </TableRow>
            )}
          </For>
        </TableBody>
      </Table>
      </div>
      </div>
    </div>
  )
}
