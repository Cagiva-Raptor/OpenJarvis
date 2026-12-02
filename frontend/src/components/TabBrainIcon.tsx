import { useEffect, useRef } from 'react';
import { useAppStore } from '../lib/store';

const SIZE = 32;
const FRAME_MS = 125;
const COLORS = {
  idle: '#8ECBFF',
  listening: '#A6FF3D',
  answering: '#800000',
} as const;

type BrainState = keyof typeof COLORS;

function buildBrain(count: number): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * i) / (count - 1);
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const fold = 1 + 0.12 * Math.sin(5 * Math.acos(y)) * Math.cos(3 * theta);
    points.push([
      Math.cos(theta) * r * fold * 1.0,
      y * fold * 0.8,
      Math.sin(theta) * r * fold * 0.9,
    ]);
  }
  return points;
}

const BRAIN = buildBrain(90);

function drawFrame(ctx: CanvasRenderingContext2D, color: string, t: number) {
  ctx.clearRect(0, 0, SIZE, SIZE);
  const a = t * 0.8;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  for (const [x, y, z] of BRAIN) {
    const rx = x * cos + z * sin;
    const rz = -x * sin + z * cos;
    const depth = (rz + 1.2) / 2.4;
    ctx.globalAlpha = 0.35 + 0.65 * depth;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(SIZE / 2 + rx * 12, SIZE / 2 + y * 11, 0.9 + depth * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function ensureFaviconLink(): HTMLLinkElement {
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/png';
  return link;
}

export function TabBrainIcon() {
  const voiceState = useAppStore((s) => s.voiceState);
  const isStreaming = useAppStore((s) => s.streamState.isStreaming);
  const stateRef = useRef<BrainState>('idle');
  stateRef.current =
    isStreaming || voiceState === 'transcribing'
      ? 'answering'
      : voiceState === 'recording'
        ? 'listening'
        : 'idle';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    canvasRef.current = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const link = ensureFaviconLink();
    const start = performance.now();
    let timer: number | undefined;

    const tick = () => {
      drawFrame(ctx, COLORS[stateRef.current], (performance.now() - start) / 1000);
      link.href = canvas.toDataURL('image/png');
      timer = window.setTimeout(tick, FRAME_MS);
    };
    tick();

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return null;
}
