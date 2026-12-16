import { lazy, Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { t } from '../lib/i18n';
import { renderMode } from '../lib/renderMode';
import { LenisProvider } from './providers/LenisProvider';
import { useRouteChange } from './useRouteChange';
import { useScrollTriggerLeakCheck } from './useScrollTriggerLeakCheck';

const Cursor = lazy(async () => ({ default: (await import('../components/ui/Cursor')).Cursor }));
const Nav = lazy(async () => ({ default: (await import('../components/nav/Nav')).Nav }));
const Stage = lazy(() => import('../canvas/Stage'));

export function Layout() {
  const mode = renderMode.use();
  useScrollTriggerLeakCheck();
  useRouteChange();
  return (
    <LenisProvider>
      <a href="#main" className="skip-link mono">
        {t({ pt: 'Pular para o conteúdo', en: 'Skip to content' })}
      </a>
      <Suspense fallback={null}>
        <Nav />
      </Suspense>
      {mode !== 'static' && (
        <Suspense fallback={null}>
          <Stage mode={mode} />
        </Suspense>
      )}
      <main id="main" tabIndex={-1} className="relative z-10">
        <Outlet />
        {/* The first page of every visit shares the key "default", so the path tells them apart. */}
        <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
      </main>
      <div className="grain" aria-hidden="true" />
      <Suspense fallback={null}>
        <Cursor />
      </Suspense>
    </LenisProvider>
  );
}
