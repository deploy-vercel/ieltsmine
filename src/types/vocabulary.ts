export interface VocabularyEntry {
  id: number;
  word: string;
  synonyms: string[];
  antonyms: string[];
  meaning: string;
  createdAt: string;
}

/** One example sentence with its Bangla translation. */
export interface VocabularySentence {
  english: string;
  bangla: string;
}

export interface VocabularySentencesResult {
  sentences: VocabularySentence[];
  /** true when the AI wrote them just now; false when they were already saved in the database. */
  created: boolean;
}

export interface VocabularyPage {
  items: VocabularyEntry[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface LetterCount {
  letter: string;
  count: number;
}
