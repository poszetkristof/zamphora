import type { ReactNode } from "react"
import "./globals.css"

type Props = { children: ReactNode }

/** The <html> tag is in [locale]/layout.tsx, because its lang attribute depends on the locale. */
export default function RootLayout({ children }: Props): ReactNode {
  return children
}
