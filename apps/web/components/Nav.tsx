'use client'

import { Navbar, NavbarBrand, NavbarContent, NavbarItem, Link } from '@heroui/react'
import { TricolorBar } from '@agora/ui'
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
    <Navbar maxWidth="full" isBordered>
      <NavbarBrand>
        <div className="flex items-center gap-2">
          <TricolorBar orientation="vertical" />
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
              color={pathname.startsWith(item.href) ? 'primary' : 'foreground'}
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
            color="foreground"
            size="sm"
          >
            GitHub
          </Link>
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  )
}
