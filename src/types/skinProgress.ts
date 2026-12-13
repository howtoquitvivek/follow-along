export type SkinConditionLevel = 'none' | 'mild' | 'moderate' | 'noticeable';

export interface SkinProgressEntry {
  id: string;
  dateKey: string; // Local YYYY-MM-DD
  acne: SkinConditionLevel | null;
  darkSpots: SkinConditionLevel | null;
  irritation: SkinConditionLevel | null;
  dryness: SkinConditionLevel | null;
  notes: string;
  photoId: string | null;
  createdAt: string;
  updatedAt: string;
}
