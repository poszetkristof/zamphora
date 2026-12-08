import type { ReactNode } from "react"

/**
 * The root layout has no <html>, so this page brings its own. The locale is unknown here,
 * so it offers both languages, each named in itself.
 */
export default function NotFound(): ReactNode {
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
