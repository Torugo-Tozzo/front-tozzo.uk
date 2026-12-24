import { For } from "solid-js"

import { LandingImage } from "@/components/LandingImage"
import { cn } from "@/lib/utils"

const THEMES = [
  { name: "light", class: "dark:hidden" },
  { name: "dark", class: "hidden dark:block" },
] as const

/** A framed screenshot of the app that follows the theme of the page. */
export function ModuleShot(props: { name: string; alt: string; class?: string; mobile?: boolean; priority?: boolean }) {
  return (
    <div class={cn("overflow-hidden rounded-lg border bg-card", props.class)}>
      <For each={THEMES}>
        {(theme) => (
          <LandingImage
            src={`/images/landing/${props.name}-${theme.name}.webp`}
            mobileSrc={props.mobile ? `/images/landing/${props.name}-mobile-${theme.name}.webp` : undefined}
            alt={props.alt}
            class={cn("h-full w-full object-contain object-top", theme.class)}
            priority={props.priority}
          />
        )}
      </For>
    </div>
  )
}
