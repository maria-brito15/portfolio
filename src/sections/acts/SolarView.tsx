import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { Link } from 'react-router';
import { ensemble, skills as copy, work } from '../../content/home';
import { nameOf } from '../../content/names';
import { projectsUsing } from '../../content/skills';
import { routes, t } from '../../lib/i18n';
import { useReducedMotion } from '../../lib/renderMode';
import { gsap } from '../../motion/gsap';
import { kin, ORBITS, planets, positionOf, TILT, web, type Pair, type Planet } from './solar';
import { scene, Stage } from './Stage';

const byName = new Map(planets.map((planet) => [planet.name, planet]));
/** Where nothing else says it: stars, scattered but always the same. */
const stars = Array.from({ length: 70 }, (_, i) => ({
  x: ((i * 397) % 1000) - 500,
  y: ((i * 611) % 880) - 440,
  r: 0.8 + (i % 4) * 0.5,
}));
const SIDE = 500;
const spot = (planet: Planet) => {
  const { x, y } = positionOf(planet, 0);
  return `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
};

/** The projects as a solar system, with a line between the ones made with the same things. */
export function SolarView() {
  const svg = useRef<SVGSVGElement>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [skill, setSkill] = useState<string | null>(null);
  const [stopped, setStopped] = useState(false);
  const reduced = useReducedMotion();
  const clock = useRef(0);
  const hovered = useRef<string | null>(null);

  const planet = chosen ? byName.get(chosen) : undefined;
  const family = chosen ? (kin.get(chosen) ?? []).slice(0, 4) : [];
  const lit = skill ? projectsUsing(skill) : family.map(({ name }) => name);
  const rays: Pair[] = chosen
    ? lit.filter((name) => name !== chosen).map((name) => [chosen, name])
    : [];
  const state = (name: string) =>
    !chosen ? undefined : name === chosen ? 'chosen' : lit.includes(name) ? 'near' : 'far';

  const choose = (name: string | null) => {
    setChosen(name);
    setSkill(null);
  };

  /** Puts every planet, line and name where the clock says. Runs outside React, every frame. */
  const draw = useCallback(() => {
    const root = svg.current;
    if (!root) return;
    const unit = (SIDE * 2) / (root.clientWidth || SIDE * 2);
    const grow = Math.min(1.7, Math.max(1, unit * 0.75));
    root.style.setProperty('--unit', unit.toFixed(3));
    const at = new Map(planets.map((p) => [p.name, positionOf(p, clock.current)]));
    for (const line of root.querySelectorAll<SVGPathElement>('[data-from]')) {
      const a = at.get(line.dataset.from ?? '');
      const b = at.get(line.dataset.to ?? '');
      // Bent towards the sun, as if it pulled on them.
      if (a && b)
        line.setAttribute(
          'd',
          `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${((a.x + b.x) * 0.36).toFixed(1)} ${((a.y + b.y) * 0.36).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
        );
    }
    // Names never cover each other: the ones that matter most are placed first.
    const taken: [number, number, number, number][] = [[-52, 52, -52, 52]];
    const rank = { chosen: 0, near: 1, far: 9 };
    const bodies = [...root.querySelectorAll<SVGGElement>('[data-planet]')]
      .map((el) => {
        const name = el.dataset.planet ?? '';
        const mark = el.dataset.state as keyof typeof rank | undefined;
        const order = byName.get(name)?.orbit ?? 0;
        return {
          el,
          name,
          order: hovered.current === name ? -1 : (mark ? rank[mark] : 2) + order / 10,
        };
      })
      .sort((a, b) => a.order - b.order);
    for (const { el, name, order } of bodies) {
      const p = byName.get(name);
      const place = at.get(name);
      if (!p || !place) continue;
      el.setAttribute('transform', `translate(${place.x.toFixed(1)} ${place.y.toFixed(1)})`);
      el.firstElementChild?.setAttribute('transform', `scale(${grow.toFixed(2)})`);
      const text = root.querySelector<SVGTextElement>(`[data-name="${name}"]`);
      if (!text) continue;
      const half = (nameOf(name).length * 7.2 * unit) / 2 + 4;
      const shift = Math.max(0, -SIDE + half - place.x) - Math.max(0, place.x + half - SIDE);
      // The chosen planet has moons, so its name sits below them.
      const top = place.y + (p.r + (el.dataset.state === 'chosen' ? 24 : 0)) * grow + 3 * unit;
      const box: [number, number, number, number] = [
        place.x + shift - half,
        place.x + shift + half,
        top,
        top + 16 * unit,
      ];
      const free =
        order < 1 ||
        (order < 9 &&
          taken.every(
            ([l, r, up, down]) => box[1] < l || box[0] > r || box[3] < up || box[2] > down,
          ));
      text.setAttribute('x', (place.x + shift).toFixed(1));
      text.setAttribute('y', (top + 12 * unit).toFixed(1));
      text.style.opacity = free ? '1' : '0';
      if (free) taken.push(box);
    }
  }, []);

  useLayoutEffect(draw, [draw, chosen, skill]);

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const resize = new ResizeObserver(draw);
    resize.observe(root);
    if (reduced || stopped) {
      return () => {
        resize.disconnect();
      };
    }
    let seen = false;
    const watch = new IntersectionObserver(([entry]) => {
      seen = Boolean(entry?.isIntersecting);
    });
    watch.observe(root);
    const tick = (_: number, delta: number) => {
      // Holds still under the pointer, so a planet can be caught.
      if (!seen || hovered.current) return;
      clock.current += Math.min(delta, 100) / 1000;
      draw();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      watch.disconnect();
      resize.disconnect();
    };
  }, [draw, reduced, stopped]);

  /** The planets are small, so the closest one within reach answers. */
  const under = (e: PointerEvent<SVGSVGElement>) => {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const reach = 26 / matrix.a + 12;
    const [closest] = planets
      .map((p) => {
        const place = positionOf(p, clock.current);
        return { name: p.name, far: Math.hypot(place.x - x, place.y - y) };
      })
      .sort((a, b) => a.far - b.far);
    return closest && closest.far < reach ? closest.name : null;
  };
  const point = (name: string | null) => {
    if (hovered.current === name) return;
    hovered.current = name;
    draw();
  };

  return (
    <Stage
      about={copy.solar}
      side={
        <>
          <label className="lab__field">
            <span>{t(copy.solar.pick)}</span>
            <select
              value={chosen ?? ''}
              onChange={(e) => {
                choose(e.target.value || null);
              }}
            >
              <option value="">{t(copy.solar.all)}</option>
              {planets.map(({ name }) => (
                <option key={name} value={name}>
                  {nameOf(name)}
                </option>
              ))}
            </select>
          </label>
          <div className="lab__answer" aria-live="polite">
            {planet ? (
              <>
                <p>
                  <strong>{nameOf(planet.name)}</strong> {t(planet.piece.line)}
                </p>
                <ul className="sun__skills" aria-label={t(copy.solar.made)}>
                  {planet.skills.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        style={scene(name)}
                        aria-pressed={skill === name}
                        onClick={() => {
                          setSkill(skill === name ? null : name);
                        }}
                      >
                        {name}
                      </button>
                    </li>
                  ))}
                </ul>
                {skill ? (
                  <p>
                    {lit.length > 1 ? t(copy.solar.also) : t(copy.solar.only)}{' '}
                    {lit
                      .filter((name) => name !== planet.name)
                      .map(nameOf)
                      .join(', ')}
                  </p>
                ) : (
                  family.length > 0 && (
                    <div className="sun__kin">
                      <p>{t(copy.solar.kin)}</p>
                      <ul>
                        {family.map(({ name, shared }) => (
                          <li key={name}>
                            <button
                              type="button"
                              onClick={() => {
                                choose(name);
                              }}
                            >
                              {nameOf(name)}
                            </button>{' '}
                            {shared.slice(0, 3).join(', ')}
                            {shared.length > 3 && ` +${shared.length - 3}`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                )}
                {planet.piece.caseId ? (
                  <Link className="sun__open" to={`${routes.projects}/${planet.piece.caseId}`}>
                    {t(work.open)} →
                  </Link>
                ) : (
                  planet.piece.repo && (
                    <a
                      className="sun__open"
                      href={planet.piece.repo}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t(ensemble.code)} ↗
                    </a>
                  )
                )}
              </>
            ) : (
              <p>{t(copy.solar.rest)}</p>
            )}
          </div>
        </>
      }
    >
      <svg
        ref={svg}
        className="sun"
        viewBox={`${-SIDE} -440 ${SIDE * 2} 880`}
        aria-hidden="true"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') point(under(e));
        }}
        onPointerLeave={() => {
          point(null);
        }}
        onClick={(e) => {
          choose(under(e as unknown as PointerEvent<SVGSVGElement>));
        }}
      >
        <defs>
          <radialGradient id="sun-glow">
            <stop offset="0.25" stopColor="#FFC045" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FF4B1F" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sun-body" cx="0.38" cy="0.34" r="0.75">
            <stop stopColor="#FFF1CE" />
            <stop offset="0.45" stopColor="#FFC045" />
            <stop offset="1" stopColor="#FF7A1F" />
          </radialGradient>
          <radialGradient id="planet-light" cx="0.32" cy="0.28" r="0.85">
            <stop stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#0a0a0c" stopOpacity="0.6" />
          </radialGradient>
        </defs>
        <g className="sun__stars">
          {stars.map(({ x, y, r }, i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
        <g className="sun__orbits">
          {ORBITS.map(({ radius }) => (
            <ellipse key={radius} rx={radius} ry={radius * TILT} />
          ))}
        </g>
        <g className="sun__web" data-quiet={chosen ? '' : undefined}>
          {web.map(([a, b]) => (
            <path key={`${a}/${b}`} data-from={a} data-to={b} />
          ))}
        </g>
        <g className="sun__rays" style={{ stroke: planet?.color }}>
          {rays.map(([a, b]) => (
            <path key={`${a}/${b}`} data-from={a} data-to={b} />
          ))}
        </g>
        <circle r="120" fill="url(#sun-glow)" />
        <circle r="46" fill="url(#sun-body)" />
        <text className="sun__me" textAnchor="middle" dy="0.35em">
          Duda
        </text>
        {planets.map((p) => (
          <g key={p.name} data-planet={p.name} data-state={state(p.name)} transform={spot(p)}>
            <g>
              <circle className="sun__halo" r={p.r + 6} stroke={p.color} />
              <circle r={p.r} fill={p.color} />
              <circle r={p.r} fill="url(#planet-light)" />
              {p.piece.caseId && (
                <ellipse
                  className="sun__ring"
                  rx={p.r * 1.75}
                  ry={p.r * 0.5}
                  transform="rotate(-18)"
                />
              )}
              {p.name === chosen &&
                p.skills.map((name, i) => {
                  const a = (i / p.skills.length) * Math.PI * 2;
                  const far = p.r + 18;
                  return (
                    <circle
                      key={name}
                      className="sun__moon"
                      cx={Math.cos(a) * far}
                      cy={Math.sin(a) * far}
                      r={name === skill ? 6 : 3.5}
                      style={scene(name)}
                    />
                  );
                })}
            </g>
          </g>
        ))}
        {planets.map((p) => {
          const { x, y } = positionOf(p, 0);
          return (
            <text
              key={p.name}
              data-name={p.name}
              textAnchor="middle"
              x={x.toFixed(1)}
              y={(y + p.r + 18).toFixed(1)}
            >
              {nameOf(p.name)}
            </text>
          );
        })}
      </svg>
      {!reduced && (
        <button
          type="button"
          className="lab__button lab__button--quiet sun__stop"
          onClick={() => {
            setStopped(!stopped);
          }}
        >
          {t(stopped ? copy.solar.go : copy.solar.stop)}
        </button>
      )}
    </Stage>
  );
}
