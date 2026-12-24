import { createSignal, For, Show, type JSX } from "solid-js"
import { useTranslation } from "@/i18n/solid"
import { Check } from "lucide-solid"

import type { Establishment } from "@/domain/user"
import { cn } from "@/lib/utils"
import { formatCents } from "@/lib/money"
import { PAID_ANNUAL_PER_MONTH_CENTS, PLAN_PRICES } from "@/lib/plans"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

type PricingCardsProps = {
  currentPlan?: Establishment['plan'] | null
  onSelectFree?: () => void
  freeLabel?: string
  onSelectPaid: (interval: 'monthly' | 'annual') => void
  onSelectEnterprise: () => void
  loading?: boolean
  checkoutDisabled?: boolean
}

function PlanCard(props: {
  name: string
  description: string
  price: string
  unit?: string
  note?: string
  features: string[]
  current: boolean
  /**
   * Each tier has its own frame, so no two look like a pair: dashed for Free,
   * a double line for Pro and an inverted header (like the tables and the
   * active menu item) for Enterprise.
   */
  frame: "dashed" | "inverted" | "double"
  action?: JSX.Element
}) {
  const { t } = useTranslation("common")
  return (
    <Card
      class={cn(
        "flex flex-col overflow-hidden",
        props.frame === "dashed" && "border-dashed",
        props.frame === "double" && "outline outline-1 outline-offset-2 outline-foreground",
      )}
    >
      <CardHeader
        class={cn(
          "border-b md:min-h-32",
          props.frame === "dashed" && "border-dashed",
          props.frame === "inverted" && "bg-foreground text-background",
        )}
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{props.name}</CardTitle>
          <Show when={props.current}>
            <span class="rounded-full border border-current px-2 py-0.5 text-xs font-medium">{t("plans.currentPlan")}</span>
          </Show>
        </div>
        <CardDescription class={cn(props.frame === "inverted" && "text-background")}>{props.description}</CardDescription>
      </CardHeader>
      <CardContent class="flex-1 pt-6">
        <p>
          <span class="text-4xl font-bold tabular-nums">{props.price}</span>
          <span class="text-muted-foreground">{props.unit}</span>
        </p>
        <p class="mt-1 min-h-5 text-sm text-muted-foreground">{props.note}</p>
        <ul class="mt-4 text-sm">
          <For each={props.features}>
            {(feature) => (
              <li class="flex items-start gap-2 border-b border-dashed py-2 last:border-b-0">
                <Check class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{feature}</span>
              </li>
            )}
          </For>
        </ul>
      </CardContent>
      <Show when={props.action}><CardFooter>{props.action}</CardFooter></Show>
    </Card>
  )
}

export function PricingCards(props: PricingCardsProps) {
  const { t, language } = useTranslation("common")
  const { t: tSettings } = useTranslation("settings")
  const [interval, setInterval] = createSignal<'monthly' | 'annual'>('monthly')
  const isAnnual = () => interval() === 'annual'
  const price = (cents: number) => formatCents(cents, language())

  return (
    <div class="mt-8">
      <div class="mb-6 flex justify-center gap-2" role="group" aria-label={t("plans.title")}>
        <Button
          type="button"
          variant={isAnnual() ? "outline" : "default"}
          aria-pressed={!isAnnual()}
          onClick={() => setInterval('monthly')}
        >
          {t("plans.monthly")}
        </Button>
        <Button
          type="button"
          variant={isAnnual() ? "default" : "outline"}
          aria-pressed={isAnnual()}
          onClick={() => setInterval('annual')}
        >
          {t("plans.annual")}
        </Button>
      </div>

      <div class="grid gap-6 md:grid-cols-3">
        <PlanCard
          frame="dashed"
          name={tSettings("plan.tiers.FREE")}
          description={t("plans.freeDescription")}
          price={price(0)}
          features={[
            t("plans.features.freeProducts"),
            t("plans.features.freeDevices"),
            t("plans.features.freePrints"),
            t("plans.features.freeReports"),
          ]}
          current={props.currentPlan === "FREE"}
          action={props.onSelectFree && (
            <Button variant="outline" onClick={() => props.onSelectFree?.()} disabled={props.loading} class="w-full">
              {props.freeLabel ?? t("plans.continueFree")}
            </Button>
          )}
        />
        <PlanCard
          frame="double"
          name={tSettings("plan.tiers.PAGO")}
          description={t("plans.paidDescription")}
          price={price(isAnnual() ? PLAN_PRICES.paidAnnualCents : PLAN_PRICES.paidMonthlyCents)}
          unit={isAnnual() ? t("plans.annualUnit") : t("plans.monthlyUnit")}
          note={isAnnual() ? t("plans.equivalentMonthly", { price: price(PAID_ANNUAL_PER_MONTH_CENTS) }) : undefined}
          features={[
            t("plans.features.unlimitedAll"),
            t("plans.features.pagoDevices"),
            t("plans.features.prioritySupport"),
            isAnnual() ? t("plans.features.annualBilling") : t("plans.features.cancelAnytime"),
          ]}
          current={props.currentPlan === "PAID" || props.currentPlan === "LEGACY_PAID"}
          action={(
            <Button onClick={() => props.onSelectPaid(interval())} disabled={props.loading || props.checkoutDisabled} class="w-full">
              {props.loading ? t("processing") : isAnnual() ? t("plans.subscribeAnnual") : t("plans.subscribeMonthly")}
            </Button>
          )}
        />
        <PlanCard
          frame="inverted"
          name={t("plans.enterpriseTitle")}
          description={t("plans.enterpriseDescription")}
          price={price(PLAN_PRICES.enterpriseMonthlyCents)}
          unit={t("plans.monthlyUnit")}
          features={[
            t("plans.features.unlimitedAll"),
            t("plans.features.enterpriseDevices"),
            t("plans.enterpriseExtraDevice"),
          ]}
          current={props.currentPlan === "ENTERPRISE"}
          action={(
            <Button onClick={() => props.onSelectEnterprise()} disabled={props.loading || props.checkoutDisabled} class="w-full">
              {props.loading ? t("processing") : t("plans.subscribeEnterprise")}
            </Button>
          )}
        />
      </div>
    </div>
  )
}
