import { AlertTriangle, Info } from './icons';

export default function DataNotice({ preview = false, children, warning = false }) {
  const isWarning = warning || preview;
  return (
    <div className={`notice ${isWarning ? 'notice-warning' : ''}`} role={isWarning ? 'alert' : 'note'}>
      {isWarning ? <AlertTriangle /> : <Info />}
      <div>
        <strong>{preview ? 'Fictional preview data' : warning ? 'Important limitation' : 'Data note'}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}
