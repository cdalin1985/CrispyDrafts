import type { Mark, Segment } from '../types';

/**
 * Flatten the mark stack into non-overlapping runs for rendering.
 *
 * Marks are kept in the order they were added and the *last* one covering a
 * character wins. That makes re-marking a passage feel like painting over it,
 * and it makes undo exact: pop the last mark and the previous picture returns
 * on its own, with no bookkeeping.
 */
export function buildSegments(text: string, marks: Mark[]): Segment[] {
  if (text.length === 0) return [];

  const owner = new Array<Mark | null>(text.length).fill(null);
  for (const mark of marks) {
    const start = Math.max(0, mark.start);
    const end = Math.min(text.length, mark.end);
    for (let i = start; i < end; i += 1) owner[i] = mark;
  }

  const segments: Segment[] = [];
  let i = 0;
  while (i < text.length) {
    const current = owner[i]!;
    let j = i + 1;
    while (j < text.length && owner[j] === current) j += 1;
    segments.push({ start: i, end: j, mark: current });
    i = j;
  }
  return segments;
}

/** How many marks are still visible after later marks painted over them. */
export function visibleMarkCount(text: string, marks: Mark[]): number {
  const seen = new Set<string>();
  for (const segment of buildSegments(text, marks)) {
    if (segment.mark) seen.add(segment.mark.id);
  }
  return seen.size;
}
