import { createMemo, createUniqueId, For, Show } from "solid-js"
import { createQuery } from "@tanstack/solid-query"

import { getCountryPlaces, listCountries, placeKeys } from "@/api/places"
import { loadedData } from "@/api/query"
import { Input } from "@/components/ui/input"
import { normalizeLocale } from "@/i18n/locale"
import { useTranslation } from "@/i18n/solid"
import { ADDRESS_LIMITS, countryName, type Place } from "@/lib/address"

const DATASET_URL = "https://github.com/dr5hn/countries-states-cities-database"

/**
 * Country, state and city. The country comes from the API's list; state and
 * city suggest its names but take any text, because no list has every place
 * and the form must work when the list does not load.
 */
export function PlaceFields(props: {
  ids: Record<keyof Place, string>
  value: Place
  onChange: (patch: Partial<Place>) => void
  labelClass?: string
  disabled?: boolean
  invalid?: (field: keyof Place) => boolean
}) {
  const { t, language } = useTranslation("orders")
  const locale = () => normalizeLocale(language())
  const listId = createUniqueId()

  const countries = createQuery(() => ({
    queryKey: placeKeys.countries,
    queryFn: ({ signal }) => listCountries(signal),
    staleTime: Infinity,
  }))
  const places = createQuery(() => ({
    queryKey: placeKeys.country(props.value.country),
    queryFn: ({ signal }) => getCountryPlaces(props.value.country, signal),
    enabled: !!props.value.country,
    staleTime: Infinity,
  }))

  // The data of a failed query suspends the page: without the lists the user types.
  const countryCodes = () => (countries.isError ? undefined : loadedData(countries)) ?? []
  const countryOptions = createMemo(() => {
    const codes = new Set(countryCodes())
    // The chosen one stays even when the list does not load.
    if (props.value.country) codes.add(props.value.country)
    return [...codes]
      .map((code) => ({ code, name: countryName(code, locale()) }))
      .sort((a, b) => a.name.localeCompare(b.name, locale()))
  })
  const states = () => (props.value.country && !places.isError ? loadedData(places)?.states : undefined) ?? []
  const stateNamed = (text: string) => {
    const wanted = text.trim().toLocaleLowerCase()
    return wanted ? states().find((state) => state.value.toLocaleLowerCase() === wanted || state.name.toLocaleLowerCase() === wanted) : undefined
  }
  const cities = createMemo(() => stateNamed(props.value.state)?.cities ?? [])

  // Leaving the field turns "são paulo" into "SP", what the address carries.
  const settleState = () => {
    const known = stateNamed(props.value.state)
    if (known && known.value !== props.value.state) props.onChange({ state: known.value })
  }

  return (
    <>
      <div class="space-y-2">
        <label for={props.ids.country} class={props.labelClass}>{t("address.country")}</label>
        <select
          id={props.ids.country}
          class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          disabled={props.disabled}
          aria-invalid={props.invalid?.("country") || undefined}
          onChange={(event) => props.onChange({ country: event.currentTarget.value, state: "", city: "" })}
        >
          <option value="" selected={!props.value.country}>{t("address.chooseCountry")}</option>
          <For each={countryOptions()}>{(option) => <option value={option.code} selected={option.code === props.value.country}>{option.name}</option>}</For>
        </select>
      </div>
      <div class="space-y-2">
        <label for={props.ids.state} class={props.labelClass}>{t("address.state")}</label>
        <Input
          id={props.ids.state}
          list={`${listId}-states`}
          autocomplete="off"
          maxLength={ADDRESS_LIMITS.state}
          value={props.value.state}
          onInput={(event) => props.onChange({ state: event.currentTarget.value })}
          onBlur={settleState}
          disabled={props.disabled}
        />
        <datalist id={`${listId}-states`}>
          <For each={states()}>{(state) => <option value={state.value}>{state.name}</option>}</For>
        </datalist>
      </div>
      <div class="space-y-2">
        <label for={props.ids.city} class={props.labelClass}>{t("address.city")}</label>
        <Input
          id={props.ids.city}
          list={`${listId}-cities`}
          autocomplete="off"
          maxLength={ADDRESS_LIMITS.city}
          value={props.value.city}
          aria-invalid={props.invalid?.("city") || undefined}
          onInput={(event) => props.onChange({ city: event.currentTarget.value })}
          disabled={props.disabled}
        />
        <datalist id={`${listId}-cities`}>
          <For each={cities()}>{(city) => <option value={city} />}</For>
        </datalist>
        {/* The credit the data's licence (ODbL) asks for. */}
        <Show when={states().length}>
          <p class="text-xs text-muted-foreground">
            {t("address.placesSource")} <a class="underline" href={DATASET_URL} target="_blank" rel="noopener noreferrer">Countries States Cities Database</a> (ODbL)
          </p>
        </Show>
      </div>
    </>
  )
}
