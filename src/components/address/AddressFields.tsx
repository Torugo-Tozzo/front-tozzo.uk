import { Show } from "solid-js"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTranslation } from "@/i18n/solid"
import { ADDRESS_LIMITS, type AddressForm, type RequiredAddressField } from "@/lib/address"
import { createCepLookup, knownParts } from "./createCepLookup"
import { PlaceFields } from "./PlaceFields"

type TextField = "zipCode" | "street" | "number" | "complement" | "neighborhood" | "reference"

/** The delivery address of an order, in fields. */
export function AddressFields(props: {
  value: AddressForm
  onChange: (patch: Partial<AddressForm>) => void
  /** Required fields to mark, once the user tried to save without them. */
  missing: readonly RequiredAddressField[]
  /** The establishment has no city or country of its own to start from. */
  incompletePlace: boolean
}) {
  const { t } = useTranslation("orders")
  const cep = createCepLookup((address) => props.onChange(knownParts(address)))
  const invalid = (field: string) => (props.missing as readonly string[]).includes(field)

  const textField = (field: TextField, options: { optional?: boolean; placeholder?: string; onInput?: (value: string) => void } = {}) => (
    <div class="space-y-2">
      <Label for={`delivery-${field}`}>
        {t(`address.${field}`)}
        <Show when={options.optional}> <span class="font-normal text-muted-foreground">({t("address.optional")})</span></Show>
      </Label>
      <Input
        id={`delivery-${field}`}
        value={props.value[field]}
        maxLength={ADDRESS_LIMITS[field]}
        placeholder={options.placeholder}
        disabled={field === "number" && props.value.noNumber}
        aria-invalid={invalid(field) || undefined}
        onInput={(event) => {
          props.onChange({ [field]: event.currentTarget.value })
          options.onInput?.(event.currentTarget.value)
        }}
      />
    </div>
  )

  return (
    <fieldset class="space-y-4 rounded-lg border p-4">
      <legend class="px-1 text-sm font-medium">{t("deliveryAddress")}</legend>
      <Show when={props.incompletePlace}>
        <p role="note" class="text-sm text-muted-foreground">{t("address.incompletePlace")}</p>
      </Show>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          {textField("zipCode", { optional: true, onInput: (value) => void cep.lookup(value, props.value.country) })}
          <Show when={cep.missed()}><p role="status" class="mt-1 text-xs text-muted-foreground">{t("address.zipCodeNotFound")}</p></Show>
        </div>
        {textField("street")}
        <div class="space-y-2">
          {textField("number")}
          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={props.value.noNumber} onChange={(event) => props.onChange({ noNumber: event.currentTarget.checked, ...(event.currentTarget.checked ? { number: "" } : {}) })} />
            {t("address.noNumber")}
          </label>
        </div>
        <div>
          {textField("neighborhood")}
          <p class="mt-1 text-xs text-muted-foreground">{t("address.neighborhoodHint")}</p>
        </div>
        {textField("complement", { optional: true, placeholder: t("address.complementPlaceholder") })}
        {textField("reference", { optional: true, placeholder: t("address.referencePlaceholder") })}
        <PlaceFields
          ids={{ country: "delivery-country", state: "delivery-state", city: "delivery-city" }}
          value={{ country: props.value.country, state: props.value.state, city: props.value.city }}
          onChange={props.onChange}
          labelClass="text-sm font-medium leading-none"
          invalid={invalid}
        />
      </div>
    </fieldset>
  )
}
