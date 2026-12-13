export type CheckoutValues = {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  region: string
  postal: string
  country: string
  shipping: string
  cardName: string
  cardNumber: string
  expiry: string
  cvc: string
}

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>

export const emptyCheckout: CheckoutValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  region: '',
  postal: '',
  country: '',
  shipping: 'standard',
  cardName: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
}

export const COUNTRIES = [
  'Australia',
  'Canada',
  'France',
  'Germany',
  'India',
  'Japan',
  'Netherlands',
  'Pakistan',
  'Singapore',
  'Sweden',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
]

export const FIELD_ORDER: Array<keyof CheckoutValues> = [
  'fullName',
  'email',
  'phone',
  'address',
  'city',
  'region',
  'postal',
  'country',
  'shipping',
  'cardName',
  'cardNumber',
  'expiry',
  'cvc',
]

export function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function validateCheckout(values: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {}
  if (values.fullName.trim().length < 2) errors.fullName = 'Enter the name to ship to.'

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter an email address with a domain, such as name@email.com.'
  }

  const phoneDigits = values.phone.replace(/\D/g, '')
  if (phoneDigits.length < 7) errors.phone = 'Enter a phone number with at least 7 digits.'

  if (values.address.trim().length < 5) errors.address = 'Enter a street address.'
  if (values.city.trim().length < 2) errors.city = 'Enter a city.'
  if (values.region.trim().length < 2) errors.region = 'Enter a state or region.'
  if (values.postal.trim().length < 3) errors.postal = 'Enter a postal code.'
  if (!values.country) errors.country = 'Choose a country.'
  if (values.shipping !== 'standard' && values.shipping !== 'express') {
    errors.shipping = 'Choose a shipping method.'
  }

  if (values.cardName.trim().length < 2) errors.cardName = 'Enter the name on the card.'

  const cardDigits = values.cardNumber.replace(/\D/g, '')
  if (cardDigits.length !== 16 || !luhn(cardDigits) || /^0+$/.test(cardDigits)) {
    errors.cardNumber = 'Enter a 16-digit number. 4242 4242 4242 4242 passes this demo check.'
  }

  const expiry = parseExpiry(values.expiry)
  if (!expiry || !expiryIsCurrent(expiry.month, expiry.year)) {
    errors.expiry = 'Enter a future expiry as MM/YY.'
  }

  if (!/^\d{3,4}$/.test(values.cvc.trim())) errors.cvc = 'Enter a 3 or 4 digit CVC.'

  return errors
}

function luhn(num: string) {
  let sum = 0
  let alternate = false
  for (let index = num.length - 1; index >= 0; index -= 1) {
    let digit = Number(num[index])
    if (alternate) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    alternate = !alternate
  }
  return sum % 10 === 0
}

function parseExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim())
  if (!match) return null
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return null
  return { month, year }
}

function expiryIsCurrent(month: number, year: number) {
  const now = new Date()
  const current = now.getFullYear() * 12 + now.getMonth()
  return year * 12 + (month - 1) >= current
}
