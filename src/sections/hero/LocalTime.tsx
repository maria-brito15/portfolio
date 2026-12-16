import { useEffect, useState } from 'react';
import { heroCopy } from '../../content/hero';

const format = new Intl.DateTimeFormat('pt-BR', {
  timeZone: heroCopy.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function LocalTime() {
  const [now, setNow] = useState(() => format.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(format.format(new Date()));
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, []);
  return <span className="tabular-nums">{now}</span>;
}
