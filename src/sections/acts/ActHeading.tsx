import { type ReactNode, useRef } from 'react';
import type { Show } from '../../canvas/gpgpu/tableaux';
import { Accent } from '../../components/ui/Accent';
import { Nod } from '../../components/ui/Nod';
import { alreadyShown } from '../../lib/served';
import { gsap, useGSAP } from '../../motion/gsap';
import { onArrive } from '../../motion/onArrive';
import { media, SplitText } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';

/** Act label (scrambles in) and title (rises line by line from behind a mask). */
interface Props {
  label: string;
  title: string;
  id: string;
  show?: Show;
  level?: 'h1' | 'h2';
  children?: ReactNode;
}

export function ActHeading({ label, title, id, show, level: Title = 'h2', children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        const el = root.current;
        const title = el?.querySelector('.act__title');
        if (!el || !title || alreadyShown(el)) return;
        // Split only on arrival: measuring every title at once would hold up the page.
        let split: SplitText | undefined;
        gsap.set(title, { opacity: 0 });
        const stop = onArrive(el, () => {
          gsap.set(title, { clearProps: 'opacity' });
          gsap.from(el.querySelector('.act__label'), {
            duration: dur.lg,
            scrambleText: { text: ' ', chars: 'lowerCase' },
          });
          split = SplitText.create(title, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: ({ lines }) =>
              gsap.from(lines, {
                yPercent: 110,
                duration: dur.lg,
                ease: 'reveal',
                stagger: stagger.line,
              }),
          });
        });
        return () => {
          stop();
          split?.revert();
        };
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="act__heading" data-where={label}>
      <div>
        <p className="act__label mono">{label}</p>
        <Title id={id} tabIndex={Title === 'h1' ? -1 : undefined} className="act__title">
          <Accent>{title}</Accent>
        </Title>
        {children}
      </div>
      {show && <Nod show={show} />}
    </div>
  );
}
