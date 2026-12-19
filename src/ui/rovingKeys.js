// Arrow, Home and End keys in a row of controls with one tab stop (tabs, the
// checkpoint stepper). Returns the index to move to, or null for other keys.
// Arrows wrap at the ends.
export function rovingIndex(key, index, count) {
  const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: count - 1 }[key];
  if (next === undefined) return null;
  return (next + count) % count;
}
