# Parked: sound

Not built, not shipped. `sound/` holds the guitar score, the button, and the version of
`useHeroIntro` that played the encore in time with it. Before bringing it back, move the string
synthesis in `score.ts` (`string()`) to a worker or pre-render it: it blocks the first click.
