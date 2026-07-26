import { useMemo, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileSearch,
  Gavel,
  Landmark,
  Moon,
  Network,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  LEGAL_TOPICS,
  allCases,
  formatNumber,
  totalResults,
  type CaseRecord,
} from '../lib/case-data'

const palette = ['#2563eb', '#7c3aed', '#0891b2', '#d97706', '#059669', '#dc2626', '#4f46e5']
const cases = allCases()

function useTheme() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !isDark
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    setIsDark(next)
  }
  return { isDark, toggle }
}

function ThemeToggle() {
  const { isDark, toggle } = useTheme()
  return (
    <button type="button" onClick={toggle} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:border-blue-500/50 hover:bg-accent" aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600 dark:text-blue-300">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>
    </div>
  )
}

function AdSlot({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground ${className}`}>
      {label} — reserved ad slot
    </div>
  )
}

function StatCard({ icon: Icon, label, value, detail }: { icon: typeof Database; label: string; value: string; detail: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-blue-500/10 p-3 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300"><Icon className="h-5 w-5" /></div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{detail}</p>
    </div>
  )
}

function Selector({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold">{label}</label>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-12 w-full rounded-2xl border border-border bg-card px-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15">
        {children}
      </select>
    </div>
  )
}

function CaseCard({ record, selected, onSelect }: { record: CaseRecord; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} className={`rounded-3xl border bg-card p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${selected ? 'border-blue-500 ring-4 ring-blue-500/10' : 'border-border hover:border-blue-500/40'}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{record.courtLevel} · {record.date}</p>
          <h3 className="mt-2 line-clamp-3 text-lg font-bold text-foreground">{record.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{record.court}</p>
        </div>
        <Gavel className="h-5 w-5 shrink-0 text-blue-500" />
      </div>
      <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">{record.snippet}</p>
      <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-2xl bg-muted/60 p-3"><p className="text-muted-foreground">Citation</p><p className="font-semibold">{record.citation ?? '—'}</p></div>
        <div className="rounded-2xl bg-muted/60 p-3"><p className="text-muted-foreground">Docket</p><p className="font-semibold">{record.docket ?? '—'}</p></div>
      </div>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-300">Open explainer <ArrowRight className="h-4 w-4" /></span>
    </button>
  )
}

function CompareCase({ record, label }: { record: CaseRecord; label: string }) {
  return (
    <article className="rounded-3xl border border-border bg-card p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <h3 className="mt-2 line-clamp-3 text-2xl font-bold">{record.title}</h3>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-muted/60 p-4"><p className="text-sm text-muted-foreground">Court</p><p className="mt-1 font-bold">{record.court}</p></div>
        <div className="rounded-2xl bg-muted/60 p-4"><p className="text-sm text-muted-foreground">Date</p><p className="mt-1 font-bold">{record.date}</p></div>
        <div className="rounded-2xl bg-muted/60 p-4"><p className="text-sm text-muted-foreground">Citation</p><p className="mt-1 font-bold">{record.citation ?? 'Not listed'}</p></div>
        <div className="rounded-2xl bg-muted/60 p-4"><p className="text-sm text-muted-foreground">Docket</p><p className="mt-1 font-bold">{record.docket ?? 'Not listed'}</p></div>
      </div>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">{record.snippet}</p>
    </article>
  )
}

export default function Home() {
  const [selectedTopicId, setSelectedTopicId] = useState(LEGAL_TOPICS[0].id)
  const [query, setQuery] = useState('')
  const [selectedCaseTitle, setSelectedCaseTitle] = useState(LEGAL_TOPICS[0].cases[0].title)
  const [compareA, setCompareA] = useState(LEGAL_TOPICS[0].cases[0].title)
  const [compareB, setCompareB] = useState(LEGAL_TOPICS[1].cases[0].title)

  const topic = LEGAL_TOPICS.find((item) => item.id === selectedTopicId) ?? LEGAL_TOPICS[0]
  const selectedCase = cases.find((record) => record.title === selectedCaseTitle) ?? topic.cases[0]
  const compareCaseA = cases.find((record) => record.title === compareA) ?? cases[0]
  const compareCaseB = cases.find((record) => record.title === compareB) ?? cases[1]

  const filteredTopics = LEGAL_TOPICS.filter((item) => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return true
    return [item.title, item.audience, item.overview, ...item.keyIssues].some((value) => value.toLowerCase().includes(normalized))
  })

  const topicChartData = LEGAL_TOPICS.map((item) => ({ name: item.title.replace(' agreements', '').replace('Wrongful termination', 'Wrongful term.'), results: item.resultCount }))
  const yearChartData = useMemo(() => {
    const counts = new Map<number, number>()
    topic.cases.forEach((record) => {
      const year = Number(record.date.slice(-4))
      if (Number.isFinite(year)) counts.set(year, (counts.get(year) ?? 0) + 1)
    })
    return [...counts.entries()].sort(([a], [b]) => a - b).map(([year, count]) => ({ year: String(year), count }))
  }, [topic])

  const courtLevelData = ['Federal', 'State', 'Administrative'].map((level) => ({
    name: level,
    value: cases.filter((record) => record.courtLevel === level).length,
  }))

  const selectedTopicCase = topic.cases.some((record) => record.title === selectedCaseTitle)
    ? topic.cases.find((record) => record.title === selectedCaseTitle) ?? topic.cases[0]
    : selectedCase

  const chooseTopic = (id: string) => {
    setSelectedTopicId(id)
    const nextTopic = LEGAL_TOPICS.find((item) => item.id === id)
    if (nextTopic?.cases[0]) setSelectedCaseTitle(nextTopic.cases[0].title)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-500/20"><Scale className="h-5 w-5" /></div>
            <div><p className="font-bold tracking-tight">CasePlain</p><p className="text-xs text-muted-foreground">Court-case explainers</p></div>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground lg:flex">
            <a className="transition hover:text-foreground" href="#topics">Topics</a>
            <a className="transition hover:text-foreground" href="#cases">Cases</a>
            <a className="transition hover:text-foreground" href="#compare">Compare</a>
            <a className="transition hover:text-foreground" href="#citations">Citations</a>
            <a className="transition hover:text-foreground" href="#disclaimer">Disclaimer</a>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.18),transparent_34%),radial-gradient(circle_at_85%_15%,rgba(124,58,237,0.16),transparent_30%),linear-gradient(180deg,rgba(148,163,184,0.10),transparent)]" />
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300"><Gavel className="h-4 w-4" /> CourtListener opinion research</div>
              <h1 className="mt-6 max-w-4xl text-4xl font-black tracking-tight text-foreground sm:text-6xl">Court cases explained in plain English.</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                CasePlain turns public opinion search into consumer-friendly legal topic pages, case cards, glossary terms, attorney questions, and citation-tracker architecture — without pretending to be legal advice.
              </p>

              <div className="mt-8 grid max-w-2xl gap-4 sm:grid-cols-[0.9fr_1.1fr]">
                <Selector label="Choose topic" value={selectedTopicId} onChange={chooseTopic}>
                  {LEGAL_TOPICS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                </Selector>
                <div>
                  <label htmlFor="topic-search" className="mb-2 block text-sm font-semibold">Search explainers</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <input id="topic-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Non-compete, eviction, wage, breach…" className="h-12 w-full rounded-2xl border border-border bg-card pl-12 pr-4 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15" />
                  </div>
                </div>
              </div>

              {query.trim() && (
                <div className="mt-4 flex max-w-2xl flex-wrap gap-2">
                  {filteredTopics.map((item) => (
                    <button key={item.id} type="button" onClick={() => chooseTopic(item.id)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedTopicId === item.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}>
                      {item.title}
                    </button>
                  ))}
                  {filteredTopics.length === 0 && <span className="text-sm text-muted-foreground">No launch topic matches that search.</span>}
                </div>
              )}

              <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-amber-800 dark:text-amber-200">
                <strong>Not legal advice.</strong> These pages are educational research summaries. Court rules, deadlines, and outcomes depend on your facts and jurisdiction.
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#cases" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500">Explore cases <ArrowRight className="h-4 w-4" /></a>
                <a href="#topics" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold transition hover:bg-accent">Read topic explainer <BookOpenCheck className="h-4 w-4" /></a>
              </div>
            </div>

            <div className="rounded-[2rem] border border-border bg-card/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur dark:shadow-black/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">CourtListener opinion volume</p>
                  <p className="mt-1 text-xs text-muted-foreground">Published search-result count by topic</p>
                </div>
                <Database className="h-6 w-6 text-blue-500" />
              </div>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topicChartData} layout="vertical" margin={{ left: 10, right: 18 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.2} />
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={135} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip formatter={(value) => [`About ${formatNumber(Number(value))} opinions`, 'CourtListener results']} contentStyle={{ borderRadius: 16, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }} />
                    <Bar dataKey="results" radius={[0, 10, 10, 0]}>
                      {topicChartData.map((entry, index) => <Cell key={entry.name} fill={palette[index % palette.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-5 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
                Launch snapshot: <span className="font-semibold text-foreground">{formatNumber(cases.length)} curated cases</span> from approximately {formatNumber(totalResults())} topic-level opinion results.
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"><AdSlot label="Above-fold leaderboard" className="h-24 sm:h-28" /></div>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={BookOpenCheck} label="Legal topics" value={String(LEGAL_TOPICS.length)} detail="High-intent consumer and commercial topics with issue maps, glossary terms, and attorney questions." />
            <StatCard icon={Gavel} label="Curated cases" value={String(cases.length)} detail="Representative published opinions and search-result records from CourtListener topic pages." />
            <StatCard icon={Building2} label="Opinion universe" value={formatNumber(totalResults())} detail="Approximate CourtListener result count across the seven launch topic queries." />
            <StatCard icon={Users} label="Court levels" value="3" detail="Federal, state, and administrative/multidistrict records are labeled separately for safer interpretation." />
          </div>
        </section>

        <section id="topics" className="border-y border-border bg-muted/30 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="Plain-language explainer" title={topic.title} description={topic.overview} />
            <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="space-y-5">
                <div className="rounded-3xl border border-border bg-card p-6">
                  <div className="flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-blue-500" /><h3 className="text-xl font-bold">What usually matters</h3></div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {topic.keyIssues.map((issue) => <div key={issue} className="rounded-2xl bg-muted/60 p-4 text-sm font-semibold">{issue}</div>)}
                  </div>
                </div>
                <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-900 dark:text-amber-100">
                  <div className="flex items-center gap-3"><AlertTriangle className="h-6 w-6" /><h3 className="text-xl font-bold">Urgency note</h3></div>
                  <p className="mt-3 text-sm leading-7">{topic.urgency}</p>
                </div>
                <div className="rounded-3xl border border-border bg-card p-6">
                  <div className="flex items-center gap-3"><FileSearch className="h-6 w-6 text-indigo-500" /><h3 className="text-xl font-bold">Questions to ask a licensed attorney</h3></div>
                  <ul className="mt-5 space-y-3 text-sm leading-6 text-muted-foreground">
                    {topic.questionsForAttorney.map((question) => <li key={question}>• {question}</li>)}
                  </ul>
                </div>
              </div>

              <div className="space-y-5">
                <div className="rounded-3xl border border-border bg-card p-6">
                  <h3 className="text-xl font-bold">Glossary</h3>
                  <div className="mt-5 space-y-3">
                    {topic.glossary.map(({ term, definition }) => (
                      <details key={term} className="rounded-2xl bg-muted/60 p-4">
                        <summary className="cursor-pointer font-bold">{term}</summary>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">{definition}</p>
                      </details>
                    ))}
                  </div>
                </div>
                <div className="rounded-3xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between"><h3 className="text-xl font-bold">Selected case dates</h3><CalendarDays className="h-5 w-5 text-blue-500" /></div>
                  <div className="mt-6 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={yearChartData} margin={{ left: 8, right: 18, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="year" tickLine={false} axisLine={false} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                        <Tooltip formatter={(value) => [formatNumber(Number(value)), 'Curated cases']} contentStyle={{ borderRadius: 16, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }} />
                        <Bar dataKey="count" radius={[10, 10, 0, 0]} fill="#2563eb" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="rounded-3xl border border-border bg-card p-6">
                  <h3 className="text-xl font-bold">Source query</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">CourtListener reports about {formatNumber(topic.resultCount)} published opinions for “{topic.query}”. Open the source search to inspect the full live result set.</p>
                  <a href={topic.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-300">CourtListener topic search <ExternalLink className="h-4 w-4" /></a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="cases" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Representative case cards" title={`${topic.title} cases`} description="Select a case to inspect its court, date, citation, docket, and a plain-language research snippet. Always open the full opinion before relying on it." />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {topic.cases.map((record) => <CaseCard key={record.title} record={record} selected={selectedTopicCase.title === record.title} onSelect={() => setSelectedCaseTitle(record.title)} />)}
          </div>

          <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Selected case</p>
                <h3 className="mt-2 text-2xl font-black">{selectedTopicCase.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{selectedTopicCase.court} · {selectedTopicCase.date}</p>
              </div>
              <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm font-bold text-blue-700 dark:text-blue-300">{selectedTopicCase.courtLevel}</span>
            </div>
            <p className="mt-5 leading-7 text-muted-foreground">{selectedTopicCase.snippet}</p>
            <div className="mt-5 grid gap-3 rounded-2xl bg-muted/60 p-4 text-sm sm:grid-cols-3">
              <div><p className="text-muted-foreground">Citation</p><p className="font-bold">{selectedTopicCase.citation ?? 'Not listed in search result'}</p></div>
              <div><p className="text-muted-foreground">Docket</p><p className="font-bold">{selectedTopicCase.docket ?? 'Not listed in search result'}</p></div>
              <div><p className="text-muted-foreground">Topic</p><p className="font-bold">{topic.title}</p></div>
            </div>
            <a href={selectedTopicCase.sourceUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-300">Find this case on CourtListener <ExternalLink className="h-4 w-4" /></a>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_300px] lg:px-8"><AdSlot label="In-content" className="h-28" /><AdSlot label="Sidebar sticky" className="hidden h-[300px] lg:flex" /></div>

        <section id="compare" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Case-vs-case research" title="Compare two opinions before reading them" description="Contrast court level, date, citation, docket, and topic context to choose which full opinion to read first." />
          <div className="mx-auto mt-10 grid max-w-5xl gap-6 lg:grid-cols-2">
            <Selector label="Case A" value={compareA} onChange={setCompareA}>{cases.map((record) => <option key={record.title} value={record.title}>{record.title}</option>)}</Selector>
            <Selector label="Case B" value={compareB} onChange={setCompareB}>{cases.map((record) => <option key={record.title} value={record.title}>{record.title}</option>)}</Selector>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2"><CompareCase record={compareCaseA} label="Case A" /><CompareCase record={compareCaseB} label="Case B" /></div>
        </section>

        <section id="citations" className="border-y border-border bg-muted/30 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="Citation-tracker architecture" title="Citation context must stay source-backed" description="The launch app labels courts and dates now; live treatment, cited-by counts, and negative-history flags should only appear after a licensed/authenticated CourtListener API connection." />
            <div className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between"><h3 className="text-xl font-bold">Launch cases by court level</h3><Landmark className="h-5 w-5 text-blue-500" /></div>
                <div className="mt-6 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={courtLevelData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={105} paddingAngle={4}>
                        {courtLevelData.map((entry, index) => <Cell key={entry.name} fill={palette[index]} />)}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${value} cases`, name]} contentStyle={{ borderRadius: 16, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-3 text-sm">{courtLevelData.map((entry, index) => <span key={entry.name} className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: palette[index] }} /> {entry.name} · {entry.value}</span>)}</div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { title: 'Cited-by panel', detail: 'Show only verified citing opinions and cluster relationships from the source API.', icon: Network },
                  { title: 'Treatment flags', detail: 'Label negative, positive, questioned, and cited treatments with source snippets.', icon: ShieldAlert },
                  { title: 'Docket linkage', detail: 'Connect opinion, docket, parties, and later proceedings where the API supports it.', icon: ClipboardCheck },
                  { title: 'Freshness monitor', detail: 'Track new opinions by topic query and update topic snapshots on a schedule.', icon: CalendarDays },
                ].map(({ title, detail, icon: Icon }) => (
                  <div key={title} className="rounded-3xl border border-border bg-card p-6">
                    <div className="rounded-2xl bg-blue-500/10 p-3 text-blue-600 dark:text-blue-300"><Icon className="h-6 w-6" /></div>
                    <h3 className="mt-4 text-lg font-bold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="disclaimer" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Legal YMYL policy" title="Educational research, not a lawyer-client relationship" description="Court-case explainers sit in a legal YMYL niche. Every page must separate public-record facts from interpretation and route readers to qualified counsel for decisions." />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-border bg-card p-6">
              <Database className="h-8 w-8 text-blue-500" />
              <h3 className="mt-4 text-xl font-bold">Source facts</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                <li>• Case title and court</li>
                <li>• Publication date</li>
                <li>• Citation and docket where shown in search results</li>
                <li>• Search-result snippet</li>
                <li>• CourtListener source-query link</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6">
              <BookOpenCheck className="h-8 w-8 text-emerald-500" />
              <h3 className="mt-4 text-xl font-bold">Editorial layer</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                <li>• Plain-language issue maps</li>
                <li>• Glossary definitions</li>
                <li>• Questions for a licensed attorney</li>
                <li>• Jurisdiction and deadline warnings</li>
                <li>• Clear distinction between snippet and full opinion</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6">
              <AlertTriangle className="h-8 w-8 text-rose-500" />
              <h3 className="mt-4 text-xl font-bold">Never imply</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                <li>• Legal advice or representation</li>
                <li>• Guaranteed outcome or damages</li>
                <li>• That a snippet reflects the full holding</li>
                <li>• That a case is still good law without citation review</li>
                <li>• That deadlines are the same across states</li>
              </ul>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8"><AdSlot label="In-content" className="h-28" /></div>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.2fr] lg:px-8">
          <div>
            <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white"><Scale className="h-5 w-5" /></div><div><p className="font-bold">CasePlain</p><p className="text-xs text-muted-foreground">Plain-English legal research</p></div></div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">CourtListener-backed topic explainers, representative cases, glossary terms, attorney questions, and citation-tracker architecture.</p>
          </div>
          <div><h4 className="font-bold">Explore</h4><ul className="mt-4 space-y-2 text-sm text-muted-foreground"><li><a href="#topics" className="hover:text-foreground">Topic explainers</a></li><li><a href="#cases" className="hover:text-foreground">Case cards</a></li><li><a href="#compare" className="hover:text-foreground">Compare cases</a></li></ul></div>
          <div><h4 className="font-bold">Company</h4><ul className="mt-4 space-y-2 text-sm text-muted-foreground"><li><a href="#citations" className="hover:text-foreground">Citation policy</a></li><li><a href="#disclaimer" className="hover:text-foreground">Legal disclaimer</a></li><li><a href="mailto:editorial@caseplain.com" className="hover:text-foreground">Contact</a></li></ul></div>
          <div>
            <h4 className="font-bold">Launch snapshot</h4>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{LEGAL_TOPICS.length} topics, {cases.length} representative cases, and approximately {formatNumber(totalResults())} topic-level CourtListener results.</p>
            <a href="https://www.courtlistener.com/help/api/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-300">CourtListener API documentation <ExternalLink className="h-4 w-4" /></a>
          </div>
        </div>
        <div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">© 2026 CasePlain. Educational information only; not legal advice and no attorney-client relationship. Consult a licensed attorney about your situation.</div>
      </footer>
    </div>
  )
}
