import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import SearchBox from '../components/SearchBox';
import CollegeCard from '../components/CollegeCard';
import Faq from '../components/Faq';
import { colleges, majors } from '../lib/catalog';
import { SITE } from '../config/site';
import { ArrowIcon, CheckIcon, CompareIcon } from '../components/Icons';
import LatestUpdates from '../components/LatestUpdates';

export default function HomePage() {
  const featured = [...colleges].sort((a, b) => b.valueScore - a.valueScore).slice(0, 6);
  const schema = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }, { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url, logo: `${SITE.url}/favicon.svg` }];
  return (
    <>
      <LatestUpdates />
      <Seo title="Compare College Cost, Debt and Outcomes" description={SITE.description} path="/" schema={schema}/>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">College decisions, made clearer</p>
            <h1>Compare colleges by <span>value</span>, not hype.</h1>
            <p className="hero-copy">Explore cost, graduation, student debt and post-college earnings using public U.S. Department of Education data.</p>
            <SearchBox/>
            <div className="hero-trust"><span><CheckIcon/> Public data</span><span><CheckIcon/> Clear methodology</span><span><CheckIcon/> No rankings for sale</span></div>
          </div>
          <div className="hero-panel" aria-label="Example college value snapshot">
            <div className="hero-panel-header"><span>Value snapshot</span><strong>College A</strong></div>
            <div className="snapshot-score"><span>Value score</span><strong>88</strong><small>out of 100</small></div>
            <div className="snapshot-row"><span>Average net price</span><strong>$16,540</strong></div>
            <div className="snapshot-row"><span>Graduation rate</span><strong>85.7%</strong></div>
            <div className="snapshot-row"><span>Median earnings</span><strong>$70,300</strong></div>
            <p>Scores summarize selected indicators. They are not a recommendation or guarantee.</p>
          </div>
        </div>
      </section>

      <section className="container feature-strip" aria-label="Site benefits">
        <div><span className="feature-icon">$</span><div><strong>Understand real cost</strong><p>Compare published tuition with average net price.</p></div></div>
        <div><span className="feature-icon"><CompareIcon/></span><div><strong>Compare outcomes</strong><p>Review completion, debt and earnings in context.</p></div></div>
        <div><span className="feature-icon">◎</span><div><strong>Trace every number</strong><p>See the source, data year and methodology.</p></div></div>
      </section>

      <section className="container content-section">
        <div className="section-heading split"><div><p className="eyebrow">Featured profiles</p><h2>Strong value indicators</h2><p>Start with schools that combine affordability, completion and earnings signals in our demo catalog.</p></div><Link className="button secondary" to="/search">Search all colleges <ArrowIcon/></Link></div>
        <div className="card-grid">{featured.map((college) => <CollegeCard key={college.id} college={college}/>)}</div>
      </section>

      <section className="soft-section">
        <div className="container content-section">
          <div className="section-heading"><p className="eyebrow">Explore by study area</p><h2>Popular majors</h2><p>Major pages combine program intent with institution-level value indicators. Field-of-study expansion is documented in the project guide.</p></div>
          <div className="link-card-grid">{majors.map((major) => <Link className="link-card" key={major.slug} to={`/major/${major.slug}`}><span>{major.cpcTier} intent</span><strong>{major.name}</strong><p>{major.description}</p><em>Explore colleges <ArrowIcon/></em></Link>)}</div>
        </div>
      </section>

      <section className="container content-section editorial-grid">
        <div><p className="eyebrow">Read numbers responsibly</p><h2>A useful comparison needs context.</h2><p>College data can answer important questions, but no single number captures academic fit, campus environment, program quality or an individual student’s financial-aid offer.</p><p>CollegeValue Atlas explains each measure, identifies missing values and keeps our value-score formula public. Use it to build a shortlist—not to replace school research or professional financial advice.</p><Link to="/methodology" className="text-link">Read the methodology <ArrowIcon/></Link></div>
        <div className="editorial-checklist"><h3>Every profile includes</h3><ul><li><CheckIcon/> Clear metric definitions</li><li><CheckIcon/> Data year and source</li><li><CheckIcon/> Missing-data warnings</li><li><CheckIcon/> Related colleges and majors</li><li><CheckIcon/> Original explanatory context</li></ul></div>
      </section>

      <Faq items={[
        { question: 'Where does the college data come from?', answer: 'The production site uses the official U.S. Department of Education College Scorecard API. The downloadable project also includes clearly labeled sample records so it works before an API key is configured.' },
        { question: 'Is the value score an official government ranking?', answer: 'No. It is an independent summary score created by CollegeValue Atlas from selected cost and outcome indicators. The formula is published on the Methodology page.' },
        { question: 'Does average net price equal what I will personally pay?', answer: 'No. Average net price is a historical institutional measure. Your actual cost depends on residency, household finances, aid, housing, program and other factors.' }
      ]}/>
    </>
  );
}
