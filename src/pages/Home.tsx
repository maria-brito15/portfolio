import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { served } from '../lib/served';
import { useTitle } from '../lib/title';
import { Hero } from '../sections/hero/Hero';
import { heroReady } from '../sections/hero/heroReady';

/** Kept once loaded, so coming back to this page renders at full height and the scroll position fits. */
let loaded: ComponentType | null = null;
const LazyActs = lazy(async () => {
  const { default: Acts } = await import('../sections/acts/Acts');
  loaded = Acts;
  return { default: Acts };
});

/**
 * The text of the acts is never missing from the page, whatever a reader or a crawler makes of the
 * opening. It is our own saved HTML, and out of reach until the live version takes its place.
 */
function Still() {
  return served.acts ? (
    <div className="acts-still" inert dangerouslySetInnerHTML={{ __html: served.acts }} />
  ) : (
    <div className="min-h-svh" />
  );
}

export function Home() {
  // The acts are built once the opening number is over, so they cannot cost it a frame.
  const [open, setOpen] = useState(Boolean(loaded));
  const [Acts] = useState<ComponentType>(() => loaded ?? LazyActs);
  useTitle();
  useEffect(() => {
    const check = () => {
      if (heroReady.get()) setOpen(true);
    };
    check();
    return heroReady.subscribe(check);
  }, []);

  return (
    <>
      <Hero />
      {open ? (
        <Suspense fallback={<Still />}>
          <Acts />
        </Suspense>
      ) : (
        <Still />
      )}
    </>
  );
}
