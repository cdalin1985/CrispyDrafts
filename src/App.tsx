import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Landing } from './components/Landing';
import { MarkPopup } from './components/MarkPopup';
import { Reader } from './components/Reader';
import { Toolbar } from './components/Toolbar';
import { clearSelection, readSelection } from './lib/offsets';
import { buildPrompt, claudeLink } from './lib/prompt';
import { visibleMarkCount } from './lib/segments';
import type { ActionId, Mark, PendingSelection } from './types';

let markSeq = 0;
const nextMarkId = () => `mk-${(markSeq += 1)}`;

export default function App() {
  const [marking, setMarking] = useState(false);
  const [input, setInput] = useState('');
  const [draft, setDraft] = useState('');
  const [marks, setMarks] = useState<Mark[]>([]);
  const [pending, setPending] = useState<PendingSelection | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);

  const markCount = useMemo(() => visibleMarkCount(draft, marks), [draft, marks]);

  const start = useCallback(() => {
    // Normalise line endings once, so the string we index into is exactly the
    // string the browser renders.
    const text = input.replace(/\r\n?/g, '\n').trimEnd();
    if (!text.trim()) return;
    if (text !== draft) {
      setDraft(text);
      setMarks([]);
    }
    setPending(null);
    setMarking(true);
  }, [input, draft]);

  const applyMark = useCallback(
    (action: ActionId, note?: string) => {
      setMarks((prev) =>
        pending ? [...prev, { id: nextMarkId(), start: pending.start, end: pending.end, action, note }] : prev,
      );
      setPending(null);
      clearSelection();
    },
    [pending],
  );

  const undo = useCallback(() => setMarks((prev) => prev.slice(0, -1)), []);

  const send = useCallback(() => {
    const prompt = buildPrompt(draft, marks);
    const url = claudeLink(prompt);
    // Open synchronously so the click still counts as a user gesture.
    window.open(url, '_blank', 'noopener,noreferrer');
    navigator.clipboard?.writeText(prompt).catch(() => undefined);
    // Long drafts can outrun what a URL will carry, so say where the full copy is.
    setToast(
      url.length > 8000
        ? 'Opened Claude. This draft is long — if the message looks cut off, paste it instead (it is on your clipboard).'
        : 'Opened Claude — the brief is on your clipboard too.',
    );
  }, [draft, marks]);

  // Watch for a finished selection inside the reader. Losing the selection
  // never closes the popup; that is the outside-press handler's job.
  useEffect(() => {
    if (!marking) return;
    const onPointerUp = () => {
      window.setTimeout(() => {
        const root = readerRef.current;
        if (!root) return;
        const info = readSelection(root, draft);
        if (!info) return;
        setPending({ ...info, text: draft.slice(info.start, info.end) });
      }, 0);
    };
    document.addEventListener('pointerup', onPointerUp);
    return () => document.removeEventListener('pointerup', onPointerUp);
  }, [marking, draft]);

  useEffect(() => {
    if (!marking) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [marking, undo]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!marking) {
    return (
      <>
        <Landing value={input} onChange={setInput} onStart={start} />
        {toast && <output className="toast">{toast}</output>}
      </>
    );
  }

  return (
    <>
      <Toolbar
        markCount={markCount}
        canUndo={marks.length > 0}
        onUndo={undo}
        onClear={() => setMarks([])}
        onSend={send}
        onEditDraft={() => {
          setPending(null);
          setMarking(false);
        }}
      />

      <main className="stage">
        <p className="hint">
          Select any word, phrase or half-sentence — the marks appear where you let go.
        </p>
        <Reader text={draft} marks={marks} containerRef={readerRef} />
      </main>

      {pending && <MarkPopup selection={pending} onPick={applyMark} onDismiss={() => setPending(null)} />}
      {toast && <output className="toast">{toast}</output>}
    </>
  );
}
