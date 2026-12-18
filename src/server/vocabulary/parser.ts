export interface ParsedVocabularyEntry {
  word: string;
  synonyms: string[];
  antonyms: string[];
  meaning: string;
}

export interface ParseIssue {
  line: number;
  reason: string;
  content: string;
}

export interface ParseResult {
  entries: ParsedVocabularyEntry[];
  /** Lines that could not be used (malformed). */
  invalid: ParseIssue[];
  /** Words that appeared more than once; the first occurrence wins. */
  duplicates: ParseIssue[];
}

function splitList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[,;،]/)) {
    const item = part.trim().replace(/\s+/g, " ");
    const key = item.toLowerCase();
    if (item && !seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

/**
 * Parses `Word | Synonym | Antonym | Meaning` text.
 * - Ignores the header row, blank lines and `#` comments.
 * - Synonyms/antonyms are comma-separated lists.
 * - Duplicate words (case-insensitive) inside the file are reported and skipped.
 */
export function parseVocabularyText(text: string): ParseResult {
  const result: ParseResult = { entries: [], invalid: [], duplicates: [] };
  const seen = new Set<string>();
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    const lineNumber = index + 1;
    if (!line || line.startsWith("#")) return;

    const columns = line.split("|").map((c) => c.trim());
    if (/^word$/i.test(columns[0]) && /^synonyms?$/i.test(columns[1] ?? "")) return; // header

    if (columns.length < 4) {
      result.invalid.push({ line: lineNumber, reason: "Expected 4 columns separated by '|'", content: line });
      return;
    }

    const word = columns[0].replace(/\s+/g, " ");
    // If the meaning itself contains '|', keep the remainder as part of the meaning.
    const meaning = columns.slice(3).join(" | ").trim();
    if (!word || !meaning) {
      result.invalid.push({ line: lineNumber, reason: "Word and meaning are required", content: line });
      return;
    }

    const key = word.toLowerCase();
    if (seen.has(key)) {
      result.duplicates.push({ line: lineNumber, reason: `Duplicate of "${word}" earlier in the file`, content: line });
      return;
    }
    seen.add(key);

    result.entries.push({ word, synonyms: splitList(columns[1]), antonyms: splitList(columns[2]), meaning });
  });

  return result;
}
