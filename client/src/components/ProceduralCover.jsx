import React from 'react';
import { Music2 } from 'lucide-react';

const GRADIENTS = [
  'from-emerald-700 via-teal-800 to-zinc-900',
  'from-slate-700 via-indigo-900 to-zinc-950',
  'from-teal-700 via-cyan-900 to-zinc-950',
  'from-rose-800 via-stone-900 to-zinc-950',
  'from-emerald-800 via-neutral-900 to-black',
  'from-violet-800 via-slate-900 to-zinc-950',
];

function hashString(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export default function ProceduralCover({
  src,
  title = 'Music',
  subtitle = '',
  className = 'w-full h-full',
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={title}
        className={`object-cover ${className}`}
      />
    );
  }

  const hash = hashString(title + subtitle);
  const grad = GRADIENTS[hash % GRADIENTS.length];

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${grad} ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.16),transparent_60%)]" />
      <Music2 className="relative z-10 h-2/5 w-2/5 text-white/75" strokeWidth={1.6} />
    </div>
  );
}
