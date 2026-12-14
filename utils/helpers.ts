/** "Item total: $29.99" -> 29.99 */
export function parseMoney(text: string): number {
  const match = text.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) throw new Error(`No money value found in: "${text}"`);
  return parseFloat(match[1]);
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
