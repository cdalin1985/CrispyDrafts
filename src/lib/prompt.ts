import { PROMPT_ORDER, actionDef } from '../actions';
import type { Mark } from '../types';

/** Quoted excerpts go on one line — the draft itself is included in full below. */
function excerpt(draft: string, mark: Mark): string {
  return draft.slice(mark.start, mark.end).replace(/\s+/g, ' ').trim();
}

/**
 * Turn the marks into an edit brief. Segments are grouped by instruction so a
 * colour that was used twenty times costs one heading, not twenty.
 */
export function buildPrompt(draft: string, marks: Mark[]): string {
  const out: string[] = [
    'I marked up the draft below. Each quoted passage is copied verbatim from it.',
    'Apply every instruction in place.',
    '',
  ];

  for (const id of PROMPT_ORDER) {
    const group = marks.filter((m) => m.action === id).sort((a, b) => a.start - b.start);
    if (group.length === 0) continue;

    out.push(`## ${actionDef(id).heading}`);
    for (const mark of group) {
      const original = excerpt(draft, mark);
      const note = (mark.note ?? '').trim();
      if (id === 'custom-exact') {
        out.push(`- Replace "${original}" with exactly: "${note}"`);
      } else if (id === 'custom-gist') {
        out.push(`- Original: "${original}" / Gist: ${note}`);
      } else {
        out.push(`- "${original}"`);
      }
    }
    if (id === 'custom-gist') {
      out.push('  Rewrite these yourself from the gist — match the voice and flow around them.');
    }
    out.push('');
  }

  out.push('## DRAFT', draft, '', 'Return the complete revised draft.');
  return out.join('\n');
}

/** Deep link that drops the brief straight into a fresh Claude conversation. */
export function claudeLink(prompt: string): string {
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
}
