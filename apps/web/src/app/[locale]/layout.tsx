import { LOCALES, Locale } from "@zamphora/contracts"
import type { ReactNode } from "react"

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export function generateStaticParams(): { locale: Locale }[] {
  return LOCALES.map((locale) => ({ locale }))
}

/** Only the listed locales are built. Any other first segment is a 404, not a third language. */
export const dynamicParams = false

export default async function LocaleLayout({ children, params }: Props): Promise<ReactNode> {
  const { locale } = await params
  return (
    <html lang={Locale.parse(locale)}>
      <body>{children}</body>
    </html>
  )
}
