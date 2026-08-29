/**
 * Selection <-> character-offset mapping.
 *
 * The reader renders the draft inside a single `white-space: pre-wrap`
 * container, so `root.textContent` is byte-for-byte the original draft —
 * newlines included. That lets us convert any DOM selection boundary into a
 * plain character offset by measuring a Range from the top of the container,
 * which is exact regardless of how the text has been split into mark spans.
 */

function charOffset(root: HTMLElement, node: Node, offsetInNode: number): number | null {
  if (!root.contains(node)) return null;
  const range = document.createRange();
  range.setStart(root, 0);
  try {
    range.setEnd(node, offsetInNode);
  } catch {
    return null;
  }
  return range.toString().length;
}

/** Pull whitespace off both ends so a sloppy double-click doesn't mark a trailing space. */
function tighten(text: string, start: number, end: number): { start: number; end: number } | null {
  let s = start;
  let e = end;
  while (s < e && /\s/.test(text[s]!)) s += 1;
  while (e > s && /\s/.test(text[e - 1]!)) e -= 1;
  return e > s ? { start: s, end: e } : null;
}

export interface SelectionInfo {
  start: number;
  end: number;
  /** Viewport x of the end of the selection, where the popup should sit. */
  x: number;
  /** Viewport y of the bottom of the selection's last line. */
  y: number;
  /** Viewport y of the top of that line, so the popup can flip above it. */
  anchorTop: number;
}

/**
 * Read the live selection as offsets into `text`, plus the point to anchor the
 * popup to. Returns null when there is nothing usable selected inside `root`.
 */
export function readSelection(root: HTMLElement, text: string): SelectionInfo | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;

  const range = sel.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;

  const rawStart = charOffset(root, range.startContainer, range.startOffset);
  const rawEnd = charOffset(root, range.endContainer, range.endOffset);
  if (rawStart === null || rawEnd === null) return null;

  const bounds = tighten(text, Math.min(rawStart, rawEnd), Math.max(rawStart, rawEnd));
  if (!bounds) return null;

  // Anchor to the end of the last line of the selection, so the popup opens
  // below where the user finished dragging rather than at a fixed spot.
  const rects = range.getClientRects();
  const last = rects.length > 0 ? rects[rects.length - 1]! : range.getBoundingClientRect();

  return {
    start: bounds.start,
    end: bounds.end,
    x: last.right,
    y: last.bottom,
    anchorTop: last.top,
  };
}

export function clearSelection(): void {
  window.getSelection()?.removeAllRanges();
}
