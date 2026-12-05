import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export function MathTex({ value, display = false, className }: { value: string; display?: boolean; className?: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(value, { throwOnError: false, displayMode: display, strict: 'ignore' });
    } catch {
      return null;
    }
  }, [value, display]);
  if (html === null) return <code className={className}>{value}</code>;
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
