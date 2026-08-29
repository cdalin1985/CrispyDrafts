import type { ActionId } from './types';

export interface ActionDef {
  id: ActionId;
  /** The swatch this option was specced as. Kept for traceability; the UI draws
   *  its dot from `rgb` instead, so the colours never depend on emoji support. */
  emoji: string;
  /** Shown in the popup and on hover. */
  label: string;
  /** Section heading used in the prompt sent to Claude. */
  heading: string;
  /** Space-separated RGB channels, so CSS can vary the alpha per theme. */
  rgb: string;
}

/** The nine one-tap marks, in popup order. */
export const ACTIONS: ActionDef[] = [
  { id: 'keep', emoji: '🟢', label: 'Keep as is', heading: 'KEEP AS IS — do not touch', rgb: '34 160 84' },
  { id: 'reword', emoji: '🟡', label: 'Reword this', heading: 'REWORD', rgb: '206 160 24' },
  { id: 'angle', emoji: '🟠', label: 'Wrong angle — rethink', heading: 'WRONG ANGLE — rethink the point being made', rgb: '224 122 32' },
  { id: 'cut', emoji: '🔴', label: 'Cut it', heading: 'CUT', rgb: '212 62 62' },
  { id: 'detail', emoji: '🔵', label: 'Add more detail', heading: 'ADD MORE DETAIL', rgb: '46 118 210' },
  { id: 'move', emoji: '🟣', label: 'Move elsewhere', heading: 'MOVE ELSEWHERE — better placed somewhere else', rgb: '144 82 198' },
  { id: 'shorten', emoji: '🩵', label: 'Good but shorten', heading: 'SHORTEN — keep the substance, fewer words', rgb: '32 164 180' },
  { id: 'tone', emoji: '🩷', label: 'Tone is off', heading: 'TONE IS OFF', rgb: '222 104 150' },
  { id: 'flag', emoji: '⚫', label: 'Flag for review', heading: 'FLAGGED — look at this, I am not sure about it', rgb: '96 96 104' },
];

/** The two custom marks. Not in the popup grid — they come from the inline editor. */
export const CUSTOM_ACTIONS: Record<'custom-exact' | 'custom-gist', ActionDef> = {
  'custom-exact': {
    id: 'custom-exact',
    emoji: '✎',
    label: 'Replace exactly',
    heading: 'REPLACE EXACTLY — use my wording verbatim',
    rgb: '206 160 24',
  },
  'custom-gist': {
    id: 'custom-gist',
    emoji: '✎',
    label: 'Rewrite from gist',
    heading: 'REWRITE FROM GIST — my direction, your words',
    rgb: '144 82 198',
  },
};

const BY_ID: Record<ActionId, ActionDef> = (() => {
  const map = {} as Record<ActionId, ActionDef>;
  for (const a of ACTIONS) map[a.id] = a;
  map['custom-exact'] = CUSTOM_ACTIONS['custom-exact'];
  map['custom-gist'] = CUSTOM_ACTIONS['custom-gist'];
  return map;
})();

export function actionDef(id: ActionId): ActionDef {
  return BY_ID[id];
}

/** Order sections appear in the generated prompt. */
export const PROMPT_ORDER: ActionId[] = [
  'cut',
  'reword',
  'angle',
  'tone',
  'shorten',
  'detail',
  'move',
  'custom-exact',
  'custom-gist',
  'flag',
  'keep',
];
