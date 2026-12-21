'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalIcon } from './icons';
import s from './heap-preview.module.css';

// A small stand-in for the allocator visualizer it links to: a 1 KB heap in address
// order, with a made-up workload of malloc and free running against it. It follows the
// real allocator's rules where they show: best fit, splitting, immediate coalescing,
// 16-byte minimum blocks, headers on every block and footers on free blocks only.
// Purely decorative; the link's label says where it goes.

const HEAP = 1024; // bytes
const TICK_MS = 1100; // one operation per tick
const WARMUP = 18; // operations run before first paint, so the heap starts out busy
const MAX_USED = 0.72; // above this share of the heap, the workload only frees
const AXIS = [0, 256, 512, 768, 1024];

type Block = { id: number; addr: number; size: number; alloc: boolean };
type Heap = {
  blocks: Block[];
  nextId: number;
  seed: number;
  count: number;
  op: string;
  changed: { addr: number; size: number } | null;
};

const hex = (addr: number) => `0x${addr.toString(16).padStart(3, '0')}`;
const pct = (bytes: number) => `${(bytes / HEAP) * 100}%`;

// Seeded, so the server and the browser draw the same first frame.
function random(seed: number): [number, number] {
  const next = (seed + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

// Best fit: the smallest free block that holds the request. Leftover space is split
// off behind the new block and keeps the free block's identity, so it slides right.
function malloc(heap: Heap, request: number, size: number): Heap | null {
  let fit: Block | undefined;
  for (const b of heap.blocks) {
    if (!b.alloc && b.size >= size && (!fit || b.size < fit.size)) fit = b;
  }
  if (!fit) return null;

  const rest = fit.size - size;
  const block: Block = { id: heap.nextId, addr: fit.addr, size, alloc: true };
  const blocks = heap.blocks.flatMap((b) =>
    b === fit ? (rest ? [block, { ...b, addr: b.addr + size, size: rest }] : [block]) : [b],
  );
  return {
    ...heap,
    blocks,
    nextId: heap.nextId + 1,
    op: `malloc(${request}) → ${hex(block.addr)} · ${rest ? `split a ${fit.size} B block` : 'exact fit'}`,
    changed: { addr: block.addr, size },
  };
}

// Freeing merges with free neighbours on either side straight away. The freed block
// keeps its identity and absorbs them, so its fill fades out while it widens.
function free(heap: Heap, target: Block): Heap {
  const i = heap.blocks.indexOf(target);
  const prev = heap.blocks[i - 1];
  const next = heap.blocks[i + 1];
  const withPrev = prev !== undefined && !prev.alloc;
  const withNext = next !== undefined && !next.alloc;
  const addr = withPrev ? prev.addr : target.addr;
  const end = withNext ? next.addr + next.size : target.addr + target.size;
  const merged: Block = { id: target.id, addr, size: end - addr, alloc: false };
  const note =
    withPrev && withNext
      ? ' · coalesced both sides'
      : withPrev
        ? ' · coalesced with previous'
        : withNext
          ? ' · coalesced with next'
          : '';
  return {
    ...heap,
    blocks: [
      ...heap.blocks.slice(0, withPrev ? i - 1 : i),
      merged,
      ...heap.blocks.slice(withNext ? i + 2 : i + 1),
    ],
    op: `free(${hex(target.addr)})${note}`,
    changed: { addr, size: merged.size },
  };
}

function step(heap: Heap): Heap {
  let seed = heap.seed;
  const rand = () => {
    const [value, next] = random(seed);
    seed = next;
    return value;
  };

  const live = heap.blocks.filter((b) => b.alloc);
  const used = live.reduce((sum, b) => sum + b.size, 0);
  let result: Heap | null = null;

  if (live.length < 3 || (used / HEAP < MAX_USED && rand() < 0.58)) {
    // Mostly small requests, a few tiny enough for a 16-byte block, some larger.
    const u = rand();
    const request =
      u < 0.2
        ? 1 + Math.floor(rand() * 8)
        : u < 0.75
          ? 9 + Math.floor(rand() * 72)
          : 81 + Math.floor(rand() * 140);
    // An 8-byte header, rounded up to a multiple of 16.
    const size = Math.max(16, Math.ceil((request + 8) / 16) * 16);
    result = malloc(heap, request, size);
  }
  // Nothing fits, or it's a turn to free.
  result ??= free(heap, live[Math.floor(rand() * live.length)]);

  return { ...result, seed, count: heap.count + 1 };
}

function warm(ops: number): Heap {
  let heap: Heap = {
    blocks: [{ id: 0, addr: 0, size: HEAP, alloc: false }],
    nextId: 1,
    seed: 7,
    count: 0,
    op: '',
    changed: null,
  };
  for (let i = 0; i < ops; i++) heap = step(heap);
  return heap;
}

const INITIAL = warm(WARMUP);

export function HeapPreview({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [heap, setHeap] = useState(INITIAL);

  // Runs only while the preview is on screen and the tab is visible.
  // With reduced motion it stays on its first frame.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;

    let timer = 0;
    let onScreen = false;
    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !timer) {
        timer = window.setInterval(() => setHeap(step), TICK_MS);
      } else if (!run && timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.clearInterval(timer);
    };
  }, []);

  const used = heap.blocks.reduce((sum, b) => sum + (b.alloc ? b.size : 0), 0);

  return (
    <a
      ref={ref}
      className={s.preview}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <div className={s.body} aria-hidden="true" translate="no">
        <div className={s.top}>
          <ul className={s.legend} role="list">
            <li>
              <span className={`${s.swatch} ${s.swatchAlloc}`} />
              allocated
            </li>
            <li>
              <span className={`${s.swatch} ${s.swatchMini}`} />
              16 B block
            </li>
            <li>
              <span className={`${s.swatch} ${s.swatchFree}`} />
              free
            </li>
          </ul>
          <span className={s.used}>{Math.round((used / HEAP) * 100)}% allocated</span>
        </div>

        <div className={s.strip}>
          {heap.blocks.map((b) => (
            <span
              key={b.id}
              className={[s.block, b.alloc ? s.alloc : s.free, b.size === 16 ? s.mini : '']
                .filter(Boolean)
                .join(' ')}
              style={{ left: pct(b.addr), width: pct(b.size) }}
            />
          ))}
          {heap.changed ? (
            // Keyed by operation, so the highlight lands fresh on each one.
            <span
              key={heap.count}
              className={s.changed}
              style={{ left: pct(heap.changed.addr), width: pct(heap.changed.size) }}
            />
          ) : null}
        </div>

        <div className={s.axis}>
          {AXIS.map((addr) => (
            <span key={addr} style={{ left: pct(addr) }}>
              {hex(addr)}
            </span>
          ))}
        </div>
      </div>

      <div className={s.caption} aria-hidden="true">
        <code className={s.op} translate="no">
          {heap.op}
        </code>
        <span className={s.open}>
          Open live demo
          <ExternalIcon />
        </span>
      </div>
    </a>
  );
}
