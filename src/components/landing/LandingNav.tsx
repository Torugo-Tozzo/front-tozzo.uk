import { createSignal, For, onCleanup, onMount, Show } from "solid-js"
import { Menu, X } from "lucide-solid"

import { Button, buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useTranslation } from "@/i18n/solid"

const SECTIONS = ["service", "jobs", "team", "management", "pricing", "faq"] as const

/** Section links of the landing, inside the Navbar: inline from lg up, a menu below it. */
export function LandingNav() {
  const { t } = useTranslation("common")
  const { t: tNavigation } = useTranslation("navigation")
  const { isAuthenticated } = useAuth()
  const [open, setOpen] = createSignal(false)
  let trigger: HTMLButtonElement | undefined

  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !open()) return
      setOpen(false)
      trigger?.focus()
    }
    window.addEventListener("keydown", onKeyDown)
    onCleanup(() => window.removeEventListener("keydown", onKeyDown))
  })

  return (
    <>
      <nav aria-label={t("landing.nav.label")} class="hidden lg:block">
        <ul class="flex items-center gap-1">
          <For each={SECTIONS}>
            {(section) => (
              <li><a href={`#${section}`} class={buttonVariants({ variant: "ghost", size: "sm" })}>{t(`landing.nav.${section}`)}</a></li>
            )}
          </For>
        </ul>
      </nav>
      <Button
        ref={trigger}
        variant="ghost"
        size="icon"
        class="order-last border border-foreground lg:hidden"
        aria-expanded={open()}
        aria-controls="landing-menu"
        aria-label={open() ? t("landing.nav.close") : t("accessibility.openMenu")}
        onClick={() => setOpen((value) => !value)}
      >
        <Show when={open()} fallback={<Menu class="h-5 w-5" />}><X class="h-5 w-5" /></Show>
      </Button>
      <Show when={open()}>
        <nav id="landing-menu" aria-label={t("landing.nav.label")} class="absolute inset-x-0 top-full border-b border-t bg-background lg:hidden">
          <ul>
            <For each={SECTIONS}>
              {(section) => (
                <li class="border-b border-dashed last:border-b-0">
                  <a href={`#${section}`} onClick={() => setOpen(false)} class="block px-4 py-3 font-medium hover:bg-accent">{t(`landing.nav.${section}`)}</a>
                </li>
              )}
            </For>
            <Show when={!isAuthenticated()}>
              <li class="border-t border-dashed sm:hidden">
                <a href="/login" class="block px-4 py-3 font-medium hover:bg-accent">{tNavigation("login")}</a>
              </li>
            </Show>
          </ul>
        </nav>
      </Show>
    </>
  )
}
