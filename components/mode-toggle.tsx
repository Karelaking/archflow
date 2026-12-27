"use client"

import * as React from "react"
import { LaptopIcon, MoonIcon, SunIcon } from "@pikaicons/core-free"
import { useTheme } from "next-themes"

import { AppIcon } from "@/components/icon"
import { applyThemeWithTransition } from "@/components/theme-transition"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface ModeToggleProps {
  variant?: React.ComponentProps<typeof Button>["variant"]
  size?: React.ComponentProps<typeof Button>["size"]
  className?: string
  iconSize?: number
  strokeWidth?: number
}

export function ModeToggle({
  variant = "ghost",
  size = "icon",
  className,
  iconSize = 16,
  strokeWidth = 1.75,
}: ModeToggleProps) {
  const { setTheme, theme } = useTheme()
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)

  const handleSelect = (next: "light" | "dark" | "system") => {
    applyThemeWithTransition(next, setTheme, triggerRef.current)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            ref={triggerRef}
            variant={variant}
            size={size}
            aria-label="Toggle theme"
            title="Switch theme"
            className={className}
          />
        }
      >
        <AppIcon
          icon={SunIcon}
          size={iconSize}
          strokeWidth={strokeWidth}
          className="scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90"
        />
        <AppIcon
          icon={MoonIcon}
          size={iconSize}
          strokeWidth={strokeWidth}
          className="absolute scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0"
        />
        <span className="sr-only">Toggle theme</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => handleSelect("light")}>
            <AppIcon icon={SunIcon} size={14} className="text-muted-foreground" />
            <span className={theme === "light" ? "font-medium text-brand-purple" : ""}>
              Light
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleSelect("dark")}>
            <AppIcon icon={MoonIcon} size={14} className="text-muted-foreground" />
            <span className={theme === "dark" ? "font-medium text-brand-purple" : ""}>
              Dark
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleSelect("system")}>
            <AppIcon icon={LaptopIcon} size={14} className="text-muted-foreground" />
            <span className={theme === "system" ? "font-medium text-brand-purple" : ""}>
              System
            </span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
