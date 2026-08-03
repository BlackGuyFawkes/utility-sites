import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import MetricCard from '../components/MetricCard';
import CollegeCard from '../components/CollegeCard';
import Faq from '../components/Faq';
import StatusBanner from '../components/StatusBanner';
import { getCollege } from '../lib/api';
import { colleges, findCollege, majors } from '../lib/catalog';
import { currency, percent, number, safeUrl, collegePath } from '../lib/format';
import { SITE } from '../config/site';
import { ArrowIcon, ExternalIcon, LocationIcon } from '../components/Icons';

export default function CollegePage() {
  const { slug } = useParams();
  const id = slug?.split('-')[0];
  const local = findCollege(id);
  const [state, setState] = useState({ college: local || null, source: local ? 'mock' : '', loading: true, notFound: false });

  useEffect(() => {
    const controller = new AbortController();
    getCollege(id, { signal: controller.signal }).then((data) => setState({ college: data.result, source: 'live', loading: false, notFound: false })).catch((error) => {
      if (error.name === 'AbortError') return;
      setState({ college: local || null, source: local ? 'mock' : '', loading: false, notFound: !local });
    });
    return () => controller.abort();
  }, [id, local]);

  const related = useMemo(() => state.college ? colleges.filter((item) => item.id !== state.college.id && (item.state === state.college.state || item.majors?.some((major) => state.college.majors?.includes(major)))).slice(0, 3) : [], [state.college]);
  if (state.loading && !state.college) return <main className="container content-section"><div className="page-loading">Loading college profile…</div></main>;
  if (state.notFound || !state.college) return <main className="container content-section"><Seo title="College not found" description="The requested college profile could not be found." path={`/college/${slug}`} noindex/><div className="empty-state"><h1>College profile not found</h1><p>The record may be unavailable or the live API key may not be configured.</p><Link className="button" to="/search">Search colleges</Link></div></main>;
  const college = state.college;
  const path = collegePath(college);
  const website = safeUrl(college.schoolUrl);
  const description = `${college.name} cost and outcomes: average net price ${currency(college.netPrice)}, graduation rate ${percent(college.graduationRate)}, median earnings ${currency(college.medianEarnings)} and typical debt ${currency(college.medianDebt)}.`;
  const schema = [{ '@context': 'https://schema.org', '@type': 'CollegeOrUniversity', name: college.name, url: website || `${SITE.url}${path}`, address: { '@type': 'PostalAddress', addressLocality: college.city, addressRegion: college.state, postalCode: college.zip, addressCountry: 'US' } }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type':'ListItem', position:1, name:'Home', item:SITE.url }, { '@type':'ListItem', position:2, name:'Colleges', item:`${SITE.url}/search` }, { '@type':'ListItem', position:3, name:college.name, item:`${SITE.url}${path}` }] }];
  const scoreWidth = `${Math.max(0, Math.min(100, college.valueScore || 0))}%`;
  return (
    <main>
      <Seo title={`${college.name}: Cost, Debt, Graduation and Earnings`} description={description} path={path} schema={schema}/>
      <div className="container content-section profile-top">
        <Breadcrumbs items={[{label:'Colleges',to:'/search'},{label:college.name}]}/>
        <StatusBanner source={state.source}/>
        <div className="profile-heading-grid">
          <div><p className="eyebrow">College profile</p><h1>{college.name}</h1><p className="location large"><LocationIcon/>{college.city}, {college.state} · {college.ownership}</p><p className="lead">{college.summary || `Review cost, completion, debt and earnings indicators reported for ${college.name}.`}</p><div className="button-row">{website && <a className="button" href={website} target="_blank" rel="noreferrer">Official website <ExternalIcon/></a>}<Link className="button secondary" to={`/compare?ids=${college.id}`}>Add to comparison <ArrowIcon/></Link></div></div>
          <aside className="value-score-card"><span>CollegeValue score</span><strong>{college.valueScore ?? '—'}</strong><small>out of 100</small><div className="score-track"><i style={{width:scoreWidth}}/></div><p>An independent summary of selected cost and outcome indicators. <Link to="/methodology">See formula</Link>.</p></aside>
        </div>
        <div className="metrics-grid">
          <MetricCard label="Average net price" value={currency(college.netPrice)} note="Average annual cost after grants and scholarships" tone="teal"/>
          <MetricCard label="Graduation rate" value={percent(college.graduationRate)} note="Institution-level completion indicator" tone="blue"/>
          <MetricCard label="Median earnings" value={currency(college.medianEarnings)} note="Reported post-college earnings measure" tone="gold"/>
          <MetricCard label="Median debt" value={currency(college.medianDebt)} note="Typical debt among measured completers" tone="purple"/>
        </div>
      </div>

      <section className="soft-section"><div className="container content-section profile-content-grid"><div>
        <div className="section-heading"><p className="eyebrow">Cost and access</p><h2>What students may pay</h2><p>Published tuition and average net price answer different questions. Net price incorporates grants and scholarships for measured students; it is not an individual aid offer.</p></div>
        <div className="data-table" role="table" aria-label="College cost and access metrics">
          <div role="row"><span role="cell">In-state tuition</span><strong role="cell">{currency(college.tuitionInState)}</strong></div>
          <div role="row"><span role="cell">Out-of-state tuition</span><strong role="cell">{currency(college.tuitionOutState)}</strong></div>
          <div role="row"><span role="cell">Average net price</span><strong role="cell">{currency(college.netPrice)}</strong></div>
          <div role="row"><span role="cell">Admission rate</span><strong role="cell">{percent(college.admissionRate)}</strong></div>
          <div role="row"><span role="cell">Undergraduate students</span><strong role="cell">{number(college.studentSize)}</strong></div>
        </div>
      </div><aside className="context-card"><h2>How to use this profile</h2><ol><li>Compare net price, not tuition alone.</li><li>Check the reported data year.</li><li>Review program-specific outcomes where available.</li><li>Confirm current costs on the college’s official website.</li><li>Use your financial-aid offer for the final decision.</li></ol><p>Last data year shown: <strong>{college.dataYear || 'latest available'}</strong></p></aside></div></section>

      <section className="container content-section two-column"><div><div className="section-heading"><p className="eyebrow">Outcome context</p><h2>Completion, debt and earnings</h2></div><p>A higher graduation rate can indicate that more students complete their programs, but it does not explain why. Earnings differ by major, location, further education and personal circumstances. Debt data may exclude students who did not borrow or groups suppressed for privacy.</p><div className="bar-list"><div><span>Graduation rate</span><div><i style={{width:`${(college.graduationRate || 0)*100}%`}}/></div><strong>{percent(college.graduationRate)}</strong></div><div><span>Admission rate</span><div><i style={{width:`${(college.admissionRate || 0)*100}%`}}/></div><strong>{percent(college.admissionRate)}</strong></div></div></div><div className="source-card"><h2>Source and freshness</h2><p>Production data is retrieved from the {SITE.sourceName}. Values may represent different reporting cohorts and years.</p><dl><div><dt>Displayed source</dt><dd>{state.source === 'live' ? 'Official API response' : 'Clearly labeled demo record'}</dd></div><div><dt>Data year</dt><dd>{college.dataYear || 'Latest available'}</dd></div><div><dt>Last page review</dt><dd>{SITE.lastReviewed}</dd></div></dl><a className="text-link" href={SITE.sourceUrl} target="_blank" rel="noreferrer">Visit the official data source <ExternalIcon/></a></div></section>

      {college.majors?.length > 0 && <section className="container content-section"><div className="section-heading"><p className="eyebrow">Study areas</p><h2>Related major guides</h2></div><div className="pill-links">{college.majors.map((slug) => { const major = majors.find((item) => item.slug === slug); return major ? <Link key={slug} to={`/major/${slug}`}>{major.name}</Link> : null; })}</div></section>}
      {related.length > 0 && <section className="container content-section"><div className="section-heading split"><div><p className="eyebrow">Continue comparing</p><h2>Related colleges</h2></div><Link className="text-link" to={`/state/${college.state.toLowerCase()}`}>More in {college.state} <ArrowIcon/></Link></div><div className="card-grid">{related.map((item) => <CollegeCard key={item.id} college={item}/>)}</div></section>}
      <Faq title={`Questions about ${college.name}`} items={[
        { question: `What is the average net price at ${college.name}?`, answer: `The displayed average net price is ${currency(college.netPrice)} for the reported cohort. It is not a personalized price quote.` },
        { question: `What is the graduation rate at ${college.name}?`, answer: `The displayed institution-level graduation indicator is ${percent(college.graduationRate)}. Definitions and cohorts can vary, so review the methodology and official source.` },
        { question: `How much do graduates of ${college.name} earn?`, answer: `The displayed median earnings measure is ${currency(college.medianEarnings)}. Earnings vary substantially by program, location, experience and further education.` }
      ]}/>
    </main>
  );
}
