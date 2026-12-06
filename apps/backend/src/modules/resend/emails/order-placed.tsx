import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from "@react-email/components"
import type { CustomerDTO, OrderDTO } from "@medusajs/framework/types"

type OrderPlacedEmailProps = {
  order?: OrderDTO
  customer?: CustomerDTO
  email_banner?: string
}

const formatPrice = (amount?: unknown, currencyCode = "PEN") => {
  const numericAmount = Number(amount ?? 0)

  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: currencyCode.toUpperCase(),
  }).format(Number.isFinite(numericAmount) ? numericAmount : 0)
}

const fullName = (firstName?: string | null, lastName?: string | null) =>
  [firstName, lastName].filter(Boolean).join(" ")

export const orderPlacedEmail = ({
  order,
  customer,
  email_banner,
}: OrderPlacedEmailProps) => {
  const customerName =
    fullName(customer?.first_name, customer?.last_name) ||
    fullName(order?.shipping_address?.first_name, order?.shipping_address?.last_name) ||
    "cliente"
  const address = order?.shipping_address
  const items = order?.items ?? []

  return (
    <Html lang="es">
      <Head />
      <Preview>
        {order?.display_id
          ? `Confirmamos tu pedido #${order.display_id} en Runastore`
          : "Confirmamos tu pedido en Runastore"}
      </Preview>
      <Tailwind>
        <Body className="m-0 bg-gray-100 py-8 font-sans text-gray-900">
          <Container className="mx-auto max-w-xl rounded-lg bg-white p-8">
            <Section>
              <Text className="m-0 text-center text-2xl font-bold tracking-wide text-gray-900">
                RUNASTORE
              </Text>
            </Section>

            <Section className="mt-8">
              <Heading as="h1" className="mb-2 text-xl font-semibold">
                ¡Gracias por tu compra, {customerName}!
              </Heading>
              <Text className="m-0 text-sm leading-6 text-gray-600">
                Recibimos tu pedido y ya estamos preparando todo para ti.
              </Text>
            </Section>

            {email_banner ? (
              <Section className="mt-6 rounded-md bg-gray-50 p-4">
                <Text className="m-0 text-sm leading-6 text-gray-700">
                  {email_banner}
                </Text>
              </Section>
            ) : null}

            <Section className="mt-8">
              <Heading as="h2" className="mb-3 text-base font-semibold">
                Resumen del pedido
              </Heading>
              <Text className="m-0 text-sm text-gray-600">
                Pedido #{order?.display_id ?? order?.id ?? "-"}
              </Text>
              <Hr className="my-4 border-gray-200" />

              {items.length ? (
                items.map((item) => (
                  <Row key={item.id} className="mb-4">
                    {item.thumbnail ? (
                      <Column className="w-20 align-top">
                        <Img
                          src={item.thumbnail}
                          alt={item.product_title ?? item.title ?? "Producto"}
                          width="64"
                          height="64"
                          className="rounded-md object-cover"
                        />
                      </Column>
                    ) : null}
                    <Column className="align-top">
                      <Text className="m-0 text-sm font-medium text-gray-900">
                        {item.product_title ?? item.title ?? "Producto"}
                      </Text>
                      {item.variant_title ? (
                        <Text className="m-0 mt-1 text-xs text-gray-500">
                          {item.variant_title}
                        </Text>
                      ) : null}
                      <Text className="m-0 mt-1 text-xs text-gray-500">
                        Cantidad: {item.quantity}
                      </Text>
                    </Column>
                    <Column className="text-right align-top">
                      <Text className="m-0 text-sm font-medium text-gray-900">
                        {formatPrice(item.total, order?.currency_code)}
                      </Text>
                    </Column>
                  </Row>
                ))
              ) : (
                <Text className="text-sm text-gray-600">
                  Consulta el detalle de tus productos en tu cuenta.
                </Text>
              )}
            </Section>

            <Hr className="my-6 border-gray-200" />
            <Section>
              <Row>
                <Column>
                  <Text className="m-0 py-1 text-sm text-gray-600">Subtotal</Text>
                </Column>
                <Column className="text-right">
                  <Text className="m-0 py-1 text-sm text-gray-900">
                    {formatPrice(order?.item_subtotal, order?.currency_code)}
                  </Text>
                </Column>
              </Row>
              {Number(order?.discount_total ?? 0) > 0 ? (
                <Row>
                  <Column>
                    <Text className="m-0 py-1 text-sm text-gray-600">
                      Descuentos
                    </Text>
                  </Column>
                  <Column className="text-right">
                    <Text className="m-0 py-1 text-sm text-gray-900">
                      -{formatPrice(order?.discount_total, order?.currency_code)}
                    </Text>
                  </Column>
                </Row>
              ) : null}
              <Row>
                <Column>
                  <Text className="m-0 py-1 text-sm text-gray-600">Envío</Text>
                </Column>
                <Column className="text-right">
                  <Text className="m-0 py-1 text-sm text-gray-900">
                    {formatPrice(order?.shipping_total, order?.currency_code)}
                  </Text>
                </Column>
              </Row>
              <Row>
                <Column>
                  <Text className="m-0 py-1 text-sm text-gray-600">IGV (18%)</Text>
                </Column>
                <Column className="text-right">
                  <Text className="m-0 py-1 text-sm text-gray-900">
                    {formatPrice(order?.tax_total, order?.currency_code)}
                  </Text>
                </Column>
              </Row>
              <Hr className="my-3 border-gray-200" />
              <Row>
                <Column>
                  <Text className="m-0 py-1 text-base font-semibold text-gray-900">
                    Total pagado
                  </Text>
                </Column>
                <Column className="text-right">
                  <Text className="m-0 py-1 text-base font-semibold text-gray-900">
                    {formatPrice(order?.total, order?.currency_code)}
                  </Text>
                </Column>
              </Row>
            </Section>

            {address ? (
              <Section className="mt-8">
                <Heading as="h2" className="mb-2 text-base font-semibold">
                  Dirección de entrega
                </Heading>
                <Text className="m-0 text-sm leading-6 text-gray-600">
                  {fullName(address.first_name, address.last_name)}
                  {address.address_1 ? (
                    <>
                      <br />
                      {address.address_1}
                    </>
                  ) : null}
                  {address.address_2 ? (
                    <>
                      <br />
                      {address.address_2}
                    </>
                  ) : null}
                  {address.city ? (
                    <>
                      <br />
                      {address.city}
                    </>
                  ) : null}
                  {address.province ? `, ${address.province}` : null}
                  {address.postal_code ? ` ${address.postal_code}` : null}
                  {address.phone ? (
                    <>
                      <br />Teléfono: {address.phone}
                    </>
                  ) : null}
                </Text>
              </Section>
            ) : null}

            <Hr className="my-8 border-gray-200" />
            <Section>
              <Text className="m-0 text-center text-xs leading-5 text-gray-500">
                Gracias por elegir RUNASTORE.
                <br />
                Referencia del pedido: {order?.id ?? "-"}
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
