import { useCallback, useEffect, useRef, useState } from 'react';
import { getDriveAccessToken } from '../services/authService';
import {
  deletePhotoFromDrive,
  fetchPhotoBlobFromDrive,
  uploadPhotoToDrive,
} from '../services/drivePhotoService';
import { isNativeAndroid } from '../services/firebaseClient';
import {
  deleteSkinEntryRemote,
  pushSkinEntry,
} from '../services/firestoreSyncService';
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

export function useSkinProgress(uid: string | null = null) {
  const [entries, setEntries] = useState<SkinProgressEntry[]>(() =>
    sortSkinProgressEntries(skinProgressStorageService.loadEntries())
  );
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const photoUrlsRef = useRef<Record<string, string>>({});
  const syncingIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    photoUrlsRef.current = photoUrls;
  }, [photoUrls]);

  // Load object URLs from IndexedDB first; if missing locally on Android and Drive is linked,
  // fetch from Google Drive appDataFolder and cache in IndexedDB.
  useEffect(() => {
    let active = true;
    const native = isNativeAndroid();
    const token = getDriveAccessToken();

    for (const entry of entries) {
      if (!entry.photoId) continue;
      const photoId = entry.photoId;

      if (!photoUrls[photoId]) {
        loadSkinPhotoBlob(photoId).then(async (blob) => {
          if (!active) return;
          if (blob) {
            const url = URL.createObjectURL(blob);
            setPhotoUrls((prev) =>
              prev[photoId] ? prev : { ...prev, [photoId]: url }
            );
            return;
          }
          if (native && entry.driveFileId && token) {
            const remoteBlob = await fetchPhotoBlobFromDrive(
              entry.driveFileId,
              token
            ).catch(() => null);
            if (!active || !remoteBlob) return;
            await saveSkinPhoto(photoId, remoteBlob).catch(() => {});
            const url = URL.createObjectURL(remoteBlob);
            setPhotoUrls((prev) =>
              prev[photoId] ? prev : { ...prev, [photoId]: url }
            );
          }
        });
      }

      // Auto-sync any local-only photo to Google Drive appDataFolder when Gmail is linked
      if (
        native &&
        token &&
        !entry.driveFileId &&
        !syncingIdsRef.current.has(entry.id)
      ) {
        syncingIdsRef.current.add(entry.id);
        loadSkinPhotoBlob(photoId)
          .then(async (blob) => {
            if (!active || !blob) return;
            const driveFileId = await uploadPhotoToDrive(
              entry.id,
              blob,
              token
            );
            if (!active) return;
            setEntries((prev) => {
              const updated = prev.map((e) =>
                e.id === entry.id ? { ...e, driveFileId } : e
              );
              skinProgressStorageService.saveEntries(updated);
              const changed = updated.find((e) => e.id === entry.id);
              if (uid && changed) {
                void pushSkinEntry(uid, changed).catch(() => {});
              }
              return updated;
            });
          })
          .catch(() => {})
          .finally(() => {
            syncingIdsRef.current.delete(entry.id);
          });
      }
    }

    return () => {
      active = false;
    };
  }, [entries, photoUrls, uid]);

  // Revoke all object URLs on unmount
  useEffect(() => {
    return () => {
      for (const url of Object.values(photoUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const replaceAllEntries = useCallback((nextEntries: SkinProgressEntry[]) => {
    const sorted = sortSkinProgressEntries(nextEntries);
    skinProgressStorageService.saveEntries(sorted);
    setEntries(sorted);
  }, []);

  const saveEntry = useCallback(
    async (payload: SkinProgressSavePayload): Promise<void> => {
      const native = isNativeAndroid();
      const existing = payload.id
        ? entries.find((e) => e.id === payload.id)
        : undefined;
      let nextPhotoId = existing?.photoId ?? null;
      let nextDriveFileId = existing?.driveFileId;

      if (payload.removeExistingPhoto && nextPhotoId) {
        await deleteSkinPhoto(nextPhotoId);
        if (native && nextDriveFileId) {
          const token = getDriveAccessToken();
          if (token) {
            await deletePhotoFromDrive(nextDriveFileId, token).catch(() => {});
          }
          nextDriveFileId = undefined;
        }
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

        if (native) {
          const token = getDriveAccessToken();
          if (token) {
            nextDriveFileId = await uploadPhotoToDrive(
              payload.id ?? newPhotoId,
              compressed,
              token,
              nextDriveFileId
            ).catch(() => nextDriveFileId);
          }
        }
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
          driveFileId: nextDriveFileId,
        });
        skinProgressStorageService.saveEntries(next);
        if (uid) {
          const saved =
            next.find((e) =>
              payload.id ? e.id === payload.id : e.photoId === nextPhotoId
            ) ?? next[0];
          if (saved) {
            void pushSkinEntry(uid, saved).catch(() => {});
          }
        }
        return next;
      });
    },
    [entries, photoUrls, uid]
  );

  const deleteEntry = useCallback(
    async (id: string): Promise<void> => {
      const native = isNativeAndroid();
      const target = entries.find((e) => e.id === id);
      if (target?.photoId) {
        await deleteSkinPhoto(target.photoId);
        if (native && target.driveFileId) {
          const token = getDriveAccessToken();
          if (token) {
            await deletePhotoFromDrive(target.driveFileId, token).catch(
              () => {}
            );
          }
        }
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

      if (uid) {
        void deleteSkinEntryRemote(uid, id).catch(() => {});
      }
    },
    [entries, photoUrls, uid]
  );

  const clearAllSkinProgress = useCallback(async (): Promise<void> => {
    for (const url of Object.values(photoUrlsRef.current)) {
      URL.revokeObjectURL(url);
    }
    setPhotoUrls({});
    await clearAllSkinPhotos();
    skinProgressStorageService.clearEntries();
    setEntries([]);
  }, []);

  return {
    entries,
    photoUrls,
    saveEntry,
    deleteEntry,
    replaceAllEntries,
    clearAllSkinProgress,
  };
}
