import { Breadcrumbs } from '@/components/content/Breadcrumbs'
import { FAQ } from '@/components/content/FAQ'
import { Seo } from '@/components/seo/Seo'

const content: Record<string, { title: string; description: string; sections: { heading: string; body: string[] }[] }> = {
  about: {
    title: 'About BookAtlas',
    description: 'Learn why BookAtlas exists, how we organize bibliographic data, our sources, and the editorial standards behind our book discovery pages.',
    sections: [
      { heading: 'Our mission', body: ['BookAtlas was created to make bibliographic discovery easier to navigate. Readers often know only one piece of a book’s story: an author’s name, a series title, a favorite subject, or a publisher with a recognizable catalog. BookAtlas connects those paths into one clear atlas so readers can move naturally from a book to an author, from an author to similar subjects, and from a subject to new reading ideas.', 'The site is designed for casual readers, students, researchers, librarians, and anyone comparing editions or publication history. Instead of treating every book page as a dead end, we build contextual links that explain where a title fits in a broader literary landscape.'] },
      { heading: 'Data sources and standards', body: ['Our live bibliographic data comes from the public Open Library API. That means records are community-maintained and can include different editions, translations, reprints, and incomplete historical entries. We label uncertain or missing fields clearly and avoid inventing facts.', 'Editorial summaries are written to help users understand how to use the page, what each data field means, and which related category to explore next. We prioritize original explanatory text, accessible page structure, descriptive internal links, and transparent limitations.'] },
      { heading: 'What we plan next', body: ['Future releases will add richer series reading orders, publisher collections, subject trends, edition comparison tables, and improved cover galleries. Our goal is to grow methodically while keeping pages useful, fast, indexable, and understandable.'] },
    ],
  },
  contact: {
    title: 'Contact BookAtlas',
    description: 'Contact the BookAtlas team with corrections, feedback, data questions, partnership inquiries, or accessibility concerns.',
    sections: [
      { heading: 'How to reach us', body: ['Email: hello@bookatlas.example.com', 'For data corrections, include the BookAtlas page URL, the field that appears inaccurate, and a reliable source. For accessibility or technical issues, include your device, browser, and the page where the problem occurred.'] },
      { heading: 'Response expectations', body: ['We review messages Monday through Friday and normally respond within three business days. High-priority accessibility and privacy requests are reviewed first. Please do not send passwords, payment information, or confidential personal documents.'] },
      { heading: 'What helps us respond faster', body: ['A concise subject line, direct links, screenshots when relevant, and a short explanation of the requested change allow us to investigate without repeated follow-up. We welcome suggestions for subjects, series collections, and author pages.'] },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    description: 'BookAtlas privacy policy covering data collection, cookies, third-party services, analytics, retention, GDPR, and CCPA choices.',
    sections: [
      { heading: 'Information we collect', body: ['BookAtlas is designed as a low-data book discovery website. We collect search terms entered by users, standard technical logs such as browser type and approximate region, and preferences such as light or dark theme when stored locally by your browser. We do not ask readers to create accounts or submit payment information.', 'If you contact us by email or a contact form, we receive the name, email address, and message contents you provide. We use this information only to respond, investigate corrections, and improve the service.'] },
      { heading: 'Cookies and local storage', body: ['We may use local storage to remember display settings and improve repeat visits. Third-party services such as Open Library receive requests when your browser loads bibliographic records or cover images. Advertising partners, if enabled later, may use cookies or similar technologies to serve and measure ads.', 'You can control cookies through your browser settings. Blocking all cookies should not prevent basic reading, but some personalization and advertising controls may not work as expected.'] },
      { heading: 'Your choices and rights', body: ['Depending on your location, you may have rights to request access, correction, deletion, restriction, or portability of personal information. Residents of California and the European Economic Area may also have additional rights under CCPA and GDPR. Contact us to exercise these rights.', 'We retain correspondence only as long as reasonably needed for support, compliance, and record keeping. We do not sell personal information. We may disclose information if required by law or to protect the site and its users.'] },
    ],
  },
  terms: {
    title: 'Terms of Service',
    description: 'BookAtlas terms covering acceptable use, intellectual property, data accuracy, disclaimers, liability limits, and changes to the service.',
    sections: [
      { heading: 'Use of the site', body: ['By using BookAtlas, you agree to use the site for lawful, personal, non-destructive purposes. You may browse, search, and share links, but you may not disrupt the service, attempt unauthorized access, scrape in a way that degrades availability, or misrepresent automated traffic as ordinary human use.'] },
      { heading: 'Bibliographic data and intellectual property', body: ['Book records, cover images, and author information may come from Open Library and other third-party sources. Rights in covers, descriptions, and underlying works remain with their owners. BookAtlas interface design, explanatory text, and original collections are protected by applicable intellectual-property laws.'] },
      { heading: 'Disclaimers and liability', body: ['BookAtlas is provided “as is” without warranties of completeness, availability, or fitness for a particular purpose. Bibliographic records can contain edition differences and community-contributed errors. We are not liable for decisions made solely from incomplete metadata. We may update these terms and will post revisions on this page.'] },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    description: 'Learn how BookAtlas uses cookies and local storage for preferences, analytics, advertising, and performance, plus how to manage controls.',
    sections: [
      { heading: 'Technologies we use', body: ['BookAtlas may use cookies, local storage, and similar browser technologies. Local storage can remember your theme preference so the site does not reset on each visit. Essential technologies support security, load balancing, and page delivery.'] },
      { heading: 'Analytics and advertising', body: ['If analytics are enabled, they may measure page views, referral sources, device categories, and interaction patterns. If advertising is enabled, partners may use cookies to deliver relevant ads, cap frequency, and measure campaign performance. We aim to avoid intrusive advertising placements and deceptive layouts.'] },
      { heading: 'Managing preferences', body: ['Most browsers allow you to block, delete, or receive warnings about cookies. You can usually find these controls in browser privacy settings. Clearing site data may remove your theme choice and other saved preferences. Continued use of the site indicates acceptance of the cookie practices described here unless stricter consent rules apply in your location.'] },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    description: 'BookAtlas bibliographic accuracy disclaimer explaining third-party data, edition differences, editorial limitations, and external links.',
    sections: [
      { heading: 'Accuracy of bibliographic information', body: ['BookAtlas makes reasonable efforts to present clear book and author information, but bibliographic metadata can differ by edition, language, publisher, and release date. Open Library records are community-maintained, so missing covers, duplicate editions, alternate titles, and historical inaccuracies can occur.', 'Always verify critical details—such as ISBNs, citations, publication dates, and authorship—against publisher records, library catalogs, or authoritative academic sources before relying on them professionally.'] },
      { heading: 'No professional advice', body: ['BookAtlas provides discovery and reference information, not legal, academic, medical, or purchasing advice. Recommendations and subject groupings are editorial aids rather than guarantees of suitability, quality, or availability.'] },
      { heading: 'External services', body: ['We are not responsible for the availability or content of third-party APIs and external websites. Links and embedded images are provided for convenience and attribution, not endorsement.'] },
    ],
  },
}

export default function LegalPage({ kind }: { kind: keyof typeof content }) {
  const page = content[kind]
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Seo title={page.title} description={page.description} canonical={`/${kind}`} structuredData={{ '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description }} />
      <Breadcrumbs items={[{ label: page.title }]} />
      <h1 className="text-4xl font-black tracking-tight">{page.title}</h1>
      <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">This page explains how BookAtlas operates and what users should expect from the service. We keep the information practical and transparent so readers can make informed choices.</p>
      {page.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="text-2xl font-bold">{section.heading}</h2>
          {section.body.map((paragraph) => <p key={paragraph} className="mt-4 leading-8 text-slate-700 dark:text-slate-300">{paragraph}</p>)}
        </section>
      ))}
      <FAQ questions={[{ question: 'Is BookAtlas free to use?', answer: 'Yes. The site is free for readers. If advertising is shown later, it helps support hosting, maintenance, and content development.' }, { question: 'Can I request a correction?', answer: 'Yes. Send the page URL and a reliable source through the contact page so we can review the record and update our explanatory content where appropriate.' }, { question: 'Does BookAtlas store my reading activity?', answer: 'BookAtlas does not require accounts. Basic technical logs and browser preferences may be processed to operate and improve the site.' }]} />
    </div>
  )
}
