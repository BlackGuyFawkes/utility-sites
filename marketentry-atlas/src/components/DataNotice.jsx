import { Info } from './icons';

export default function DataNotice({ preview = false, message }) {
  return (
    <div className={preview ? 'notice notice-warning' : 'notice'}>
      <Info size={19} aria-hidden="true" />
      <div>
        <strong>{preview ? 'Preview mode' : 'Data note'}</strong>
        <p>{message || (preview
          ? 'The Census API key is not configured or the live service is unavailable. Values shown are synthetic interface-demo data, and this page is marked noindex.'
          : 'ACS figures are estimates. CBP figures can include suppression or classification limits and should be interpreted with the methodology notes.')}</p>
      </div>
    </div>
  );
}
