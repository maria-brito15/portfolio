// Decides which of Claude's suggestions a person gets to see.
const flat = (text) =>
  text
    .replace(/[\s`*_>#|]+/g, ' ')
    .toLowerCase()
    .trim();

/**
 * Keeps a change only if its evidence is really in the repository material, and of its edits only
 * those that change a sentence that exists.
 */
export function supported(changes, sentences, material) {
  const texts = new Map(sentences.map((text) => [text.id, text]));
  const source = flat(material);
  return changes
    .map(({ edits, ...change }) => ({
      ...change,
      edits: edits
        .filter(({ id, text }) => texts.has(id) && text.trim() && texts.get(id).text !== text)
        .map(({ id, text }) => ({ id, before: texts.get(id).text, after: text })),
    }))
    .filter(
      ({ edits, evidence }) => edits.length && flat(evidence) && source.includes(flat(evidence)),
    );
}
