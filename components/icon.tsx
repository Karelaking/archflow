"use client"

import { PikaIcon, type IconSvgElement } from "@pikaicons/react"
import { cn } from "@/lib/utils"

interface AppIconProps {
  icon: IconSvgElement
  size?: number | string
  strokeWidth?: number | string
  className?: string
  label?: string
}

/**
 * Monochrome Pikaicons wrapper enforcing Threadboard defaults:
 * decorative icons carry aria-hidden="true"; meaningful standalone icons pass label.
 */
export function AppIcon({
  icon,
  size = 16,
  strokeWidth = 1.75,
  className,
  label,
}: AppIconProps) {
  return (
    <PikaIcon
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      className={cn("shrink-0", className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    />
  )
}
