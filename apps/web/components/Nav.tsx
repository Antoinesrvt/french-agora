'use client'

import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Link,
} from '@heroui/react'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/hemicycle', label: 'Hémicycle' },
  { href: '/lois', label: 'Lois' },
  { href: '/partis', label: 'Partis' },
  { href: '/budget', label: 'Budget' },
  { href: '/infrastructure', label: 'Infrastructure' },
  { href: '/elus', label: 'Élus' },
  { href: '/marches', label: 'Marchés' },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <Navbar
      maxWidth="full"
      className="border-b border-divider bg-surface"
      isBordered
    >
      <NavbarBrand>
        <div className="flex items-center gap-2">
          {/* Tricolor vertical bar */}
          <div className="flex h-6 w-2 overflow-hidden rounded-sm">
            <div className="flex-1 bg-france-blue" />
            <div className="flex-1 bg-france-white border-y border-divider" />
            <div className="flex-1 bg-france-red" />
          </div>
          <Link href="/" className="text-lg font-bold text-foreground">
            Agora
          </Link>
        </div>
      </NavbarBrand>

      <NavbarContent className="hidden gap-1 md:flex" justify="center">
        {NAV_ITEMS.map((item) => (
          <NavbarItem key={item.href} isActive={pathname.startsWith(item.href)}>
            <Link
              href={item.href}
              className={
                pathname.startsWith(item.href)
                  ? 'text-primary font-medium'
                  : 'text-default-600 hover:text-foreground'
              }
              size="sm"
            >
              {item.label}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>

      <NavbarContent justify="end">
        <NavbarItem>
          <Link
            href="https://github.com/agora-france/agora"
            isExternal
            showAnchorIcon
            className="text-sm text-default-500"
          >
            GitHub
          </Link>
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  )
}
