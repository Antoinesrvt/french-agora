'use client'

import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
  Link,
  Button,
  Tabs,
  Tab,
} from '@/components/heroui'
import { TricolorBar } from '@agora/ui'
import { ExternalLink, Settings } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { GlobalSearch } from './GlobalSearch'

const NAV_ITEMS = [
  { href: '/circonscription', label: 'Ma Circo' },
  { href: '/hemicycle', label: 'Hémicycle' },
  { href: '/elus', label: 'Élus' },
  { href: '/lois', label: 'Lois' },
  { href: '/partis', label: 'Partis' },
  { href: '/budget', label: 'Budget' },
  { href: '/infrastructure', label: 'Infrastructure' },
  { href: '/marches', label: 'Marchés' },
]

export function Nav() {
  const pathname = usePathname()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const activeKey = NAV_ITEMS.find((item) => pathname.startsWith(item.href))?.href ?? ''

  return (
    <Navbar
      maxWidth="xl"
      isBordered
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
      classNames={{
        base: 'bg-background/90 backdrop-blur-md',
        wrapper: 'px-4 sm:px-6',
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

      {/* Desktop nav — HeroUI Tabs underlined variant for proper themed active state */}
      <NavbarContent className="hidden h-full sm:flex" justify="center">
        <Tabs
          selectedKey={activeKey}
          onSelectionChange={(key) => router.push(String(key))}
          variant="underlined"
          size="sm"
          classNames={{
            base: 'h-full',
            tabList: 'h-full gap-0 rounded-none border-b-0 bg-transparent p-0',
            tab: 'h-full px-3',
            cursor: 'w-full bg-primary',
            tabContent:
              'group-data-[selected=true]:text-foreground group-data-[selected=true]:font-medium text-default-500',
          }}
        >
          {NAV_ITEMS.map((item) => (
            <Tab key={item.href} title={item.label} />
          ))}
        </Tabs>
      </NavbarContent>

      {/* Actions */}
      <NavbarContent justify="end" className="gap-1">
        <GlobalSearch />
        <Button
          as="a"
          href="/admin"
          isIconOnly
          variant="light"
          size="sm"
          aria-label="Administration"
          className="text-default-500 hover:text-foreground"
        >
          <Settings size={15} />
        </Button>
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
