import { Info } from 'lucide-react';

export default function DataNotice({ preview = false, message }) {
  return (
    <div className={preview ? 'notice notice-warning' : 'notice'}>
      <Info size={19} aria-hidden="true" />
      <div>
        <strong>{preview ? 'Preview mode' : 'Data note'}</strong>
        <p>{message || (preview
          ? 'Live SEC data is unavailable in this environment. No financial values are being estimated.'
          : 'Values are normalized from SEC XBRL facts and should be checked against the original filing.')}</p>
      </div>
    </div>
  );
}
