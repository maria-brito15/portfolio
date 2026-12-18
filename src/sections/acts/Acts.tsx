import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { scroller } from '../../lib/scroller';
import { ScrollTrigger } from '../../motion/scroll';
import { useRefreshOnResize } from '../../motion/useRefreshOnResize';
import '../../styles/shared.css';
import './acts.css';
import './pocket.css';
import { Backstage } from './Backstage';
import { Encore } from './Encore';
import { Ensemble } from './Ensemble';
import { Finale, Footer } from './Finale';
import { Focus } from './Focus';
import { Hire } from './Hire';
import { Manifesto } from './Manifesto';
import { Pipeline } from './Pipeline';
import { Reading } from './Reading';
import { Services } from './Services';
import { Skills } from './SkillGraph';
import { Timeline } from './Timeline';
import { WebTech } from './WebTech';
import { Work } from './Work';

/** Everything below the hero. One chunk, so the scroll triggers are always created in page order. */
export default function Acts() {
  useRefreshOnResize();
  const { hash, key } = useLocation();
  const arrival = useRef(useNavigationType() === 'POP' && key !== 'default' ? '' : hash.slice(1));
  useEffect(() => {
    // `/#contact` opened from another page: these sections did not exist yet when it was asked for.
    const id = arrival.current;
    if (!id) return;
    const wait = window.setTimeout(() => {
      arrival.current = '';
      ScrollTrigger.refresh();
      const target = document.getElementById(id);
      if (!target) return;
      const { lenis } = scroller;
      lenis?.resize();
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
      else target.scrollIntoView();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }, 120);
    return () => {
      window.clearTimeout(wait);
    };
  }, []);

  return (
    <>
      <Manifesto />
      <Focus />
      <Pipeline />
      <Work />
      <Ensemble />
      <Backstage />
      <Skills />
      <WebTech />
      <Timeline />
      <Reading />
      <Hire />
      <Encore />
      <Finale />
      <Services />
      <Footer />
    </>
  );
}
