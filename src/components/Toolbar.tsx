import { useEffect, useState } from 'react';

interface Props {
  markCount: number;
  canUndo: boolean;
  onUndo: () => void;
  onClear: () => void;
  onSend: () => void;
  onEditDraft: () => void;
}

export function Toolbar({ markCount, canUndo, onUndo, onClear, onSend, onEditDraft }: Props) {
  // Clearing cannot be undone, so ask for the click twice rather than
  // throwing a modal in the way.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 3000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  useEffect(() => {
    if (markCount === 0) setArmed(false);
  }, [markCount]);

  return (
    <header className="bar">
      <div className="bar__inner">
        <button type="button" className="bar__back" onClick={onEditDraft}>
          ← Draft
        </button>

        <span className="bar__count">
          {markCount === 0 ? 'no marks yet' : `${markCount} mark${markCount === 1 ? '' : 's'}`}
        </span>

        <div className="bar__actions">
          <button type="button" className="btn btn--ghost" onClick={onUndo} disabled={!canUndo}>
            Undo
          </button>
          <button
            type="button"
            className={`btn btn--ghost${armed ? ' is-armed' : ''}`}
            disabled={markCount === 0}
            onClick={() => {
              if (armed) {
                onClear();
                setArmed(false);
              } else {
                setArmed(true);
              }
            }}
          >
            {armed ? 'Tap again' : 'Clear all'}
          </button>
          <button type="button" className="btn btn--send" onClick={onSend} disabled={markCount === 0}>
            Send to Claude
          </button>
        </div>
      </div>
    </header>
  );
}
