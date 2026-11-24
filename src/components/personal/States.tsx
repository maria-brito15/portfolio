import type { ReactNode } from 'react';

// Estado vazio do espaço cultural (filete à esquerda). O texto sempre diz o que está acontecendo.
export function Empty({ children }: { children: ReactNode }) {
  return <p className="pe-state pe-state--empty">{children}</p>;
}
