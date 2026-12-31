/** The element id of a cliché, given its position in `Analysis.cliches`. */
export function clicheId(index: number): string {
  return `cliche-${String(index)}`;
}
