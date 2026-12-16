import { useEffect, useState } from 'react';
import { hero } from '../../canvas/heroState';
import { heroCopy } from '../../content/hero';
import { t } from '../../lib/i18n';
import { clamp } from '../../lib/math';
import { isHandheld } from '../../lib/renderMode';

type Permission = () => Promise<'granted' | 'denied'>;
const requestPermission = () =>
  (globalThis.DeviceOrientationEvent as { requestPermission?: Permission } | undefined)
    ?.requestPermission;

/**
 * Tilt stands in for the pointer on phones. Where a permission exists, ask quietly first: Android
 * grants it, iOS refuses without a tap, and only then does the button show up.
 */
export function TiltButton() {
  const [active, setActive] = useState(() => isHandheld() && !requestPermission());
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    const request = requestPermission();
    if (!isHandheld() || !request) return;
    request.call(DeviceOrientationEvent).then(
      (answer) => {
        setActive(answer === 'granted');
      },
      () => {
        setAsk(true);
      },
    );
  }, []);

  useEffect(() => {
    if (!active) return;
    const onTilt = (e: DeviceOrientationEvent) => {
      hero.tilt.x = clamp((e.gamma ?? 0) / 30, -1, 1);
      // ~45° is how a phone is normally held.
      hero.tilt.y = clamp((45 - (e.beta ?? 45)) / 30, -1, 1);
    };
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      window.removeEventListener('deviceorientation', onTilt);
      hero.tilt.x = hero.tilt.y = 0;
    };
  }, [active]);

  if (!ask) return null;
  const enable = () => {
    setAsk(false);
    void requestPermission()
      ?.call(DeviceOrientationEvent)
      .then((answer) => {
        setActive(answer === 'granted');
      })
      .catch(() => undefined);
  };
  return (
    <button type="button" onClick={enable} className="mono -my-3 py-3 text-bone underline">
      {t(heroCopy.tilt)}
    </button>
  );
}
