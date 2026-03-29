'use client'

import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
  Link,
  Button,
} from '@/components/heroui'
import { TricolorBar } from '@agora/ui'
import { ExternalLink } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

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
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <Navbar
      maxWidth="xl"
      isBordered
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
      classNames={{
        base: 'bg-background/90 backdrop-blur-md',
        wrapper: 'px-4 sm:px-6',
        item: [
          'relative flex items-center',
          'data-[active=true]:after:content-[""]',
          'data-[active=true]:after:absolute',
          'data-[active=true]:after:bottom-0',
          'data-[active=true]:after:left-0',
          'data-[active=true]:after:right-0',
          'data-[active=true]:after:h-0.5',
          'data-[active=true]:after:rounded-full',
          'data-[active=true]:after:bg-primary',
        ].join(' '),
      }}
    >
      {/* Brand */}
      <NavbarContent justify="start">
        <NavbarMenuToggle
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="sm:hidden"
        />
        <NavbarBrand>
          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <TricolorBar orientation="vertical" />
            <span className="text-sm font-bold tracking-tight text-foreground">Agora</span>
          </Link>
        </NavbarBrand>
      </NavbarContent>

      {/* Desktop nav */}
      <NavbarContent className="hidden gap-0 sm:flex" justify="center">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <NavbarItem key={item.href} isActive={isActive}>
              <Link
                href={item.href}
                size="sm"
                className={
                  isActive
                    ? 'px-3 font-medium text-foreground'
                    : 'px-3 font-normal text-default-500 transition-colors hover:text-foreground'
                }
              >
                {item.label}
              </Link>
            </NavbarItem>
          )
        })}
      </NavbarContent>

      {/* Actions */}
      <NavbarContent justify="end" className="gap-1">
        <NavbarItem>
          <Button
            as="a"
            href="https://github.com/agora-france/agora"
            isIconOnly
            variant="light"
            size="sm"
            aria-label="GitHub"
            className="text-default-500 hover:text-foreground"
          >
            <ExternalLink size={15} />
          </Button>
        </NavbarItem>
      </NavbarContent>

      {/* Mobile menu */}
      <NavbarMenu className="gap-0 pt-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <NavbarMenuItem key={item.href}>
              <Link
                href={item.href}
                color={isActive ? 'primary' : 'foreground'}
                className="w-full py-3 text-sm font-medium"
                onPress={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            </NavbarMenuItem>
          )
        })}
      </NavbarMenu>
    </Navbar>
  )
}
