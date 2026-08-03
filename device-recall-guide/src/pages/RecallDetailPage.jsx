import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot';
import Breadcrumbs from '../components/Breadcrumbs';
import DataNotice from '../components/DataNotice';
import Loading from '../components/Loading';
import MetricCard from '../components/MetricCard';
import Seo from '../components/Seo';
import { Building2, CalendarDays, ExternalLink, FileText, Tag } from '../components/icons';
import { fetchRecallDetail } from '../lib/api';
import { classLabel, formatDate, manufacturerPath, productCodePath, shortText } from '../lib/format';
import { articleSchema, breadcrumbsSchema } from '../lib/seo';

function Field({ label, children }) {
  if (!children) return null;
  return <div className="detail-field"><dt>{label}</dt><dd>{children}</dd></div>;
}

export default function RecallDetailPage() {
  const { recallNumber } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let active = true;
    setData(null); setError(null);
    fetchRecallDetail(recallNumber).then((result) => { if (active) setData(result); }).catch((reason) => { if (active) setError(reason); });
    return () => { active = false; };
  }, [recallNumber]);

  const primary = data?.records?.[0];
  const enforcement = data?.enforcement?.[0];
  const path = `/recall/${encodeURIComponent(recallNumber)}/${primary ? encodeURIComponent(String(primary.productDescription || 'record').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)) : 'record'}`;
  const breadcrumbs = useMemo(() => [{ label: 'Home', to: '/' }, { label: 'Recalls', to: '/recalls' }, { label: recallNumber, to: path }], [recallNumber, path]);

  if (error) return <section className="container section"><Seo title={`Recall ${recallNumber}`} description="Medical-device recall record." path={path} noindex /><div className="error-card"><h1>Recall record not found</h1><p>{error.message}</p><Link className="button" to="/recalls">Search recalls</Link></div></section>;
  if (!data || !primary) return <section className="container section"><Loading label="Loading recall record…" /></section>;

  const title = `${primary.productDescription || 'Medical device'} recall ${primary.recallNumber || recallNumber}`;
  const description = shortText(`FDA medical-device recall record for ${primary.productDescription || 'a medical device'} from ${primary.manufacturer || 'the listed recalling firm'}.`, 155);
  const schema = [breadcrumbsSchema(breadcrumbs), articleSchema({ headline: title, description, path, datePublished: primary.posted, dateModified: primary.terminated || primary.posted })];
  const recallClass = enforcement?.classification || primary.recallClass;

  return (
    <>
      <Seo title={title} description={description} path={path} noindex={data.preview} type="article" schema={schema} />
      <section className="container section">
        <Breadcrumbs items={breadcrumbs} />
        <div className="record-heading">
          <div><span className="eyebrow">FDA device recall record</span><h1>{primary.productDescription || 'Medical device recall'}</h1><p>{primary.manufacturer || 'Recalling firm not listed'}</p></div>
          <span className={`status-badge status-${String(primary.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`}>{primary.status || enforcement?.status || 'Status not listed'}</span>
        </div>
        {data.preview && <DataNotice preview>This is a fictional demonstration record because the live openFDA service was unavailable. It is marked noindex and is not a real recall.</DataNotice>}
        <DataNotice warning>This page is informational, not medical advice. A recall may involve a correction, inspection, software update, labeling change, replacement, or removal. Verify whether your exact model, lot, or serial range is affected.</DataNotice>

        <div className="metric-grid">
          <MetricCard label="Recall number" value={primary.recallNumber || recallNumber} note="Use this identifier when checking the official record." icon={FileText} />
          <MetricCard label="Device class" value={classLabel(primary.deviceClass)} note="Regulatory class of the device type, when listed." icon={Tag} />
          <MetricCard label="Recall class" value={recallClass || 'Not listed'} note="Health-hazard classification from the enforcement record, when matched." icon={Tag} />
          <MetricCard label="Posted" value={formatDate(primary.posted || enforcement?.reportDate)} note="Date the record was posted or reported." icon={CalendarDays} />
        </div>

        <div className="two-column section-sub">
          <article className="summary-card">
            <h2>Recall summary</h2>
            <dl className="detail-list">
              <Field label="Reason for recall">{primary.reason || enforcement?.reason}</Field>
              <Field label="Action">{primary.action}</Field>
              <Field label="Root cause">{primary.rootCause}</Field>
              <Field label="Affected codes or lots">{primary.codeInfo || enforcement?.codeInfo}</Field>
              <Field label="Distribution">{primary.distribution || enforcement?.distribution}</Field>
              <Field label="Product quantity">{primary.quantity || enforcement?.quantity}</Field>
            </dl>
          </article>
          <aside className="summary-card">
            <h2>Record identifiers</h2>
            <dl>
              <Field label="Recalling firm">{primary.manufacturer && !data.preview ? <Link to={manufacturerPath(primary.manufacturer)}>{primary.manufacturer}</Link> : primary.manufacturer}</Field>
              <Field label="Product code">{primary.productCode && !data.preview ? <Link to={productCodePath(primary.productCode)}>{primary.productCode}</Link> : primary.productCode}</Field>
              <Field label="Event ID">{primary.eventId}</Field>
              <Field label="Initiated">{formatDate(primary.initiated || enforcement?.initiationDate)}</Field>
              <Field label="Terminated">{formatDate(primary.terminated || enforcement?.terminationDate)}</Field>
              <Field label="Location">{[primary.city, primary.state, primary.country].filter(Boolean).join(', ') || null}</Field>
            </dl>
          </aside>
        </div>

        {data.records.length > 1 && <section className="content-section"><h2>Additional records under this recall number</h2><div className="table-wrap"><table><thead><tr><th>Product description</th><th>Product code</th><th>Status</th><th>Posted</th></tr></thead><tbody>{data.records.slice(1).map((record, index) => <tr key={`${record.productCode}-${index}`}><td>{record.productDescription || 'Not listed'}</td><td>{record.productCode || 'Not listed'}</td><td>{record.status || 'Not listed'}</td><td>{formatDate(record.posted)}</td></tr>)}</tbody></table></div></section>}

        <AdSlot />

        <section className="content-section">
          <h2>What to do with this information</h2>
          <ol>
            <li>Match the product name, model, catalog number, lot, serial range, or other code against the official notice.</li>
            <li>Read the action requested by the recalling firm. It may call for inspection, correction, return, replacement, or another response.</li>
            <li>Contact the manufacturer, healthcare facility, or qualified clinician when the device affects ongoing care.</li>
            <li>Use the official FDA and manufacturer channels for urgent or product-specific instructions.</li>
          </ol>
          <div className="source-box">
            <h2>Official sources</h2>
            {data.sourceUrl ? <p><a href={data.sourceUrl} target="_blank" rel="noreferrer">Open the matching openFDA recall query <ExternalLink size={15} /></a></p> : <p>Official source link is unavailable in preview mode.</p>}
            <p>Source fields can change or be corrected. The official FDA record controls if it conflicts with this page.</p>
          </div>
          <div className="faq-card"><h2>Recall record FAQ</h2><details><summary>Does a recall mean every device is dangerous?</summary><p>No. Recalls can be limited to specific models, lots, software versions, or distribution periods and can involve correction rather than removal.</p></details><details><summary>Should I stop using the device immediately?</summary><p>Do not make that decision based only on this page. Follow the specific recall notice and seek qualified medical guidance when the device is part of care.</p></details><details><summary>Why can the device class and recall class differ?</summary><p>They measure different things: regulatory controls for the device type versus the health-hazard classification of the recall action.</p></details></div>
        </section>
      </section>
    </>
  );
}
