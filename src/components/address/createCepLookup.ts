import { createSignal } from "solid-js"
import { useQueryClient } from "@tanstack/solid-query"

import { cepDigits, lookupCep, type CepAddress } from "@/api/viacep"

/**
 * Fills an address from its Brazilian postal code. It is only a shortcut: when
 * it finds nothing or fails, `missed` turns true and the fields stay to be typed.
 */
export function createCepLookup(onFound: (address: CepAddress) => void) {
  const queryClient = useQueryClient()
  const [missed, setMissed] = createSignal(false)
  let latest: string | null = null

  const lookup = async (zipCode: string, country: string) => {
    const digits = country === "BR" ? cepDigits(zipCode) : null
    if (digits !== null && digits === latest) return
    latest = digits
    setMissed(false)
    if (digits === null) return
    const address = await queryClient
      .fetchQuery({ queryKey: ["cep", digits], queryFn: () => lookupCep(digits), staleTime: Infinity, retry: false })
      .catch(() => null)
    if (latest !== digits) return
    if (address) onFound(address)
    else setMissed(true)
  }

  return { lookup, missed }
}

/** Only what the postal code knows: a code of a whole town has no street. */
export function knownParts(address: CepAddress): Partial<CepAddress> {
  return Object.fromEntries(Object.entries(address).filter(([, value]) => value)) as Partial<CepAddress>
}
