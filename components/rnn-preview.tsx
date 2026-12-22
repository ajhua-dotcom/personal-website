'use client';

import { useRef, useState } from 'react';
import { rnnPrompt, rnnTokens } from '@/lib/rnn-sample';
import { DemoFrame, useVisibleInterval } from './demo-frame';
import s from './rnn-preview.module.css';

// A small stand-in for the RNN visualizer it links to: one real generation from the
// model (lib/rnn-sample.ts) replayed a token at a time. As each token appears, the
// earlier text is shaded by how much attention it got, and the panel beside it shows
// the likeliest next tokens with the one that was sampled. Purely decorative; the
// link's label says where it goes.

const TICK_MS = 650; // one token per tick
const HOLD_TICKS = 6; // pause on the finished text before starting over
const FIRST = 15; // first frame: mid-story, where sampling passed over the top choice
const TEMPERATURE = 0.3;
const PROMPT_LENGTH = rnnPrompt.length;

const LEGEND = [
  { label: 'prompt', swatch: s.swatchPrompt },
  { label: 'generated', swatch: s.swatchGenerated },
  { label: 'attention', swatch: s.swatchAttention },
];

const percent = (p: number) => (p < 0.01 ? '<1%' : `${Math.round(p * 100)}%`);

// The tokenizer marks a leading space with ▁; show it as a faint dot, the way the
// editor shows whitespace (the mono face has no ▁, and its fallback reads as "_").
const SPACE = '▁';
const plain = (piece: string) => piece.replaceAll(SPACE, '·');
function Piece({ text }: { text: string }) {
  return text.startsWith(SPACE) ? (
    <>
      <span className={s.space}>·</span>
      {text.slice(1)}
    </>
  ) : (
    text
  );
}

// Keep a token's leading space out of its highlight.
function split(text: string): [string, string] {
  const word = text.trimStart();
  return [text.slice(0, text.length - word.length), word];
}

type Frame = { index: number; hold: number };

function advance({ index, hold }: Frame): Frame {
  if (index < rnnTokens.length - 1) return { index: index + 1, hold: 0 };
  if (hold < HOLD_TICKS) return { index, hold: hold + 1 };
  return { index: 0, hold: 0 };
}

export function RnnPreview({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [frame, setFrame] = useState<Frame>({ index: FIRST, hold: 0 });
  useVisibleInterval(ref, () => setFrame(advance), TICK_MS);

  const { index } = frame;
  const token = rnnTokens[index];
  const [picked, chance] = token.options[token.picked];
  const [top, topChance] = token.options[0];

  // Shade each earlier position by its attention weight, relative to the strongest.
  const strongest = Math.max(...token.attention.map(([, w]) => w)) || 1;
  const weight = new Map(token.attention.map(([position, w]) => [position, w / strongest]));
  const shade = (position: number) => {
    const w = weight.get(position);
    return w ? { backgroundColor: `rgb(171 168 255 / ${(0.5 * w).toFixed(3)})` } : undefined;
  };

  const status =
    token.picked === 0
      ? `token ${index + 1} / ${rnnTokens.length} → “${plain(picked)}” · ${percent(chance)}`
      : `token ${index + 1} / ${rnnTokens.length} → sampled “${plain(picked)}” (${percent(chance)}) over “${plain(top)}” (${percent(topChance)})`;

  return (
    <DemoFrame
      ref={ref}
      href={href}
      label={label}
      legend={LEGEND}
      aside={`temperature ${TEMPERATURE}`}
      status={status}
    >
      <div className={s.view}>
        {/* Every token is laid out from the start, so the box never changes height;
            tokens not generated yet are just invisible. */}
        <p className={s.text}>
          {rnnPrompt.map((piece, i) => {
            const [lead, word] = split(i === 0 ? piece.trimStart() : piece);
            return (
              <span key={`p${i}`}>
                {lead}
                <span className={s.prompt} style={shade(i)}>
                  {word}
                </span>
              </span>
            );
          })}
          {rnnTokens.map((t, i) => {
            const [lead, word] = split(t.text);
            const state = i < index ? s.generated : i === index ? s.current : s.future;
            return (
              <span key={`t${i}`} className={i > index ? s.future : undefined}>
                {lead}
                <span className={state} style={i < index ? shade(PROMPT_LENGTH + i) : undefined}>
                  {word}
                </span>
              </span>
            );
          })}
        </p>

        <div className={s.probs}>
          <p className={s.probsHead}>next token</p>
          <ol className={s.options} role="list">
            {token.options.map(([piece, p], i) => (
              <li key={i} className={i === token.picked ? s.picked : undefined}>
                <span className={s.piece}>
                  <Piece text={piece} />
                </span>
                <span className={s.bar}>
                  <i style={{ width: `${Math.max(p * 100, 1.5)}%` }} />
                </span>
                <span className={s.value}>{percent(p)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </DemoFrame>
  );
}
