# Embedding Agora modules

Every Agora page can be embedded as a standalone iframe widget. This is a first-class feature — the embed mode removes navigation and chrome, leaving only the data visualization.

## How to embed

Append `?embed=true` to any Agora URL:

```html
<iframe
  src="https://agora.example.com/hemicycle?embed=true"
  width="100%"
  height="600"
  frameborder="0"
  allowfullscreen
></iframe>
```

## Cross-origin policy

All routes return these headers to allow embedding from any domain:

```
Content-Security-Policy: frame-ancestors *
X-Frame-Options: ALLOWALL
```

## Available embeds

| Module | URL pattern | Useful params |
|--------|------------|---------------|
| Hémicycle | `/hemicycle?embed=true` | `scrutin=<id>` |
| Lois | `/lois?embed=true` | `status=<status>` |
| Détail loi | `/lois/<id>?embed=true` | — |
| Partis | `/partis?embed=true` | `periode=3m\|6m\|12m` |
| Budget | `/budget?embed=true` | `annee=<year>` |
| Infrastructure | `/infrastructure?embed=true` | `type=<type>`, `statut=<status>` |
| Élus | `/elus?embed=true` | `groupe=<slug>` |
| Fiche élu | `/elus/<id>?embed=true` | — |
| Circonscription | `/circonscription/<code>?embed=true` | — |
| Marchés | `/marches?embed=true` | `region=<code>` |

## Responsive sizing

Embeds are fully responsive. For chart-heavy pages (hémicycle, partis, budget), a minimum width of 600px is recommended. Map embeds (infrastructure) work best at 800px+ wide.

## Implementing embed support in a new page

Every `page.tsx` must follow this pattern:

```tsx
interface PageProps {
  searchParams: Promise<{ embed?: string; /* other params */ }>
}

export default async function MyPage({ searchParams }: PageProps) {
  const { embed, /* other params */ } = await searchParams
  const isEmbed = embed === 'true'

  // ... fetch data ...

  return (
    <EmbedShell title="My Module" source="source.gouv.fr" naked={isEmbed}>
      {/* page content */}
    </EmbedShell>
  )
}
```

`<EmbedShell naked={true}>` hides the top navigation bar (`<Nav>`) and renders just the module content.
