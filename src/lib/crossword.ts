export type Direction = 'across' | 'down';

export interface Entry {
  number: number;
  direction: Direction;
  clue: string;
  /** Indexes into the grid, in reading order. */
  cells: number[];
}

/**
 * Numbers a grid and matches up its clues. `pattern` is the grid read row by
 * row with "#" for black squares; `clues` are in .puz order (by number, across
 * before down). Returns all the across entries, then all the downs, which is the
 * order solvers step through them.
 */
export function buildEntries(pattern: string, width: number, clues: string[]): Entry[] {
  const isOpen = (i: number) => i >= 0 && i < pattern.length && pattern[i] !== '#';
  const entries: Entry[] = [];
  let number = 0;

  for (let i = 0; i < pattern.length; i++) {
    if (!isOpen(i)) continue;
    const left = i % width > 0 && isOpen(i - 1);
    const right = i % width < width - 1 && isOpen(i + 1);
    const startsAcross = !left && right;
    const startsDown = !isOpen(i - width) && isOpen(i + width);
    if (startsAcross || startsDown) number++;

    if (startsAcross) {
      const cells = [i];
      while ((cells.at(-1)! + 1) % width !== 0 && isOpen(cells.at(-1)! + 1)) cells.push(cells.at(-1)! + 1);
      entries.push({ number, direction: 'across', clue: clues[entries.length], cells });
    }
    if (startsDown) {
      const cells = [i];
      while (isOpen(cells.at(-1)! + width)) cells.push(cells.at(-1)! + width);
      entries.push({ number, direction: 'down', clue: clues[entries.length], cells });
    }
  }
  return [...entries.filter((e) => e.direction === 'across'), ...entries.filter((e) => e.direction === 'down')];
}
