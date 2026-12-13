import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/Button.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { Shell } from '../components/Shell.tsx'
import { useCart } from '../hooks/useCart.ts'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import {
  COUNTRIES,
  FIELD_ORDER,
  emptyCheckout,
  formatCardNumber,
  formatExpiry,
  validateCheckout,
  type CheckoutErrors,
  type CheckoutValues,
} from '../lib/checkout.ts'
import {
  EXPRESS_SHIPPING,
  FREE_SHIPPING_AT,
  STANDARD_SHIPPING,
  TAX_RATE,
  catalog,
  findProduct,
  findVariant,
  unitPrice,
} from '../lib/catalog.ts'
import { cx } from '../lib/cx.ts'
import { formatMoney } from '../lib/money.ts'
import { readSession, writeSession } from '../lib/storage.ts'

type ReceiptItem = {
  name: string
  variant: string
  quantity: number
  lineTotal: number
}

type Receipt = {
  id: string
  fullName: string
  email: string
  address: string
  city: string
  region: string
  postal: string
  country: string
  shippingLabel: string
  subtotal: number
  shippingCost: number
  tax: number
  total: number
  items: ReceiptItem[]
}

const RECEIPT_KEY = 'halden.receipt.v1'

function isReceiptItem(value: unknown): value is ReceiptItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<ReceiptItem>
  return (
    typeof item.name === 'string' &&
    typeof item.variant === 'string' &&
    typeof item.quantity === 'number' &&
    typeof item.lineTotal === 'number'
  )
}

function isReceipt(value: unknown): value is Receipt {
  if (!value || typeof value !== 'object') return false
  const receipt = value as Partial<Receipt>
  return (
    typeof receipt.id === 'string' &&
    typeof receipt.fullName === 'string' &&
    typeof receipt.email === 'string' &&
    typeof receipt.address === 'string' &&
    typeof receipt.city === 'string' &&
    typeof receipt.region === 'string' &&
    typeof receipt.postal === 'string' &&
    typeof receipt.country === 'string' &&
    typeof receipt.shippingLabel === 'string' &&
    typeof receipt.subtotal === 'number' &&
    typeof receipt.shippingCost === 'number' &&
    typeof receipt.tax === 'number' &&
    typeof receipt.total === 'number' &&
    Array.isArray(receipt.items) &&
    receipt.items.every(isReceiptItem)
  )
}

function quote(subtotal: number, method: CheckoutValues['shipping']) {
  const shippingCost = method === 'express' ? EXPRESS_SHIPPING : subtotal >= FREE_SHIPPING_AT ? 0 : STANDARD_SHIPPING
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100
  const total = Math.round((subtotal + shippingCost + tax) * 100) / 100
  return { shippingCost, tax, total }
}

function makeOrderId() {
  const bytes = crypto.getRandomValues(new Uint32Array(1))
  const value = bytes[0] ?? 0
  return `HL-${value.toString(36).toUpperCase().padStart(4, '0').slice(0, 6)}`
}

export function CheckoutPage() {
  useDocumentTitle('Checkout — Halden')
  const cart = useCart()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [values, setValues] = useState<CheckoutValues>(emptyCheckout)
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [receipt, setReceipt] = useState<Receipt | null>(() => readSession(RECEIPT_KEY, isReceipt))

  const lines = useMemo(
    () =>
      cart.lines.flatMap((line) => {
        const product = findProduct(catalog, line.productId)
        if (!product) return []
        const variant = findVariant(product, line.variantId)
        if (!variant) return []
        const price = unitPrice(product, variant)
        return [{ line, product, variant, price, total: price * line.quantity }]
      }),
    [cart.lines],
  )
  const subtotal = lines.reduce((sum, item) => sum + item.total, 0)
  const totals = quote(subtotal, values.shipping)

  useEffect(() => {
    if (receipt && cart.lines.length === 0) headingRef.current?.focus()
  }, [receipt, cart.lines.length])

  function update<K extends keyof CheckoutValues>(key: K, value: CheckoutValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateCheckout(values)
    setErrors(nextErrors)
    const first = FIELD_ORDER.find((field) => nextErrors[field])
    if (first) {
      const targetId = first === 'shipping' ? 'checkout-shipping-standard' : `checkout-${first}`
      document.getElementById(targetId)?.focus()
      return
    }
    if (lines.length === 0) return

    const nextReceipt: Receipt = {
      id: makeOrderId(),
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
      city: values.city.trim(),
      region: values.region.trim(),
      postal: values.postal.trim(),
      country: values.country,
      shippingLabel: values.shipping === 'express' ? 'Express' : 'Standard',
      subtotal,
      shippingCost: totals.shippingCost,
      tax: totals.tax,
      total: totals.total,
      items: lines.map((item) => ({
        name: item.product.name,
        variant: item.variant.name,
        quantity: item.line.quantity,
        lineTotal: item.total,
      })),
    }
    writeSession(RECEIPT_KEY, nextReceipt)
    setReceipt(nextReceipt)
    setValues(emptyCheckout)
    cart.clear()
    window.scrollTo(0, 0)
  }

  if (cart.lines.length === 0 && receipt) {
    return (
      <Shell className="py-10 sm:py-14">
        <p className="text-xs tracking-[0.18em] text-clay uppercase">Confirmation</p>
        <h1 ref={headingRef} tabIndex={-1} className="mt-2 font-serif text-5xl text-balance outline-none sm:text-6xl">
          Order {receipt.id} is confirmed
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Nothing was charged. A real shop would email {receipt.email}. This demo keeps the receipt in this tab only, and the card number was not stored.
        </p>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <h2 className="font-serif text-3xl">Ship to</h2>
            <p className="mt-3 text-sm leading-relaxed">
              {receipt.fullName}
              <br />
              {receipt.address}
              <br />
              {receipt.city}, {receipt.region} {receipt.postal}
              <br />
              {receipt.country}
            </p>
            <p className="mt-4 text-sm text-muted">{receipt.shippingLabel} shipping</p>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {receipt.items.map((item) => (
                <li key={`${item.name}-${item.variant}`} className="flex items-baseline justify-between gap-4 py-4 text-sm">
                  <span>
                    {item.name}
                    <span className="block text-muted">
                      {item.variant} · {item.quantity}
                    </span>
                  </span>
                  <span className="tabular-nums">{formatMoney(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </div>
          <Totals
            subtotal={receipt.subtotal}
            shippingCost={receipt.shippingCost}
            tax={receipt.tax}
            total={receipt.total}
          />
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/shop" className="inline-flex min-h-11 items-center bg-ink px-5 text-sm text-foam">
            Continue shopping
          </Link>
          <button
            type="button"
            className="min-h-11 px-3 text-sm underline underline-offset-4"
            onClick={() => {
              sessionStorage.removeItem(RECEIPT_KEY)
              setReceipt(null)
            }}
          >
            Dismiss receipt
          </button>
        </div>
      </Shell>
    )
  }

  if (lines.length === 0) {
    return (
      <Shell className="py-16">
        <EmptyState
          title="The cart is empty"
          body="Add a piece before checkout. This form does not keep a card on file."
          action={{ to: '/shop', label: 'Browse the shop' }}
        />
      </Shell>
    )
  }

  const errorCount = Object.keys(errors).length

  return (
    <Shell className="py-10 sm:py-14">
      <p className="text-xs tracking-[0.18em] text-clay uppercase">Checkout</p>
      <h1 className="mt-2 font-serif text-5xl sm:text-6xl">Delivery details</h1>
      <p className="mt-4 max-w-xl text-muted">
        Demonstration only. The button checks the form and then stops. No payment is sent anywhere.
      </p>

      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form noValidate onSubmit={placeOrder} className="space-y-10">
          {errorCount > 0 ? (
            <p role="alert" className="border border-clay bg-foam px-4 py-3 text-sm text-clay">
              {errorCount === 1 ? 'Fix the highlighted field.' : `Fix the ${errorCount} highlighted fields.`}
            </p>
          ) : null}

          <section>
            <h2 className="font-serif text-3xl">Contact</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="checkout-fullName" label="Full name" error={errors.fullName} className="sm:col-span-2">
                <input
                  id="checkout-fullName"
                  name="name"
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(event) => update('fullName', event.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'checkout-fullName-error' : undefined}
                  className={controlClass(Boolean(errors.fullName))}
                />
              </Field>
              <Field id="checkout-email" label="Email" error={errors.email}>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={values.email}
                  onChange={(event) => update('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                  className={controlClass(Boolean(errors.email))}
                />
              </Field>
              <Field id="checkout-phone" label="Phone" error={errors.phone}>
                <input
                  id="checkout-phone"
                  name="tel"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(event) => update('phone', event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                  className={controlClass(Boolean(errors.phone))}
                />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-3xl">Shipping</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="checkout-address" label="Street address" error={errors.address} className="sm:col-span-2">
                <input
                  id="checkout-address"
                  name="address"
                  autoComplete="street-address"
                  value={values.address}
                  onChange={(event) => update('address', event.target.value)}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                  className={controlClass(Boolean(errors.address))}
                />
              </Field>
              <Field id="checkout-city" label="City" error={errors.city}>
                <input
                  id="checkout-city"
                  name="city"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={(event) => update('city', event.target.value)}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                  className={controlClass(Boolean(errors.city))}
                />
              </Field>
              <Field id="checkout-region" label="State / region" error={errors.region}>
                <input
                  id="checkout-region"
                  name="region"
                  autoComplete="address-level1"
                  value={values.region}
                  onChange={(event) => update('region', event.target.value)}
                  aria-invalid={Boolean(errors.region)}
                  aria-describedby={errors.region ? 'checkout-region-error' : undefined}
                  className={controlClass(Boolean(errors.region))}
                />
              </Field>
              <Field id="checkout-postal" label="Postal code" error={errors.postal}>
                <input
                  id="checkout-postal"
                  name="postal"
                  autoComplete="postal-code"
                  value={values.postal}
                  onChange={(event) => update('postal', event.target.value)}
                  aria-invalid={Boolean(errors.postal)}
                  aria-describedby={errors.postal ? 'checkout-postal-error' : undefined}
                  className={controlClass(Boolean(errors.postal))}
                />
              </Field>
              <Field id="checkout-country" label="Country" error={errors.country}>
                <select
                  id="checkout-country"
                  name="country"
                  autoComplete="country-name"
                  value={values.country}
                  onChange={(event) => update('country', event.target.value)}
                  aria-invalid={Boolean(errors.country)}
                  aria-describedby={errors.country ? 'checkout-country-error' : undefined}
                  className={controlClass(Boolean(errors.country))}
                >
                  <option value="">Select a country</option>
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <fieldset className="mt-6" aria-describedby={errors.shipping ? 'checkout-shipping-error' : undefined}>
              <legend className="text-sm">Shipping method</legend>
              <div className="mt-3 space-y-2">
                <ShippingOption
                  id="checkout-shipping-standard"
                  label={`Standard — ${subtotal >= FREE_SHIPPING_AT ? 'complimentary' : formatMoney(STANDARD_SHIPPING)}`}
                  detail="5–7 days in this demonstration"
                  checked={values.shipping === 'standard'}
                  onChange={() => update('shipping', 'standard')}
                />
                <ShippingOption
                  id="checkout-shipping-express"
                  label={`Express — ${formatMoney(EXPRESS_SHIPPING)}`}
                  detail="2–3 days in this demonstration"
                  checked={values.shipping === 'express'}
                  onChange={() => update('shipping', 'express')}
                />
              </div>
              {errors.shipping ? (
                <p id="checkout-shipping-error" className="mt-2 text-sm text-clay">
                  {errors.shipping}
                </p>
              ) : null}
            </fieldset>
          </section>

          <section>
            <h2 className="font-serif text-3xl">Payment</h2>
            <p className="mt-3 text-sm text-muted">
              Use 4242 4242 4242 4242, any future expiry, and any 3-digit CVC. The number is checked in the browser and then discarded.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="checkout-cardName" label="Name on card" error={errors.cardName} className="sm:col-span-2">
                <input
                  id="checkout-cardName"
                  name="cc-name"
                  autoComplete="cc-name"
                  value={values.cardName}
                  onChange={(event) => update('cardName', event.target.value)}
                  aria-invalid={Boolean(errors.cardName)}
                  aria-describedby={errors.cardName ? 'checkout-cardName-error' : undefined}
                  className={controlClass(Boolean(errors.cardName))}
                />
              </Field>
              <Field id="checkout-cardNumber" label="Card number" error={errors.cardNumber} className="sm:col-span-2">
                <input
                  id="checkout-cardNumber"
                  name="cc-number"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="4242 4242 4242 4242"
                  value={values.cardNumber}
                  onChange={(event) => update('cardNumber', formatCardNumber(event.target.value))}
                  aria-invalid={Boolean(errors.cardNumber)}
                  aria-describedby={errors.cardNumber ? 'checkout-cardNumber-error' : undefined}
                  className={controlClass(Boolean(errors.cardNumber))}
                />
              </Field>
              <Field id="checkout-expiry" label="Expiry" error={errors.expiry}>
                <input
                  id="checkout-expiry"
                  name="cc-exp"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={values.expiry}
                  onChange={(event) => update('expiry', formatExpiry(event.target.value))}
                  aria-invalid={Boolean(errors.expiry)}
                  aria-describedby={errors.expiry ? 'checkout-expiry-error' : undefined}
                  className={controlClass(Boolean(errors.expiry))}
                />
              </Field>
              <Field id="checkout-cvc" label="CVC" error={errors.cvc}>
                <input
                  id="checkout-cvc"
                  name="cc-csc"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={values.cvc}
                  onChange={(event) => update('cvc', event.target.value.replace(/\D/g, '').slice(0, 4))}
                  aria-invalid={Boolean(errors.cvc)}
                  aria-describedby={errors.cvc ? 'checkout-cvc-error' : undefined}
                  className={controlClass(Boolean(errors.cvc))}
                />
              </Field>
            </div>
          </section>

          <Button type="submit" className="w-full sm:w-auto">
            Place demonstration order
          </Button>
        </form>

        <aside className="border border-line bg-foam p-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-3xl">Your order</h2>
          <ul className="mt-4 divide-y divide-line">
            {lines.map((item) => (
              <li key={`${item.line.productId}:${item.line.variantId}`} className="flex justify-between gap-4 py-3 text-sm">
                <span>
                  {item.product.name}
                  <span className="block text-muted">
                    {item.variant.name} · {item.line.quantity}
                  </span>
                </span>
                <span className="tabular-nums">{formatMoney(item.total)}</span>
              </li>
            ))}
          </ul>
          <Totals
            subtotal={subtotal}
            shippingCost={totals.shippingCost}
            tax={totals.tax}
            total={totals.total}
          />
          <button type="button" className="mt-4 text-sm underline underline-offset-4" onClick={cart.openCart}>
            Edit cart
          </button>
        </aside>
      </div>
    </Shell>
  )
}

function Totals({
  subtotal,
  shippingCost,
  tax,
  total,
}: {
  subtotal: number
  shippingCost: number
  tax: number
  total: number
}) {
  return (
    <dl className="mt-4 space-y-2 text-sm">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Shipping</dt>
        <dd className="tabular-nums">{shippingCost === 0 ? 'Complimentary' : formatMoney(shippingCost)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Estimated tax (8%, demo)</dt>
        <dd className="tabular-nums">{formatMoney(tax)}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-3 font-serif text-2xl">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatMoney(total)}</dd>
      </div>
    </dl>
  )
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string
  label: string
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-clay">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function ShippingOption({
  id,
  label,
  detail,
  checked,
  onChange,
}: {
  id: string
  label: string
  detail: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <label htmlFor={id} className={cx('flex min-h-11 cursor-pointer gap-3 border px-3 py-3', checked ? 'border-ink bg-paper' : 'border-line')}>
      <input
        id={id}
        type="radio"
        name="shipping"
        checked={checked}
        onChange={onChange}
        className="mt-1 accent-ink"
      />
      <span>
        <span className="block text-sm">{label}</span>
        <span className="block text-xs text-muted">{detail}</span>
      </span>
    </label>
  )
}

function controlClass(invalid: boolean) {
  return cx('min-h-11 w-full border bg-foam px-3', invalid ? 'border-clay' : 'border-line')
}
