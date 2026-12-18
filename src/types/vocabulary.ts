export interface VocabularyEntry {
  id: number;
  word: string;
  synonyms: string[];
  antonyms: string[];
  meaning: string;
  createdAt: string;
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
