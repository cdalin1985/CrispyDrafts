import { useMemo } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { actionDef } from '../actions';
import { buildSegments } from '../lib/segments';
import type { Mark } from '../types';

interface Props {
  text: string;
  marks: Mark[];
  containerRef: RefObject<HTMLDivElement | null>;
}

/**
 * The draft, rendered as one `pre-wrap` block so its textContent stays
 * identical to the source string — that identity is what makes offset
 * mapping in lib/offsets.ts exact.
 */
export function Reader({ text, marks, containerRef }: Props) {
  const segments = useMemo(() => buildSegments(text, marks), [text, marks]);

  return (
    <div className="reader" ref={containerRef}>
      {segments.map((segment) => {
        const body = text.slice(segment.start, segment.end);
        if (!segment.mark) return <span key={segment.start}>{body}</span>;

        const def = actionDef(segment.mark.action);
        const note = segment.mark.note?.trim();
        return (
          <mark
            key={segment.start}
            className={`mk mk--${segment.mark.action}`}
            style={{ ['--mk' as string]: def.rgb } as CSSProperties}
            title={note ? `${def.label}: ${note}` : def.label}
          >
            {body}
          </mark>
        );
      })}
    </div>
  );
}
