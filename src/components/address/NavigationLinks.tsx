import { For } from "solid-js"
import { Navigation } from "lucide-solid"

import { useTranslation } from "@/i18n/solid"
import { navigationLinks } from "@/lib/address"

/** Opens the address in the maps app the driver uses. */
export function NavigationLinks(props: { query: string }) {
  const { t } = useTranslation("deliveries")
  return (
    <div class="flex flex-wrap gap-2">
      <For each={navigationLinks(props.query)}>
        {(link) => (
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Navigation class="h-4 w-4" aria-hidden="true" />
            {t(`mapsApp.${link.app}`)}
          </a>
        )}
      </For>
    </div>
  )
}
