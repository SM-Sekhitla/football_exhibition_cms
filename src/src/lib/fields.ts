/** Keep old saved pitch names readable without rewriting existing fixtures. */
export function fieldLabel(pitch: string): string {
  const match=pitch.trim().match(/^(?:field|pitch)\s*([12ab])$/i);
  if (!match) return pitch.trim();
  return ['1','a'].includes(match[1].toLowerCase())?'Field A':'Field B';
}
