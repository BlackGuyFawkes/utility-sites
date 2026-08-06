import { Link } from 'react-router';
import { COMMON_SYMPTOMS, POPULAR_DRUGS } from '@/lib/api';
import { FileWarning, Pill, Stethoscope } from 'lucide-react';
import LatestUpdates from '../components/LatestUpdates';

export default function Home() {
  return (
    <div className="space-y-12">
      <LatestUpdates />
      <section className="text-center space-y-4 py-6">
        <h1 className="text-4xl font-bold tracking-tight">
          What side effects has a drug <span className="text-teal-600">actually been reported</span> to cause?
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Every page is built from real FDA adverse-event reports and official drug labels —
          not opinions, not forums.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Pill className="h-5 w-5 text-teal-600" /> Most-searched drugs</h2>
        <div className="flex flex-wrap gap-2">
          {POPULAR_DRUGS.map((d) => (
            <Link key={d} to={`/drug/${d}`} className="rounded-full border px-4 py-2 text-sm capitalize hover:bg-teal-600 hover:text-white hover:border-teal-600 transition">
              {d}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Stethoscope className="h-5 w-5 text-teal-600" /> Browse by reported side effect</h2>
        <div className="flex flex-wrap gap-2">
          {COMMON_SYMPTOMS.map((s) => (
            <Link key={s} to={`/side-effect/${s}`} className="rounded-full border px-4 py-2 text-sm capitalize hover:bg-teal-600 hover:text-white hover:border-teal-600 transition">
              {s.replace(/-/g, ' ')}
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-muted/40 p-6 flex flex-wrap items-center gap-4 justify-between">
        <div className="flex items-center gap-3">
          <FileWarning className="h-8 w-8 text-amber-500" />
          <div>
            <h2 className="font-semibold">Latest FDA drug recalls</h2>
            <p className="text-sm text-muted-foreground">Class I, II and III enforcement reports, updated continuously.</p>
          </div>
        </div>
        <Link to="/recalls" className="rounded-full bg-teal-600 text-white px-6 py-2 text-sm font-medium hover:bg-teal-700">View recalls →</Link>
      </section>

      <section className="text-sm text-muted-foreground max-w-3xl space-y-2">
        <h2 className="text-foreground font-semibold">How to read the numbers on this site</h2>
        <p>
          The FDA's FAERS database collects <em>voluntary reports</em> of suspected side effects. A count of
          "1,000 reports of dizziness" means 1,000 people (or their doctors) filed a report mentioning dizziness
          while taking the drug — it does <strong>not</strong> mean the drug caused it, and it can't tell you how
          common the effect is. Use these pages as a starting point for a conversation with your doctor.
        </p>
      </section>
    </div>
  );
}
