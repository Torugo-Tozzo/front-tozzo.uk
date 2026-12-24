import { For, onMount } from "solid-js"
import { useLocation, useNavigate } from "@solidjs/router"
import {
  BarChart3,
  Bike,
  Bluetooth,
  CalendarDays,
  ChefHat,
  ChevronDown,
  ClipboardList,
  DollarSign,
  FileText,
  Hammer,
  Printer,
  ShoppingBag,
  Smartphone,
  Store,
  Users,
  UtensilsCrossed,
  WifiOff,
  Wrench,
} from "lucide-solid"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaSection, type AreaModule } from "@/components/landing/AreaSection"
import { ModuleShot } from "@/components/landing/ModuleShot"
import { PlanComparison } from "@/components/PlanComparison"
import { PricingCards } from "@/components/PricingCards"
import { useAuth } from "@/contexts/AuthContext"
import { useTranslation } from "@/i18n/solid"
import { formatCents } from "@/lib/money"
import { revealChildren } from "@/lib/reveal"

const SERVICE: AreaModule[] = [
  { id: "ORDERS", shot: "orders", icon: ClipboardList },
  { id: "KITCHEN", shot: "kitchen", icon: ChefHat },
  { id: "DELIVERIES", shot: "deliveries", icon: Bike },
]
const JOBS: AreaModule[] = [
  { id: "ESTIMATES", shot: "estimates", icon: FileText },
  { id: "SERVICE_ORDERS", shot: "service-orders", icon: ClipboardList },
  { id: "SERVICES", shot: "services", icon: Wrench },
]
const TEAM: AreaModule[] = [
  { id: "SCHEDULE", shot: "schedule", icon: CalendarDays },
  { id: "EMPLOYEES", shot: "employees", icon: Users },
  { id: "DEVICES", shot: "devices", icon: Smartphone },
]
const MANAGEMENT: AreaModule[] = [
  { id: "REPORTS", shot: "reports", icon: BarChart3 },
  { id: "SALES", shot: "sales", icon: DollarSign },
  { id: "PRODUCTS", shot: "products", icon: ShoppingBag },
]

// The modules each profile adds (src/domain/businessPreferences.ts); the shop
// profile has no module of its own yet.
const PROFILES = [
  { id: "FOOD", icon: UtensilsCrossed, modules: ["ORDERS", "KITCHEN", "DELIVERIES", "SCHEDULE"] },
  { id: "SERVICES", icon: Hammer, modules: ["SERVICES", "ESTIMATES", "SERVICE_ORDERS"] },
  { id: "STORE", icon: Store, modules: ["SALES", "PRODUCTS", "REPORTS"] },
] as const
const ALWAYS = ["SALES", "PRODUCTS", "EMPLOYEES", "DEVICES", "REPORTS"] as const

const APP_POINTS = [
  { id: "offline", icon: WifiOff },
  { id: "bluetooth", icon: Bluetooth },
  { id: "webPrint", icon: Printer },
] as const

const FAQ = ["free", "modules", "offline", "printer", "access"] as const

const RECEIPT = [
  { name: "X-Burger", quantity: 2, unitCents: 2490 },
  { name: "Batata Frita P", quantity: 1, unitCents: 1290 },
  { name: "Refrigerante Lata", quantity: 2, unitCents: 690 },
]
const RECEIPT_TOTAL = RECEIPT.reduce((sum, item) => sum + item.quantity * item.unitCents, 0)

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { t, language } = useTranslation("common")
  const { t: tSettings } = useTranslation("settings")
  const { t: tPrinter } = useTranslation("printer")

  // The page is a lazy chunk: on a direct visit to /#pricing the router looks
  // for the section before it exists.
  onMount(() => {
    const id = location.hash.slice(1)
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  })

  const startHref = () => isAuthenticated() ? "/dashboard" : "/login?tab=register"
  const startLabel = () => isAuthenticated() ? t("landing.nav.dashboard") : t("landing.startUsing")
  const handleSubscribe = () => {
    if (!isAuthenticated()) navigate("/login?tab=register")
    else navigate(user()?.establishment?.status === "ACTIVE" ? "/dashboard" : "/plan")
  }

  return (
    <>
      <section class="py-12 md:py-20">
        <div class="container mx-auto grid items-center gap-10 px-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h1 class="text-4xl font-bold tracking-tight [text-wrap:balance] md:text-5xl">{t("landing.heroTitle")}</h1>
            <p class="mt-5 max-w-xl text-lg text-muted-foreground">{t("landing.heroDescription")}</p>
            <div class="mt-8 flex flex-wrap gap-4">
              <a href={startHref()} class={buttonVariants({ size: "lg" })}>{startLabel()}</a>
              <a href="#pricing" class={buttonVariants({ size: "lg", variant: "outline" })}>{t("landing.viewPlans")}</a>
            </div>
          </div>
          <ModuleShot name="hero" alt={t("landing.heroImageAlt")} class="aspect-[16/10]" priority />
        </div>
      </section>

      <section aria-labelledby="profiles-title" class="border-t bg-muted/40 py-16 md:py-20">
        <div ref={revealChildren} class="container mx-auto px-4">
          <div class="max-w-2xl">
            <h2 id="profiles-title" class="text-3xl font-bold tracking-tight">{t("landing.profiles.title")}</h2>
            <p class="mt-3 text-lg text-muted-foreground">{t("landing.profiles.description")}</p>
          </div>
          <div ref={revealChildren} class="mt-8 grid gap-6 md:grid-cols-3">
            <For each={PROFILES}>
              {(profile) => {
                const Icon = profile.icon
                return (
                  <Card class="flex flex-col">
                    <CardHeader>
                      <Icon class="mb-2 h-6 w-6" aria-hidden="true" />
                      <CardTitle class="text-xl">{tSettings(`businessPreferences.profiles.${profile.id}`)}</CardTitle>
                      <p class="text-sm text-muted-foreground">{t(`landing.profiles.${profile.id}`)}</p>
                    </CardHeader>
                    <CardContent class="mt-auto">
                      <ul class="border-t text-sm">
                        <For each={profile.modules}>
                          {(module) => <li class="border-b border-dashed py-2 last:border-b-0">{tSettings(`businessPreferences.modules.${module}`)}</li>}
                        </For>
                      </ul>
                    </CardContent>
                  </Card>
                )
              }}
            </For>
          </div>
          <p class="mt-6 text-sm">
            <span class="font-medium">{t("landing.profiles.always")}: </span>
            <span class="text-muted-foreground">{ALWAYS.map((module) => tSettings(`businessPreferences.modules.${module}`)).join(", ")}</span>
          </p>
        </div>
      </section>

      <AreaSection id="service" area="service" modules={SERVICE} />
      <AreaSection id="jobs" area="jobs" modules={JOBS} class="bg-muted/40" />
      <AreaSection id="team" area="team" modules={TEAM} />
      <AreaSection id="management" area="management" modules={MANAGEMENT} class="bg-muted/40" />

      <section aria-labelledby="app-title" class="border-t py-16 md:py-20">
        <div ref={revealChildren} class="container mx-auto grid items-center gap-10 px-4 lg:grid-cols-2">
          <div>
            <h2 id="app-title" class="text-3xl font-bold tracking-tight">{t("landing.app.title")}</h2>
            <p class="mt-3 text-lg text-muted-foreground">{t("landing.app.description")}</p>
            <ul class="mt-6 border-t">
              <For each={APP_POINTS}>
                {(point) => {
                  const Icon = point.icon
                  return (
                    <li class="flex items-start gap-3 border-b border-dashed py-4 last:border-b-0">
                      <Icon class="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{t(`landing.app.${point.id}`)}</span>
                    </li>
                  )
                }}
              </For>
            </ul>
          </div>
          <div class="flex justify-center rounded-lg border border-dashed bg-muted/40 px-4 py-10">
            {/* The classes of the printed receipt (index.css), on white paper in both themes. */}
            <div class="receipt receipt--80mm max-w-full bg-white px-4 py-6 shadow-md">
              <div class="receipt__brand">{t("landing.app.sampleShop")}</div>
              <div class="receipt__title">{tPrinter("receiptTitleOrder", { id: 101 })}</div>
              <div class="receipt__meta">{t("landing.app.sampleTable")}</div>
              <hr class="receipt__rule" />
              <For each={RECEIPT}>
                {(item) => (
                  <div class="receipt__item">
                    <span class="receipt__item-name">{item.quantity}x {item.name}</span>
                    <span>{formatCents(item.quantity * item.unitCents, language())}</span>
                  </div>
                )}
              </For>
              <hr class="receipt__rule" />
              <div class="receipt__total">
                <span>{tPrinter("receiptTotal")}</span>
                <span>{formatCents(RECEIPT_TOTAL, language())}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" aria-labelledby="pricing-title" class="scroll-mt-16 border-t bg-muted/40 py-16 md:py-20">
        <div ref={revealChildren} class="container mx-auto px-4">
          <div class="max-w-2xl">
            <h2 id="pricing-title" class="text-3xl font-bold tracking-tight">{t("plans.title")}</h2>
            <p class="mt-3 text-lg text-muted-foreground">{t("plans.description")}</p>
          </div>
          <PricingCards
            currentPlan={isAuthenticated() ? user()?.establishment?.plan : null}
            onSelectFree={() => navigate(startHref())}
            freeLabel={isAuthenticated() ? undefined : t("landing.nav.signup")}
            onSelectPaid={handleSubscribe}
            onSelectEnterprise={handleSubscribe}
          />
          <div class="mt-12"><PlanComparison /></div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" class="scroll-mt-16 border-t py-16 md:py-20">
        <div ref={revealChildren} class="container mx-auto grid gap-8 px-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <h2 id="faq-title" class="text-3xl font-bold tracking-tight">{t("landing.faq.title")}</h2>
          <div class="border-t">
            <For each={FAQ}>
              {(item) => (
                <details class="group border-b">
                  <summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                    {t(`landing.faq.items.${item}.question`)}
                    <ChevronDown class="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p class="max-w-2xl pb-5 text-muted-foreground">{t(`landing.faq.items.${item}.answer`)}</p>
                </details>
              )}
            </For>
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-title" class="bg-foreground py-14 text-background">
        <div ref={revealChildren} class="container mx-auto flex flex-wrap items-center justify-between gap-6 px-4">
          <div class="max-w-2xl">
            <h2 id="cta-title" class="text-3xl font-bold tracking-tight">{t("landing.cta.title")}</h2>
            <p class="mt-2">{t("landing.cta.description")}</p>
          </div>
          <Button variant="outline" size="lg" class="text-foreground" onClick={() => navigate(startHref())}>{startLabel()}</Button>
        </div>
      </section>
    </>
  )
}
