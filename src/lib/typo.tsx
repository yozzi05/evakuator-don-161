import { Fragment, type ReactNode } from 'react';

// Фрагменты, которые нельзя разрывать переносом строки: в шрифте нет неразрывного
// дефиса (U+2011), поэтому такие места оборачиваются в <span class="nw">.
const KEEP = /(Ростов(?:а|е|у|ом)?-на-Дону|\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}|(?:от |до )?\d[\d  ]*(?:[.,]\d+)?[  ]?(?:₽(?:\/км| в час)?|км|мин|т)(?![\p{L}\d])|М-4 «Дон»|М-4|24\/7|\d+[–-]\d+ минут)/gu;

/** Текст с неразрывными названиями, номерами и суммами. */
export function T({ children }: { children: string }): ReactNode {
  const parts = children.split(KEEP);
  return parts.map((p, i) => (i % 2 ? <span key={i} className="nw">{p}</span> : <Fragment key={i}>{p}</Fragment>));
}
