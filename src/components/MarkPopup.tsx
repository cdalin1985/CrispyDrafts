import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ACTIONS } from '../actions';
import { useSpeech } from '../hooks/useSpeech';
import type { ActionId, PendingSelection } from '../types';

const GAP = 10;
const EDGE = 10;

interface Props {
  selection: PendingSelection;
  onPick: (action: ActionId, note?: string) => void;
  onDismiss: () => void;
}

export function MarkPopup({ selection, onPick, onDismiss }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState('');
  const [placed, setPlaced] = useState(false);

  const speech = useSpeech((phrase) => {
    setNote((prev) => (prev ? `${prev} ${phrase}` : phrase));
    noteRef.current?.focus();
  });

  // Anchor to the end of the selection, then keep the whole card on screen.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const box = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    const left = Math.min(Math.max(selection.x - 16, EDGE), Math.max(EDGE, vw - box.width - EDGE));

    const below = selection.y + GAP;
    const fitsBelow = below + box.height <= vh - EDGE;
    const above = selection.anchorTop - GAP - box.height;
    const top = fitsBelow ? below : Math.max(EDGE, above);

    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
    setPlaced(true);
  }, [selection, expanded]);

  // Dismiss on outside press or Escape. Capture phase so we win the race with
  // anything inside the reader that also wants the press.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      onDismiss();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDismiss();
      }
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onDismiss]);

  useEffect(() => {
    if (expanded) noteRef.current?.focus();
  }, [expanded]);

  const trimmedNote = note.trim();

  return (
    <div
      ref={rootRef}
      data-popup=""
      className="popup"
      style={{ visibility: placed ? 'visible' : 'hidden' } as CSSProperties}
      role="dialog"
      aria-label="Mark this passage"
    >
      <p className="popup__quote" title={selection.text}>
        {selection.text}
      </p>

      {!expanded && (
        <>
          <div className="popup__grid">
            {ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                className="popup__option"
                style={{ ['--mk' as string]: action.rgb } as CSSProperties}
                onClick={() => onPick(action.id)}
              >
                <span className="popup__dot" aria-hidden="true" />
                <span>{action.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="popup__custom" onClick={() => setExpanded(true)}>
            <span className="popup__dot" aria-hidden="true" />
            <span>Custom edit</span>
            <span className="popup__chev" aria-hidden="true">
              +
            </span>
          </button>
        </>
      )}

      {expanded && (
        <div className="popup__editor">
          <div className="popup__field">
            <textarea
              ref={noteRef}
              className="popup__input"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Type the replacement, or just the gist of what you want…"
              rows={3}
            />
            {speech.supported && (
              <button
                type="button"
                className={`popup__mic${speech.listening ? ' is-live' : ''}`}
                onClick={speech.toggle}
                aria-pressed={speech.listening}
                aria-label={speech.listening ? 'Stop dictating' : 'Dictate'}
                title={speech.listening ? 'Stop dictating' : 'Dictate'}
              >
                <MicIcon />
              </button>
            )}
          </div>

          <button
            type="button"
            className="popup__apply popup__apply--exact"
            disabled={!trimmedNote}
            onClick={() => onPick('custom-exact', trimmedNote)}
          >
            Apply exactly as typed
          </button>
          <button
            type="button"
            className="popup__apply popup__apply--gist"
            disabled={!trimmedNote}
            onClick={() => onPick('custom-gist', trimmedNote)}
          >
            Claude rewrites from gist
          </button>
          <button type="button" className="popup__back" onClick={() => setExpanded(false)}>
            ← Back to colours
          </button>
        </div>
      )}
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" />
      <path
        d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
