// components/NewsletterSignup.tsx
"use client"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/cn"

/**
 * Thin wrapper around the superhoreca.app newsletter embed loaded in the root
 * layout. The script exposes `mount(el)` for an inline form and `open()` for
 * its own modal; both are used here.
 *
 * Everything renders nothing until the script answers, so an ad blocker (or a
 * failed load) leaves no dead control behind instead of a button that silently
 * does nothing.
 */
type NewsletterApi = {
  open?: () => void
  mount?: (target: Element | string, opts?: { ctaLabel?: string }) => void
}

declare global {
  interface Window {
    SuperHorecaNewsletter?: NewsletterApi
  }
}

const POLL_MS = 100
const MAX_TRIES = 60

/** Resolve once the embed has registered itself; gives up after ~6s. */
function whenReady(onReady: (api: NewsletterApi) => void): () => void {
  let cancelled = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const tick = (tries: number) => {
    if (cancelled) return
    const api = window.SuperHorecaNewsletter
    if (api && (api.mount || api.open)) {
      onReady(api)
      return
    }
    if (tries >= MAX_TRIES) return
    timer = setTimeout(() => tick(tries + 1), POLL_MS)
  }
  tick(0)
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

/**
 * Inline email form. Used for the permanent footer sign-up.
 * `label` is passed in already translated by the caller.
 */
export function NewsletterSignup({ label, className }: { label: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    return whenReady((api) => {
      // React strict mode runs effects twice; the flag stops a second form
      // from being appended to the same host.
      if (!api.mount || host.dataset.shWired) return
      host.dataset.shWired = "1"
      api.mount(host)
      setMounted(true)
    })
  }, [])

  return (
    <div className={cn(className, !mounted && "hidden")}>
      <h4 className="font-subtitle text-accent text-sm tracking-wide uppercase">{label}</h4>
      <div ref={hostRef} className="mt-4" />
    </div>
  )
}

/**
 * Button that opens the embed's own newsletter modal. Used inside the pop-up,
 * where a full form would crowd the poster.
 *
 * stopPropagation matters: the pop-up closes on a content click in some states,
 * so without it the sign-up would dismiss the poster on its way out.
 */
export function NewsletterLink({ children, className }: { children: string; className?: string }) {
  const [ready, setReady] = useState(false)

  useEffect(() => whenReady((api) => setReady(Boolean(api.open))), [])

  if (!ready) return null

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        window.SuperHorecaNewsletter?.open?.()
      }}
      className={className}
    >
      {children}
    </button>
  )
}
