import { createSignal, For, Show } from "solid-js"
import type { Wrench } from "lucide-solid"

import { cn } from "@/lib/utils"
import { revealChildren } from "@/lib/reveal"
import { useTranslation } from "@/i18n/solid"
import { ModuleShot } from "./ModuleShot"

export type AreaName = "service" | "jobs" | "team" | "management"
export type LandingModule =
  | "ORDERS" | "KITCHEN" | "DELIVERIES"
  | "SERVICES" | "ESTIMATES" | "SERVICE_ORDERS"
  | "EMPLOYEES" | "SCHEDULE" | "DEVICES"
  | "SALES" | "PRODUCTS" | "REPORTS"

export interface AreaModule { id: LandingModule; shot: string; icon: typeof Wrench }

const FRAME = "aspect-[39/44] md:aspect-[16/10]"

/** One area of the app: its modules, picked like in the dashboard menu, and the screen of the chosen one. */
export function AreaSection(props: { id: string; area: AreaName; modules: AreaModule[]; class?: string }) {
  const { t } = useTranslation("common")
  const { t: tSettings } = useTranslation("settings")
  const [selected, setSelected] = createSignal(props.modules[0]!.id)
  const label = (id: LandingModule) => tSettings(`businessPreferences.modules.${id}`)
  const alt = (id: LandingModule) => t("landing.shotAlt", { module: label(id) })
  const current = () => props.modules.find((module) => module.id === selected())!

  return (
    <section id={props.id} aria-labelledby={`${props.id}-title`} class={cn("scroll-mt-16 border-t py-16 md:py-20", props.class)}>
      <div ref={revealChildren} class="container mx-auto px-4">
        <div class="max-w-2xl">
          <h2 id={`${props.id}-title`} class="text-3xl font-bold tracking-tight">{t(`landing.areas.${props.area}.title`)}</h2>
          <p class="mt-3 text-lg text-muted-foreground">{t(`landing.areas.${props.area}.description`)}</p>
        </div>
        <div class="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <ul class="border-l border-t border-r">
            <For each={props.modules}>
              {(module) => {
                const isSelected = () => selected() === module.id
                const Icon = module.icon
                return (
                  <li class="border-b">
                    <button
                      type="button"
                      aria-pressed={isSelected()}
                      onClick={() => setSelected(module.id)}
                      class={cn(
                        "flex w-full items-start gap-3 p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                        isSelected() ? "bg-primary text-primary-foreground focus-visible:ring-primary-foreground" : "hover:bg-accent",
                      )}
                    >
                      <Icon class="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>
                        <span class="block font-medium">{label(module.id)}</span>
                        <span class={cn("mt-1 block text-sm", !isSelected() && "text-muted-foreground")}>{t(`landing.modules.${module.id}`)}</span>
                      </span>
                    </button>
                    <Show when={isSelected()}>
                      <div class="border-t p-3 lg:hidden">
                        <ModuleShot name={module.shot} alt={alt(module.id)} class={FRAME} mobile />
                      </div>
                    </Show>
                  </li>
                )
              }}
            </For>
          </ul>
          <Show when={current()} keyed>
            {(module) => <ModuleShot name={module.shot} alt={alt(module.id)} class={cn("hidden lg:block", FRAME)} />}
          </Show>
        </div>
      </div>
    </section>
  )
}
