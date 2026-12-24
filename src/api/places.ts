import { api } from './client'
import { unwrap } from './errors'
import type { components } from './schema'

export type CountryPlaces = components['schemas']['Places']

/** Countries, states and cities ship with the API: they only change with a new version of it. */
export const placeKeys = {
  countries: ['places', 'countries'] as const,
  country: (code: string) => ['places', 'country', code] as const,
}

/** ISO 3166-1 alpha-2 codes; the names come from Intl.DisplayNames. */
export async function listCountries(signal?: AbortSignal): Promise<string[]> {
  return unwrap(await api.GET('/v1/places/countries', { signal })).items ?? []
}

export async function getCountryPlaces(code: string, signal?: AbortSignal): Promise<CountryPlaces> {
  return unwrap(await api.GET('/v1/places/countries/{code}', { params: { path: { code } }, signal }))
}
