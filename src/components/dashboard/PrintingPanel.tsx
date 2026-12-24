import { createSignal } from "solid-js"
import { Printer } from "lucide-solid"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/i18n/solid"
import { getStoredPaperWidth, PAPER_WIDTH_PRESETS, persistPaperWidth, type PaperWidthPreset } from "@/lib/printPreferences"

const widthLabel = (width: string) => width === "a4" ? "A4" : width

/** The paper width of this browser's receipts. It stays in this browser, whoever is signed in. */
export function PrintingPanel() {
  const { t } = useTranslation("settings")
  const [paperWidth, setPaperWidth] = createSignal<PaperWidthPreset>(getStoredPaperWidth())

  const handlePaperWidthChange = (value: string | null) => {
    if (value) setPaperWidth(persistPaperWidth(value))
  }

  return (
    // data-solid-only: the React devices page (visual baseline) had no such card.
    <div class="p-6 border rounded-lg bg-card space-y-3" data-solid-only="printing">
      <h2 class="text-xl font-semibold flex items-center gap-2">
        <Printer class="h-5 w-5" />
        {t("printing")}
      </h2>
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label for="paper-width-select" class="text-muted-foreground">
          {t("paperWidth")}
        </label>
        <Select<string>
          options={[...PAPER_WIDTH_PRESETS]}
          value={paperWidth()}
          onChange={handlePaperWidthChange}
          itemComponent={(item) => <SelectItem item={item.item}>{widthLabel(item.item.rawValue)}</SelectItem>}
        >
          <SelectTrigger id="paper-width-select" aria-label={t("paperWidth")} class="w-[180px]">
            <SelectValue<string>>{() => widthLabel(paperWidth())}</SelectValue>
          </SelectTrigger>
          <SelectContent />
        </Select>
      </div>
    </div>
  )
}
