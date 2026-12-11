'use client'

import { useEffect, useRef } from 'react'

interface TurnstileRenderOptions {
  sitekey: string
  action: string
  language: string
  appearance: 'always' | 'execute' | 'interaction-only'
  'response-field-name': string
}

interface TurnstileApi {
  render(container: HTMLElement, options: TurnstileRenderOptions): string | undefined
  reset(widgetId: string): void
  remove(widgetId: string): void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptPromise: Promise<TurnstileApi> | undefined

/** Loads Cloudflare's script once per page. With `strict-dynamic`, a script added by ours is allowed. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile_missing')))
    script.onerror = () => {
      scriptPromise = undefined
      reject(new Error('turnstile_load_failed'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

interface TurnstileProps {
  siteKey: string
  /** Server Action check name; must match the server's expected action. */
  action: string
  language: string
  /** Form field the token is posted in. */
  fieldName: string
  /** Changes after every submit (the action's result): tokens are single-use, so the widget gets a fresh one. */
  resetSignal: unknown
}

/**
 * Cloudflare Turnstile, mostly invisible (`interaction-only`). It adds a hidden input with the
 * token to the surrounding form. If the script can't load, nothing renders and the server refuses
 * the post with `verification_failed`, so the form still says what happened.
 */
export function Turnstile({ siteKey, action, language, fieldName, resetSignal }: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        const container = containerRef.current
        if (cancelled || !container || widgetIdRef.current) return
        widgetIdRef.current = api.render(container, {
          sitekey: siteKey,
          action,
          language,
          appearance: 'interaction-only',
          'response-field-name': fieldName,
        })
      })
      .catch(() => {
        // Nothing to show: the server answers verification_failed and the form explains it.
      })
    return () => {
      cancelled = true
      const widgetId = widgetIdRef.current
      if (widgetId) window.turnstile?.remove(widgetId)
      widgetIdRef.current = undefined
    }
  }, [siteKey, action, language, fieldName])

  useEffect(() => {
    const widgetId = widgetIdRef.current
    if (resetSignal != null && widgetId) window.turnstile?.reset(widgetId)
  }, [resetSignal])

  return <div ref={containerRef} className="col-span-full empty:hidden" />
}
