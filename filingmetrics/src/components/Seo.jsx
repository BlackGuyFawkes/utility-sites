import { useEffect } from 'react';
import { applySeo } from '../lib/seo';

export default function Seo(props) {
  useEffect(() => {
    applySeo(props);
  }, [props.title, props.description, props.path, props.noindex, props.type, JSON.stringify(props.schema)]);
  return null;
}
