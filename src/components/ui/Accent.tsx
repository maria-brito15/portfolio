/** Sets `*word*` in the italic accent. */
export function Accent({ children }: { children: string }) {
  return children
    .split('*')
    .map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <span key={i}>{part}</span>));
}
