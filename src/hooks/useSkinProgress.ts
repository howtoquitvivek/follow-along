import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearAllSkinPhotos,
  compressImageFile,
  deleteSkinPhoto,
  loadSkinPhotoBlob,
  saveSkinPhoto,
} from '../services/skinPhotoStorage';
import {
  removeSkinProgressEntry,
  skinProgressStorageService,
  sortSkinProgressEntries,
  upsertSkinProgressEntry,
} from '../services/skinProgressService';
import type {
  SkinConditionLevel,
  SkinProgressEntry,
} from '../types/skinProgress';

export interface SkinProgressSavePayload {
  id?: string;
  dateKey: string;
  acne: SkinConditionLevel | null;
  darkSpots: SkinConditionLevel | null;
  irritation: SkinConditionLevel | null;
  dryness: SkinConditionLevel | null;
  notes: string;
  photoFile?: File | null;
  removeExistingPhoto?: boolean;
}

export function useSkinProgress() {
  const [entries, setEntries] = useState<SkinProgressEntry[]>(() =>
    sortSkinProgressEntries(skinProgressStorageService.loadEntries())
  );
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const photoUrlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    photoUrlsRef.current = photoUrls;
  }, [photoUrls]);

  // Load object URLs for entries with photos on mount & when entries change
  useEffect(() => {
    let active = true;
    const neededPhotoIds = entries
      .map((e) => e.photoId)
      .filter((id): id is string => Boolean(id));

    for (const photoId of neededPhotoIds) {
      if (photoUrls[photoId]) continue;
      loadSkinPhotoBlob(photoId).then((blob) => {
        if (!active || !blob) return;
        const url = URL.createObjectURL(blob);
        setPhotoUrls((prev) =>
          prev[photoId] ? prev : { ...prev, [photoId]: url }
        );
      });
    }

    return () => {
      active = false;
    };
  }, [entries, photoUrls]);

  // Revoke all object URLs on unmount
  useEffect(() => {
    return () => {
      for (const url of Object.values(photoUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const saveEntry = useCallback(
    async (payload: SkinProgressSavePayload): Promise<void> => {
      const existing = payload.id
        ? entries.find((e) => e.id === payload.id)
        : undefined;
      let nextPhotoId = existing?.photoId ?? null;

      if (payload.removeExistingPhoto && nextPhotoId) {
        await deleteSkinPhoto(nextPhotoId);
        if (photoUrls[nextPhotoId]) {
          URL.revokeObjectURL(photoUrls[nextPhotoId]);
          setPhotoUrls((prev) => {
            const copy = { ...prev };
            delete copy[nextPhotoId!];
            return copy;
          });
        }
        nextPhotoId = null;
      }

      if (payload.photoFile) {
        if (nextPhotoId) {
          await deleteSkinPhoto(nextPhotoId);
        }
        const newPhotoId = `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const compressed = await compressImageFile(payload.photoFile);
        await saveSkinPhoto(newPhotoId, compressed);
        const url = URL.createObjectURL(compressed);
        setPhotoUrls((prev) => ({ ...prev, [newPhotoId]: url }));
        nextPhotoId = newPhotoId;
      }

      setEntries((prev) => {
        const next = upsertSkinProgressEntry(prev, {
          id: payload.id,
          dateKey: payload.dateKey,
          acne: payload.acne,
          darkSpots: payload.darkSpots,
          irritation: payload.irritation,
          dryness: payload.dryness,
          notes: payload.notes,
          photoId: nextPhotoId,
        });
        skinProgressStorageService.saveEntries(next);
        return next;
      });
    },
    [entries, photoUrls]
  );

  const deleteEntry = useCallback(
    async (id: string): Promise<void> => {
      const target = entries.find((e) => e.id === id);
      if (target?.photoId) {
        await deleteSkinPhoto(target.photoId);
        const url = photoUrls[target.photoId];
        if (url) {
          URL.revokeObjectURL(url);
          setPhotoUrls((prev) => {
            const copy = { ...prev };
            delete copy[target.photoId!];
            return copy;
          });
        }
      }
      setEntries((prev) => {
        const next = removeSkinProgressEntry(prev, id);
        skinProgressStorageService.saveEntries(next);
        return next;
      });
    },
    [entries, photoUrls]
  );

  const clearAllSkinProgress = useCallback(async (): Promise<void> => {
    await clearAllSkinPhotos();
    for (const url of Object.values(photoUrls)) {
      URL.revokeObjectURL(url);
    }
    setPhotoUrls({});
    skinProgressStorageService.clearEntries();
    setEntries([]);
  }, [photoUrls]);

  return {
    entries,
    photoUrls,
    saveEntry,
    deleteEntry,
    clearAllSkinProgress,
  };
}
