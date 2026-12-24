import { describe, expect, it } from 'vitest'

import { addressBodyOf, addressFormOf, defaultPlace, emptyAddress, isAppleDevice, missingAddressFields, navigationLinks, navigationQuery } from './address'

const place = { city: 'São Paulo', state: 'SP', country: 'BR' }
const details = {
  street: 'Rua das Flores', number: '120', complement: 'Apto 3', neighborhood: 'Centro', reference: 'portão azul',
  city: 'São Paulo', state: 'SP', zipCode: '01001-000', country: 'BR',
}

describe('defaultPlace', () => {
  it('starts with the establishment, and with Brazil only in Brazilian Portuguese', () => {
    expect(defaultPlace({ city: 'Lisboa', state: null, country: 'PT' }, 'pt-BR')).toEqual({ city: 'Lisboa', state: '', country: 'PT' })
    expect(defaultPlace({ city: 'Santos', state: 'SP', country: null }, 'pt-BR').country).toBe('BR')
    expect(defaultPlace(undefined, 'en')).toEqual({ city: '', state: '', country: '' })
  })
})

describe('the address form', () => {
  it('says what is missing', () => {
    expect(missingAddressFields(emptyAddress({ city: '', state: '', country: '' }))).toEqual(['street', 'number', 'city', 'country'])
    expect(missingAddressFields({ ...emptyAddress(place), street: 'Rua A', noNumber: true })).toEqual([])
  })

  it('goes to the API and back, without the empty fields', () => {
    expect(addressBodyOf(addressFormOf(details))).toEqual(details)
    expect(addressBodyOf({ ...emptyAddress(place), street: ' Rua A ', number: '1', noNumber: true })).toEqual({ street: 'Rua A', ...place })
  })
})

describe('navigation', () => {
  it('looks for the address without the complement and the reference', () => {
    expect(navigationQuery({ deliveryAddress: 'ignored', deliveryAddressDetails: details }, place)).toBe('Rua das Flores, 120, Centro, São Paulo - SP, 01001-000, Brazil')
  })

  it('completes the text of an old order with the establishment, unless the city is there', () => {
    expect(navigationQuery({ deliveryAddress: 'Rua Augusta, 300' }, place)).toBe('Rua Augusta, 300, São Paulo - SP, Brazil')
    expect(navigationQuery({ deliveryAddress: 'Rua Augusta, 300, são paulo' }, place)).toBe('Rua Augusta, 300, são paulo')
    expect(navigationQuery({ deliveryAddress: 'Rua Augusta, 300' }, { city: '', state: '', country: 'BR' })).toBe('Rua Augusta, 300')
    expect(navigationQuery({ deliveryAddress: null }, place)).toBe('')
  })

  it('offers Apple Maps only on Apple devices and escapes the address', () => {
    expect(navigationLinks('Rua A & B, 1', false)).toEqual([
      { app: 'google', href: 'https://www.google.com/maps/dir/?api=1&destination=Rua%20A%20%26%20B%2C%201' },
      { app: 'waze', href: 'https://waze.com/ul?q=Rua%20A%20%26%20B%2C%201&navigate=yes' },
    ])
    expect(navigationLinks('x', true).map((link) => link.app)).toEqual(['google', 'waze', 'apple'])
    expect(isAppleDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe(true)
    expect(isAppleDevice('Mozilla/5.0 (Linux; Android 15)')).toBe(false)
  })
})
