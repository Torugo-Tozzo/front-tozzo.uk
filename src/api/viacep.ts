import type { AddressForm } from '@/lib/address'

const TIMEOUT_MS = 5_000

export type CepAddress = Pick<AddressForm, 'street' | 'neighborhood' | 'city' | 'state'>

/** The 8 digits of a Brazilian postal code, or null while it is not complete. */
export function cepDigits(value: string): string | null {
  const digits = value.replace(/\D/g, '')
  return digits.length === 8 ? digits : null
}

/**
 * The address of a Brazilian postal code (viacep.com.br, public and without a
 * key); null when it does not exist. Only the code goes out: no cookie, no
 * token and no referrer.
 */
export async function lookupCep(digits: string): Promise<CepAddress | null> {
  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`ViaCEP answered ${response.status}`)
  const body = await response.json() as Partial<Record<'logradouro' | 'bairro' | 'localidade' | 'uf', string>> & { erro?: unknown }
  if (body.erro || !body.localidade) return null
  return { street: body.logradouro ?? '', neighborhood: body.bairro ?? '', city: body.localidade, state: body.uf ?? '' }
}
