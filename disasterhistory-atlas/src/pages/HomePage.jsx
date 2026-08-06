import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SearchBox from '../components/SearchBox';
import DisasterCard from '../components/DisasterCard';
import StatusBanner from '../components/StatusBanner';
import Faq from '../components/Faq';
import AdSlot from '../components/AdSlot';
import { AlertIcon, CalendarIcon, MapPinIcon, ShieldIcon, WaterIcon } from '../components/Icons';
import { api } from '../lib/api';
import { counties, countyPath, hazards, hazardPath, states, statePath, years, yearPath } from '../lib/catalog';
import { SITE } from '../config/site';
import LatestUpdates from '../components/LatestUpdates';

const faq = [
  { q: 'Does a FEMA declaration mean every property in the listed county was damaged?', a: 'No. A designated area is included in a federal declaration, but damage and eligibility vary by property, applicant, program and event. Use official local and FEMA guidance for a specific situation.' },
  { q: 'Is this a current emergency-alert service?', a: 'No. DisasterHistory Atlas is a historical research site. For active warnings, evacuation orders or emergency instructions, use official local authorities and alert services.' },
  { q: 'Can declaration history predict future flood or disaster risk?', a: 'Not by itself. Historical declarations reflect federal actions, reporting practices and event impacts. They are not a property-level hazard model or insurance quote.' },
  { q: 'Why can one disaster appear in several county rows?', a: 'The declarations dataset records designated areas separately. The site groups those rows into one disaster profile while preserving the affected-area list.' }
];

export default function HomePage() {
  const [data, setData] = useState({ disasters: [] });
  useEffect(() => { api.recent(6).then(setData); }, []);
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url }
  ];
  return <><LatestUpdates />
    <Seo title="FEMA Disaster History by State, County, Hazard and Year" description="Search FEMA disaster declarations and explore historical designated areas, assistance summaries and selected flood-claim context by place and event." path="/" schema={schema}/>
    <section className="hero"><div className="container hero-grid"><div><p className="eyebrow">Federal disaster records, made easier to explore</p><h1>See how disaster declarations shaped a <span>place over time.</span></h1><p className="hero-copy">Search FEMA declarations by disaster number, title, state or county. Review affected areas, authorized programs, incident dates and public assistance context without turning history into a risk score.</p><SearchBox/><p className="search-hint">Try “Hurricane Ian,” “4791,” “Florida” or “Los Angeles County.”</p></div><div className="hero-panel"><p className="eyebrow">Each profile can include</p><div className="signal-grid"><div><AlertIcon/><span>Declaration type and incident category</span></div><div><CalendarIcon/><span>Incident and declaration timeline</span></div><div><MapPinIcon/><span>Counties and designated areas</span></div><div><WaterIcon/><span>Selected assistance and flood-record context</span></div></div><div className="trust-strip"><strong>History, not a forecast</strong><span>We do not publish property-risk scores, emergency alerts or insurance recommendations.</span></div></div></div></section>

    <section className="section container"><div className="section-heading split"><div><p className="eyebrow">Recent official records</p><h2>Explore recently declared disasters</h2><p>Rows from the official declaration dataset are grouped by disaster number so each event has one useful profile.</p></div><Link className="button secondary" to="/disasters">Browse declarations</Link></div>{data.preview && <StatusBanner mode="preview" message="This local preview is showing clearly labeled example records. Deployed Cloudflare Pages Functions load the live OpenFEMA data."/>}<div className="card-grid three">{data.disasters.map((item) => <DisasterCard disaster={item} key={item.disasterNumber}/>)}</div>{!data.disasters.length && <div className="loading-grid"><span/><span/><span/></div>}</section>

    <AdSlot/>
    <section className="section section-tint"><div className="container"><div className="section-heading"><p className="eyebrow">Geographic directories</p><h2>FEMA disaster history by state</h2><p>State pages summarize unique declarations and common incident types, then link to the underlying event profiles.</p></div><div className="directory-grid states-preview">{states.slice(0, 20).map((state) => <Link className="directory-card" key={state.code} to={statePath(state)}><strong>{state.name}</strong><span>View declaration history →</span></Link>)}</div><div className="center-action"><Link className="button secondary" to="/states">View all states</Link></div></div></section>

    <section className="section container"><div className="section-heading"><p className="eyebrow">Long-tail local research</p><h2>Popular county history pages</h2><p>County profiles connect local declaration history with designated-area records and a carefully labeled NFIP claims sample when available.</p></div><div className="directory-grid">{counties.slice(0, 12).map((county) => <Link className="directory-card" key={`${county.stateCode}-${county.slug}`} to={countyPath(county)}><strong>{county.name} County, {county.stateCode}</strong><span>Explore county records →</span></Link>)}</div><div className="center-action"><Link className="button secondary" to="/counties">Browse county directory</Link></div></section>

    <section className="section section-dark"><div className="container two-column"><div><p className="eyebrow">Understand the classification</p><h2>Browse declarations by hazard and year</h2><p>Compare how FEMA incident labels and declaration patterns change across time and geography.</p><div className="profile-actions"><Link className="button light" to={hazardPath(hazards[0])}>Explore severe storms</Link><Link className="button outline-light" to={yearPath(years[0])}>Browse {years[0]}</Link></div></div><div className="explanation-block dark-card"><ShieldIcon/><h3>What these pages do not establish</h3><p>A declaration count is not a severity ranking. It can be influenced by event scope, declaration policy, county designations and the structure of the source dataset.</p><p>Use the pages to understand recorded federal declarations—not to decide whether a home is safe, insurable or likely to experience a future event.</p></div></div></section>

    <div className="container"><Faq items={faq}/></div>
  </>;
}
