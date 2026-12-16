import type { ReactNode } from 'react';

/** A theatre ticket: what it is for on the left, the stub to tear off on the right. */
export function Ticket({ top, stub, children }: Record<'top' | 'stub' | 'children', ReactNode>) {
  return (
    <span className="ticket">
      <span className="ticket__main">
        <span className="mono">{top}</span>
        <span className="ticket__title">{children}</span>
      </span>
      <span className="ticket__stub">{stub}</span>
    </span>
  );
}
