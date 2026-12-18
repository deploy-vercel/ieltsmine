export type StudioLevel = "beginner" | "medium" | "advanced";

/** The same Bangla meaning written at three English levels. */
export interface TranslationVersions {
  beginner: string;
  medium: string;
  advanced: string;
}

export interface GeneratedTranslation extends TranslationVersions {
  bangla: string;
}

export interface SavedTranslation extends GeneratedTranslation {
  id: number;
  createdAt: string;
}
