import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './app/router';
import { lang } from './lib/i18n';
import { detectMode, onReducedMotion, prefersReducedMotion, renderMode } from './lib/renderMode';
import { served } from './lib/served';
import './styles/globals.css';

renderMode.set(detectMode());
// Asked for less movement during the visit: the stage goes still. Turned off again, it comes back
// with the next page load, rather than starting a show nobody asked for.
onReducedMotion(() => {
  if (prefersReducedMotion()) renderMode.set('static');
});
document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root');

const splash = document.getElementById('splash');
const waiting = () => document.documentElement.classList.contains('waiting');

/** The prerendered page stays until this one is ready to take its place in a single step. */
const start = async () => {
  await import('./components/nav/Nav'); // the bar is on screen already: it must not blink
  served.page = root.childElementCount > 0 && !waiting();
  served.greeting = Number(splash?.lastElementChild?.getAnimations()[0]?.currentTime ?? -1);
  served.acts = [...document.querySelectorAll('main > :not(.hero)')]
    .map(({ outerHTML }) => outerHTML)
    .join('');
  document.getElementById('still')?.remove();
  flushSync(() => {
    createRoot(root).render(
      <StrictMode>
        <RouterProvider router={router} />
      </StrictMode>,
    );
  });
  splash?.remove();
  document.documentElement.classList.remove('waiting', 'splash');
  window.setTimeout(() => {
    served.page = false;
  }, 1000);
};
if (router.state.initialized) void start();
else {
  const stop = router.subscribe(({ initialized }) => {
    if (!initialized) return;
    stop();
    void start();
  });
}
