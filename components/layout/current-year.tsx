"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * The page is statically generated, so the server value is the build year.
 * On the client it always reflects the visitor's current year, even if the
 * site has not been rebuilt since New Year.
 */
export function CurrentYear({ buildYear }: { buildYear: number }) {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => buildYear
  )
  return <>{year}</>
}
