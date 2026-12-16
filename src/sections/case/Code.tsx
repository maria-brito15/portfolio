import { useEffect, useRef, useState } from 'react';
import type { CaseStudy } from '../../content/cases';
import { study } from '../../content/projectsPage';
import { t } from '../../lib/i18n';

export function Code({ code }: { code: NonNullable<CaseStudy['code']> }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.snippet.text);
    } catch {
      return; // no clipboard access: the code can still be selected
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };
  return (
    <figure className="code">
      <figcaption>
        <a href={code.url} target="_blank" rel="noreferrer">
          {code.file} ↗
        </a>
        <button type="button" onClick={() => void copy()} aria-live="polite">
          {t(copied ? study.copied : study.copy)}
        </button>
      </figcaption>
      {/* Highlighted by Shiki while building, from a file in this repository. */}
      <div dangerouslySetInnerHTML={{ __html: code.snippet.html }} />
    </figure>
  );
}
