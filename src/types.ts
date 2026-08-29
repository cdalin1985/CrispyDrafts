export type ActionId =
  | 'keep'
  | 'reword'
  | 'angle'
  | 'cut'
  | 'detail'
  | 'move'
  | 'shorten'
  | 'tone'
  | 'flag'
  | 'custom-exact'
  | 'custom-gist';

/**
 * A single highlight. `start`/`end` are character offsets into the original
 * draft string, so marks stay valid no matter how the text is re-rendered.
 */
export interface Mark {
  id: string;
  start: number;
  end: number;
  action: ActionId;
  /** Replacement text (custom-exact) or the user's direction (custom-gist). */
  note?: string;
}

/** A contiguous run of the draft that renders under a single mark, or none. */
export interface Segment {
  start: number;
  end: number;
  mark: Mark | null;
}

/** The range the popup is currently acting on. */
export interface PendingSelection {
  start: number;
  end: number;
  text: string;
  /** Viewport x of the end of the selection. */
  x: number;
  /** Viewport y of the bottom of the selection's last line. */
  y: number;
  /** Viewport y of the top of that line, so the popup can flip above it. */
  anchorTop: number;
}
