import { useEffect } from 'react'
import type { PageMeta } from '@/lib/types'

const site = 'BookAtlas'
const origin = 'https://bookatlas.example.com'

export function Seo({ title, description, canonical, ogType = 'website', structuredData }: PageMeta) {
  useEffect(() => {
    const fullTitle = title.includes(site) ? title : `${title} | ${site}`
    document.title = fullTitle
    setMeta('description', description)
    setMeta('og:title', fullTitle, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:url', `${origin}${canonical}`, 'property')
    setMeta('og:type', ogType, 'property')
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', fullTitle)
    setMeta('twitter:description', description)
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonicalLink) {
      canonicalLink = document.createElement('link')
      canonicalLink.rel = 'canonical'
      document.head.appendChild(canonicalLink)
    }
    canonicalLink.href = `${origin}${canonical}`
    document.querySelectorAll('script[data-bookatlas-schema]').forEach((node) => node.remove())
    if (structuredData) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.bookatlasSchema = 'true'
      script.textContent = JSON.stringify(structuredData)
      document.head.appendChild(script)
    }
  }, [canonical, description, ogType, structuredData, title])
  return null
}

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let element = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, name)
    document.head.appendChild(element)
  }
  element.content = content
}
