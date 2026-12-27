"use client"

type ThemeValue = "light" | "dark" | "system"

interface TransitionDocument extends Document {
  startViewTransition?: (updateCallback: () => void) => {
    finished: Promise<void>
  }
}

/**
 * Applies a theme change with a directional circular View Transition reveal
 * originating from the trigger element when supported and reduced motion is off.
 */
export function applyThemeWithTransition(
  nextTheme: ThemeValue,
  setTheme: (theme: ThemeValue) => void,
  origin?: HTMLElement | { clientX: number; clientY: number } | null
) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    setTheme(nextTheme)
    return
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
  const doc = document as TransitionDocument

  if (prefersReducedMotion || typeof doc.startViewTransition !== "function") {
    setTheme(nextTheme)
    return
  }

  let x = window.innerWidth / 2
  let y = 22

  if (origin) {
    if ("getBoundingClientRect" in origin) {
      const rect = origin.getBoundingClientRect()
      x = rect.left + rect.width / 2
      y = rect.top + rect.height / 2
    } else {
      x = origin.clientX
      y = origin.clientY
    }
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const root = document.documentElement
  root.style.setProperty("--theme-tx", `${x}px`)
  root.style.setProperty("--theme-ty", `${y}px`)
  root.style.setProperty("--theme-tr", `${endRadius}px`)

  doc.startViewTransition(() => {
    setTheme(nextTheme)
  })
}
