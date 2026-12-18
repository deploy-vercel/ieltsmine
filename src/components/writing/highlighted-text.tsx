import type { ReactNode } from "react";
import type { WritingMistake } from "@/types/writing";

interface Range {
  start: number;
  end: number;
  index: number;
}

/** Finds each mistake's "wrong" text inside the original (non-overlapping, in order). */
function locate(original: string, mistakes: WritingMistake[]): Range[] {
  const lower = original.toLowerCase();
  const ranges: Range[] = [];
  mistakes.forEach((mistake, index) => {
    const needle = mistake.wrong.toLowerCase();
    let from = 0;
    while (from <= lower.length) {
      const start = lower.indexOf(needle, from);
      if (start === -1) return;
      const end = start + needle.length;
      if (!ranges.some((r) => start < r.end && end > r.start)) {
        ranges.push({ start, end, index });
        return;
      }
      from = start + 1;
    }
  });
  return ranges.sort((a, b) => a.start - b.start);
}

/** The student's original text with every mistake underlined and numbered like the list below. */
export function MarkedOriginal({ original, mistakes }: { original: string; mistakes: WritingMistake[] }): ReactNode {
  const ranges = locate(original, mistakes);
  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) nodes.push(<span key={`t${cursor}`}>{original.slice(cursor, range.start)}</span>);
    nodes.push(
      <mark key={`m${range.index}`} className="rounded bg-ruby-50 px-0.5 text-ruby-700 underline decoration-ruby-500 decoration-wavy underline-offset-4">
        {original.slice(range.start, range.end)}
        <sup className="ml-0.5 text-[10px] font-bold">{range.index + 1}</sup>
      </mark>,
    );
    cursor = range.end;
  }
  if (cursor < original.length) nodes.push(<span key="tail">{original.slice(cursor)}</span>);
  return <>{nodes}</>;
}
