import { useEffect, useRef } from 'react';
import { ACTIONS } from '../actions';
import type { CSSProperties } from 'react';

const SAMPLE = `We are excited to announce that our team has been working incredibly hard over the past several months to bring you something we think you're really going to love.

The new dashboard is here. It has a lot of features. You can see your data in one place, which is something a lot of you have been asking for, and we listened. There are charts. The charts are customisable and you can drag them around however you like.

Honestly it took forever to build. But we got there in the end, and we hope you like it as much as we do.

Let us know what you think!`;

interface Props {
  value: string;
  onChange: (value: string) => void;
  onStart: () => void;
}

export function Landing({ value, onChange, onStart }: Props) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const ready = value.trim().length > 0;

  return (
    <main className="landing">
      <div className="landing__inner">
        <header className="masthead">
          <p className="masthead__eyebrow">mark up · hand off · rewrite</p>
          <h1 className="masthead__title">CrispyDrafts</h1>
          <p className="masthead__sub">
            Paste a draft, highlight what needs work, and send Claude a brief that says exactly what
            you meant — not <em>“make this better”</em>.
          </p>
        </header>

        <div className="composer">
          <textarea
            ref={inputRef}
            className="composer__input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Paste or type your draft here…"
            spellCheck
          />
          <div className="composer__foot">
            <span className="composer__count">
              {words === 0 ? (
                <button type="button" className="linky" onClick={() => onChange(SAMPLE)}>
                  use a sample draft
                </button>
              ) : (
                `${words} word${words === 1 ? '' : 's'}`
              )}
            </span>
            <button type="button" className="btn btn--primary" onClick={onStart} disabled={!ready}>
              Start marking →
            </button>
          </div>
        </div>

        <section className="legend" aria-label="Available marks">
          {ACTIONS.map((action) => (
            <span
              key={action.id}
              className="legend__item"
              style={{ ['--mk' as string]: action.rgb } as CSSProperties}
            >
              <i className="legend__swatch" aria-hidden="true" />
              {action.label}
            </span>
          ))}
          <span className="legend__item legend__item--custom">
            <i className="legend__swatch legend__swatch--custom" aria-hidden="true" />
            Custom edit — type or dictate your own
          </span>
        </section>

        <p className="fineprint">
          Everything stays in this browser tab. Nothing is saved, uploaded, or sent anywhere until
          you press <strong>Send to Claude</strong>.
        </p>
      </div>
    </main>
  );
}
