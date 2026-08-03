import { ExternalIcon } from './Icons';
import { SITE } from '../config/site';
export default function SourceNotice({ children, dataset = 'OpenFEMA Disaster Declarations Summaries v2' }) {
  return <aside className="source-notice"><strong>Source and interpretation</strong><p>{children || <>Data shown here comes from {dataset}. Historical declarations describe federal actions and designated areas; they are not a complete record of every damaging event and do not measure current property-level risk.</>}</p><a href={SITE.sourceUrl} target="_blank" rel="noreferrer">Open the official OpenFEMA source <ExternalIcon/></a></aside>;
}
