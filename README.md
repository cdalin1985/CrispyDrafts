# CrispyDrafts

Mark up a draft the way you'd mark up paper, then hand Claude a brief that says
exactly what you meant — instead of "make this better".

Paste a draft, select any word or phrase, and pick what's wrong with it. When
you're done, **Send to Claude** opens a new conversation pre-loaded with your
marks grouped by instruction, followed by the full draft.

## Stack

React 19 · TypeScript · Vite · no runtime dependencies beyond React.
Fonts are self-hosted, so the app has no third-party requests at all.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build into dist/
npm run preview  # serve the built output
```

## The marks

Nine one-tap instructions, plus two custom ones:

| Mark | Means |
|---|---|
| 🟢 Keep as is | don't touch this |
| 🟡 Reword this | same point, better words |
| 🟠 Wrong angle — rethink | the point itself is off |
| 🔴 Cut it | delete |
| 🔵 Add more detail | thin, needs more |
| 🟣 Move elsewhere | right idea, wrong place |
| 🩵 Good but shorten | keep the substance, fewer words |
| 🩷 Tone is off | wrong register |
| ⚫ Flag for review | not sure, look at it |
| ✎ Apply exactly as typed | use my replacement verbatim — **dashed yellow outline** |
| ✎ Claude rewrites from gist | my direction, Claude's words — **dashed purple outline** |

The custom editor takes typed text or dictation (Web Speech API, where the
browser supports it — the mic button hides itself where it doesn't).

## How it works

The draft is kept as one immutable string. Marks are `{ start, end, action }`
character offsets into it, held in the order they were made — nothing rewrites
the text.

Two things fall out of that:

- **Offsets stay exact.** The reader renders the draft inside a single
  `white-space: pre-wrap` element, so its `textContent` is byte-for-byte the
  original. Any DOM selection converts to a character offset by measuring a
  `Range` from the top of the container — no fragile node walking.
- **Undo is free.** When marks overlap, the last one covering a character wins,
  so re-marking a passage paints over it. Undo just pops the last mark and the
  previous picture returns on its own.

`src/lib/prompt.ts` groups the marks by instruction before writing them out, so
a colour used twenty times costs one heading rather than twenty.

## Deploying

Vercel, building from `main`. Config lives in `vercel.json` (Vite preset, SPA
rewrite). No environment variables and no backend — everything happens in the
browser tab, and nothing leaves it until you press Send.

## Not in v1

Saved sessions, accounts, share links, history, auth.
