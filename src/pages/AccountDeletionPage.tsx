import { A } from "@solidjs/router"
import { useTranslation } from "@/i18n/solid"
import { buttonVariants } from "@/components/ui/button"

/** Where Google Play sends whoever wants their account gone; reachable without the app and without signing in. */
export default function AccountDeletionPage() {
  const { t } = useTranslation("legal")

  return (
    <div class="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <h1 class="text-3xl font-bold">{t("deletionTitle")}</h1>
      <p>{t("deletionIntro")}</p>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">{t("deletionSelfTitle")}</h2>
        <ol class="list-decimal pl-6 space-y-1">
          <li>{t("deletionStep1")}</li>
          <li>{t("deletionStep2")}</li>
          <li>{t("deletionStep3")}</li>
        </ol>
        <A class={buttonVariants()} href="/login">{t("deletionSignIn")}</A>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">{t("deletionEmailTitle")}</h2>
        <p>{t("deletionEmailBody")}</p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">{t("deletionRemovedTitle")}</h2>
        <p>{t("deletionRemovedBody")}</p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">{t("deletionKeptTitle")}</h2>
        <p>{t("deletionKeptBody")}</p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">{t("deletionExportTitle")}</h2>
        <p>{t("deletionExportBody")}</p>
      </section>
    </div>
  )
}
