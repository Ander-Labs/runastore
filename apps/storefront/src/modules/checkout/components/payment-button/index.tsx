"use client"

import { isAdyen, isManual, isMercadoPago, isStripeLike } from "@lib/constants"
import { createMercadoPagoPayment, placeOrder } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useParams } from "next/navigation"
import React, { useState } from "react"
import ErrorMessage from "../error-message"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import AdyenPaymentButton from "./adyen-payment-button"
import { CardPayment, initMercadoPago } from "@mercadopago/sdk-react"
import { useEffect } from "react"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripeLike(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isAdyen(paymentSession?.provider_id):
      return (
        <AdyenPaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isMercadoPago(paymentSession?.provider_id):
      return (
        <MercadoPagoPaymentButton
          notReady={notReady}
          cart={cart}
          paymentSessionId={paymentSession.id}
        />
      )
    case isManual(paymentSession?.provider_id):
      return (
        <ManualTestPaymentButton notReady={notReady} data-testid={dataTestId} />
      )
    default:
      return <Button disabled>Select a payment method</Button>
  }
}

const mercadoPagoPublicKey = process.env.NEXT_PUBLIC_MP_PUBLIC_KEY

const MercadoPagoPaymentButton = ({
  cart,
  notReady,
  paymentSessionId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  paymentSessionId: string
}) => {
  const [isReady, setIsReady] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const amount = Number(cart.total ?? 0)
  const currency = (cart.currency_code ?? "pen").toUpperCase()
  const formattedAmount = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
  }).format(amount)

  useEffect(() => {
    if (!mercadoPagoPublicKey) {
      setErrorMessage("Configura NEXT_PUBLIC_MP_PUBLIC_KEY para habilitar Mercado Pago.")
      return
    }

    initMercadoPago(mercadoPagoPublicKey, { locale: "es-PE" })
    setIsReady(true)
  }, [])

  const handleSubmit = async (paymentData: unknown) => {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      await createMercadoPagoPayment({
        paymentSessionId,
        paymentData: paymentData as Record<string, unknown>,
      })
      await placeOrder()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo procesar el pago. Verifica tus datos o intenta con otra tarjeta."
      )
      setIsSubmitting(false)
    }
  }

  if (!mercadoPagoPublicKey) {
    return (
      <ErrorMessage
        error="Mercado Pago no está configurado. Falta NEXT_PUBLIC_MP_PUBLIC_KEY."
        data-testid="mercadopago-configuration-error"
      />
    )
  }

  return (
    <div className="mt-4">
      <p className="mb-4 text-sm text-ui-fg-base">
        Total a pagar: <strong>{formattedAmount}</strong>
      </p>
      {!isReady ? <p role="status">Cargando formulario de pago…</p> : null}
      {isReady ? (
        <CardPayment
          initialization={{
            amount,
            payer: { email: cart.email ?? undefined },
          }}
          locale="es-PE"
          onReady={() => setIsReady(true)}
          onSubmit={handleSubmit}
          onError={() => {
            setErrorMessage("No se pudo cargar el formulario. Inténtalo de nuevo.")
          }}
        />
      ) : null}
      {isSubmitting ? <p role="status">Procesando el pago…</p> : null}
      <ErrorMessage error={errorMessage} data-testid="mercadopago-error-message" />
      {notReady ? (
        <p className="mt-2 text-sm text-ui-fg-error">
          Completa tu dirección, correo y método de envío antes de pagar.
        </p>
      ) : null}
    </div>
  )
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const stripe = useStripe()
  const elements = useElements()
  const { countryCode } = useParams()

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    if (!stripe || !elements || !cart) {
      return
    }

    setSubmitting(true)

    await stripe
      .confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/api/payment-return?cart_id=${cart.id}&country_code=${countryCode}`,
          payment_method_data: {
            billing_details: {
              name:
                cart.billing_address?.first_name +
                " " +
                cart.billing_address?.last_name,
              address: {
                city: cart.billing_address?.city ?? undefined,
                country: cart.billing_address?.country_code ?? undefined,
                line1: cart.billing_address?.address_1 ?? undefined,
                line2: cart.billing_address?.address_2 ?? undefined,
                postal_code: cart.billing_address?.postal_code ?? undefined,
                state: cart.billing_address?.province ?? undefined,
              },
              email: cart.email,
              phone: cart.billing_address?.phone ?? undefined,
            },
          },
        },
        // Only leave the site when the selected method actually requires it, so
        // card payments still complete inline.
        redirect: "if_required",
      })
      .then(({ error, paymentIntent }) => {
        if (error) {
          const pi = error.payment_intent

          if (
            (pi && pi.status === "requires_capture") ||
            (pi && pi.status === "succeeded")
          ) {
            onPaymentCompleted()
            return
          }

          setErrorMessage(getPaymentErrorMessage(error))
          setSubmitting(false)
          return
        }

        if (
          paymentIntent.status === "requires_capture" ||
          paymentIntent.status === "succeeded"
        ) {
          onPaymentCompleted()
          return
        }

        setSubmitting(false)
      })
      .catch((error) => {
        setErrorMessage(getPaymentErrorMessage(error))
        setSubmitting(false)
      })
  }

  return (
    <>
      <Button
        disabled={disabled || notReady}
        onClick={handlePayment}
        size="large"
        isLoading={submitting}
        data-testid={dataTestId}
      >
        Place order
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const ManualTestPaymentButton = ({ notReady }: { notReady: boolean }) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const handlePayment = () => {
    setSubmitting(true)

    onPaymentCompleted()
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid="submit-order-button"
      >
        Place order
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
