import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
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
        <Suspense fallback={<div className="min-h-svh" />}>
          <Acts />
        </Suspense>
      ) : (
        <div className="min-h-svh" />
      )}
    </>
  );
}
