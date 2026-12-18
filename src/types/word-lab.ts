export interface WordSentence {
  english: string;
  bangla: string;
}

export interface WordLabEntry {
  id: number;
  word: string;
  meaning: string;
  sentences: WordSentence[];
  createdAt: string;
}

export interface AddWordLabResult {
  entry: WordLabEntry;
  /** false when the word was already saved (nothing new was written). */
  created: boolean;
}
