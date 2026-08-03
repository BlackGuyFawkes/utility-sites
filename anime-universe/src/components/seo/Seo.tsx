import { useEffect } from 'react'
import type { PageMeta } from '@/lib/types'

const origin = 'https://animeuniverse.example.com'

export function Seo({ title, description, canonical, ogType = 'website', structuredData }: PageMeta) {
  useEffect(() => {
    const fullTitle = title.includes('AnimeUniverse') ? title : `${title} | AnimeUniverse`
    document.title = fullTitle
    setMeta('description', description)
    setMeta('og:title', fullTitle, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:url', `${origin}${canonical}`, 'property')
    setMeta('og:type', ogType, 'property')
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', fullTitle)
    setMeta('twitter:description', description)
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = `${origin}${canonical}`
    document.querySelectorAll('script[data-anime-schema]').forEach((node) => node.remove())
    if (structuredData) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.animeSchema = 'true'
      script.textContent = JSON.stringify(structuredData)
      document.head.appendChild(script)
    }
  }, [canonical, description, ogType, structuredData, title])
  return null
}

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let element = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)
  if (!element) { element = document.createElement('meta'); element.setAttribute(attr, name); document.head.appendChild(element) }
  element.content = content
}
