import type { ReactNode } from "react"

/**
 * CloudFront sends "/" to a locale before this page loads, so a person sees it only locally.
 * Each language is named in itself, so the two links need no translation.
 */
export default function RootPage(): ReactNode {
  return (
    <html lang="en">
      <body>
        <main>
          <ul>
            <li>
              <a href="/hu" lang="hu">
                Magyar
              </a>
            </li>
            <li>
              <a href="/en">English</a>
            </li>
          </ul>
        </main>
      </body>
    </html>
  )
}
