import type { components } from '@/api/schema'

export type AddressDetails = components['schemas']['AddressDetails']
export type AddressBody = components['schemas']['AddressBody']

/** City, state and country: what an order takes from the establishment. */
export interface Place {
  city: string
  /** The abbreviation where addresses use one (BR, US, CA, AU), the name elsewhere. */
  state: string
  /** ISO 3166-1 alpha-2, or "" when not chosen. */
  country: string
}

export interface AddressForm extends Place {
  zipCode: string
  street: string
  number: string
  noNumber: boolean
  complement: string
  neighborhood: string
  reference: string
}

/** The delivery part of an order: the fields, or the text an old order has. */
export interface DeliveryInput {
  isDelivery: boolean
  deliveryAddress: string | null
  deliveryAddressDetails?: AddressBody
}

/** The limits of the API (internal/order/address.go). */
export const ADDRESS_LIMITS = {
  zipCode: 20, street: 200, number: 20, complement: 120, neighborhood: 120, reference: 200, city: 120, state: 100,
} as const

/**
 * The place a new address starts with. An establishment that never told its
 * country gets Brazil only when the interface is in Brazilian Portuguese.
 */
export function defaultPlace(place: { city?: string | null; state?: string | null; country?: string | null } | undefined, locale: string): Place {
  return { city: place?.city ?? '', state: place?.state ?? '', country: place?.country || (locale === 'pt-BR' ? 'BR' : '') }
}

export function emptyAddress(place: Place): AddressForm {
  return { ...place, zipCode: '', street: '', number: '', noNumber: false, complement: '', neighborhood: '', reference: '' }
}

export function addressFormOf(details: AddressDetails): AddressForm {
  return {
    zipCode: details.zipCode ?? '',
    street: details.street,
    number: details.number ?? '',
    noNumber: !details.number,
    complement: details.complement ?? '',
    neighborhood: details.neighborhood ?? '',
    reference: details.reference ?? '',
    city: details.city,
    state: details.state ?? '',
    country: details.country,
  }
}

export type RequiredAddressField = 'street' | 'number' | 'city' | 'country'

export function missingAddressFields(form: AddressForm): RequiredAddressField[] {
  const missing: RequiredAddressField[] = []
  if (!form.street.trim()) missing.push('street')
  if (!form.noNumber && !form.number.trim()) missing.push('number')
  if (!form.city.trim()) missing.push('city')
  if (!form.country) missing.push('country')
  return missing
}

export function addressBodyOf(form: AddressForm): AddressBody {
  const body: AddressBody = { street: form.street.trim(), city: form.city.trim(), country: form.country }
  if (!form.noNumber) body.number = form.number.trim()
  for (const field of ['zipCode', 'complement', 'neighborhood', 'reference', 'state'] as const) {
    const value = form[field].trim()
    if (value) body[field] = value
  }
  return body
}

/** The country's name in `locale`; the code itself when the browser does not know it. */
export function countryName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

const includesText = (text: string, part: string) => text.toLocaleLowerCase().includes(part.toLocaleLowerCase())

/**
 * What the maps app looks for. The complement and the reference stay out: they
 * are for the driver and only confuse the search. An old order has just the
 * text, so the establishment's city completes it when it is not there.
 */
export function navigationQuery(
  order: { deliveryAddress: string | null; deliveryAddressDetails?: AddressDetails | null },
  place: Place,
): string {
  const details = order.deliveryAddressDetails
  if (details) {
    const city = [details.city, details.state].filter(Boolean).join(' - ')
    return [details.street, details.number, details.neighborhood, city, details.zipCode, countryName(details.country, 'en')].filter(Boolean).join(', ')
  }
  const text = order.deliveryAddress?.trim() ?? ''
  if (!text || !place.city || includesText(text, place.city)) return text
  return [text, [place.city, place.state].filter(Boolean).join(' - '), place.country && countryName(place.country, 'en')].filter(Boolean).join(', ')
}

export type NavigationApp = 'google' | 'waze' | 'apple'

/** Links that open the installed app, or its site; none of them needs a key. */
export function navigationLinks(query: string, apple = isAppleDevice()): { app: NavigationApp; href: string }[] {
  const text = encodeURIComponent(query)
  return [
    { app: 'google', href: `https://www.google.com/maps/dir/?api=1&destination=${text}` },
    { app: 'waze', href: `https://waze.com/ul?q=${text}&navigate=yes` },
    ...(apple ? [{ app: 'apple' as const, href: `https://maps.apple.com/?daddr=${text}` }] : []),
  ]
}

/** An iPad with the desktop site says it is a Mac, which has Apple Maps too. */
export function isAppleDevice(agent = typeof navigator === 'undefined' ? '' : navigator.userAgent): boolean {
  return /iPhone|iPad|iPod|Macintosh/.test(agent)
}
