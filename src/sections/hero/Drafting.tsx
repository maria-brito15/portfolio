import { useEffect, useState, type RefObject } from 'react';
import { heroCopy } from '../../content/hero';
import { t } from '../../lib/i18n';

interface Row {
  top: number;
  base: number;
  /** Left edge of every letter, plus the right edge of the last one */
  edges: number[];
}

/** Real geometry of the laid-out letters, relative to the hero. */
function survey(title: HTMLElement): Row[] {
  const frame = title.closest('.hero__stage')?.getBoundingClientRect();
  const ctx = document.createElement('canvas').getContext('2d');
  if (!frame || !ctx) return [];
  const style = getComputedStyle(title);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const metrics = ctx.measureText('E');
  return [...title.querySelectorAll('.hero__line')].map((line) => {
    const node = line.firstChild as Text;
    const boxes = [...node.data].map((_, i) => {
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      return range.getBoundingClientRect();
    });
    const first = boxes[0] as DOMRect;
    const last = boxes.at(-1) as DOMRect;
    const base = first.top - frame.top + metrics.fontBoundingBoxAscent;
    return {
      top: base - metrics.actualBoundingBoxAscent,
      base,
      edges: [...boxes.map((box) => box.left), last.right].map((x) => x - frame.left),
    };
  });
}

/** Architectural tick: a short slash where a dimension ends. */
const tick = (x: number, y: number) => `M${x - 5} ${y + 5}l10 -10`;

function Elevation({ row, side, compact }: { row: Row; side: -1 | 1; compact: boolean }) {
  const { top, base, edges } = row;
  const left = edges[0] as number;
  const right = edges.at(-1) as number;
  const edge = side < 0 ? top : base;
  const chain = edge + side * 24;
  const total = edge + side * (compact ? 24 : 58);
  const axis = edge + side * 92;
  const beside = side < 0 ? right + (compact ? 14 : 30) : left - (compact ? 14 : 30);
  const middle = (left + right) / 2;
  const level = (y: number) => `M${left - 46} ${y}H${right + 46}`;
  return (
    <g style={{ '--wait': side < 0 ? '0s' : '0.15s' }}>
      <path className="draft__level" d={level(top) + level(base)} />
      <path
        className="draft__line"
        pathLength={1}
        d={`M${left} ${edge + side * 6}V${total + side * 7}M${right} ${edge + side * 6}V${total + side * 7}`}
      />
      <path className="draft__line" pathLength={1} d={`M${left} ${total}H${right}`} />
      <path className="draft__line" pathLength={1} d={`M${beside} ${base}V${top}`} />
      <path
        className="draft__tick"
        d={tick(left, total) + tick(right, total) + tick(beside, top) + tick(beside, base)}
      />
      <rect x={middle - 36} y={total - 9} width={72} height={18} />
      <text className="draft__total" x={middle} y={total}>
        {Math.round(right - left)} px
      </text>
      <g transform={`translate(${beside} ${(top + base) / 2}) rotate(-90)`}>
        <rect x={-18} y={-8} width={36} height={16} />
        <text>{Math.round(base - top)}</text>
      </g>
      {!compact && (
        <>
          <path className="draft__line" pathLength={1} d={`M${left} ${chain}H${right}`} />
          <path className="draft__tick" d={edges.map((x) => tick(x, chain)).join('')} />
          {edges.slice(0, -1).map((x, i) => {
            const next = edges[i + 1] as number;
            const centre = (x + next) / 2;
            return (
              <g key={x}>
                <text x={centre} y={chain + side * 13}>
                  {Math.round(next - x)}
                </text>
                <path
                  className="draft__line"
                  pathLength={1}
                  d={`M${centre} ${total + side * 12}V${axis - side * 12}`}
                />
                <circle cx={centre} cy={axis} r={12} />
                <text x={centre} y={axis}>
                  {side < 0 ? i + 1 : String.fromCharCode(65 + i)}
                </text>
              </g>
            );
          })}
        </>
      )}
    </g>
  );
}

/** Blueprint around the name. Every number is measured live, so it changes with the window. */
export function Drafting({ title }: { title: RefObject<HTMLElement | null> }) {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    const el = title.current;
    if (!el) return;
    let gone = false;
    const measure = () => {
      if (!gone) setRows(survey(el));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    void document.fonts.ready.then(measure);
    return () => {
      gone = true;
      observer.disconnect();
    };
  }, [title]);

  const [first, second] = rows;
  const compact = window.innerWidth < 768 || window.innerHeight < 620;
  // The title block goes in the corner the offset second line leaves open.
  const room = (second?.edges[0] ?? 0) - 110;
  return (
    <div className="draft" aria-hidden="true">
      {first && second && (
        <>
          <svg>
            <Elevation row={first} side={-1} compact={compact} />
            <Elevation row={second} side={1} compact={compact} />
          </svg>
          {!compact && room > 200 && (
            <dl
              className="draft__sheet"
              style={{
                left: 'var(--margin)',
                width: Math.min(room - 10, 300),
                top: second.top + 24,
              }}
            >
              {heroCopy.sheet.map(([term, value]) => (
                <div key={term.en}>
                  <dt className="mono">{t(term)}</dt>
                  <dd>{t(value)}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      )}
    </div>
  );
}
