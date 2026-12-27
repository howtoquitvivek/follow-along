import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import type { DailyLifestyleEntry } from '../types/lifestyle';
import type { SkinProgressEntry } from '../types/skinProgress';
import type { AppSettings, RoutineRecord } from '../types/tracking';
import { getFirebaseDb } from './firebaseClient';

export interface CloudSyncSnapshot {
  settings?: AppSettings;
  records: Record<string, RoutineRecord>;
  dailyLifestyle: Record<string, DailyLifestyleEntry>;
  skinEntries: SkinProgressEntry[];
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function syncUserProfile(
  uid: string,
  email: string | null,
  displayName: string | null
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(
    doc(db, 'users', uid),
    stripUndefined({
      email,
      displayName,
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );
}

export async function pushSettings(
  uid: string,
  settings: AppSettings
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(
    doc(db, 'users', uid, 'meta', 'settings'),
    stripUndefined({
      ...settings,
      updatedAt: new Date().toISOString(),
    })
  );
}

export async function pushRoutineRecord(
  uid: string,
  record: RoutineRecord
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(
    doc(db, 'users', uid, 'routineRecords', record.id),
    stripUndefined(record)
  );
}

export async function pushDailyLifestyleEntry(
  uid: string,
  entry: DailyLifestyleEntry
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(
    doc(db, 'users', uid, 'lifestyleDaily', entry.dateKey),
    stripUndefined(entry)
  );
}

export async function deleteDailyLifestyleEntryRemote(
  uid: string,
  dateKey: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, 'users', uid, 'lifestyleDaily', dateKey));
}

export async function pushSkinEntry(
  uid: string,
  entry: SkinProgressEntry
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(
    doc(db, 'users', uid, 'skinEntries', entry.id),
    stripUndefined(entry)
  );
}

export async function deleteSkinEntryRemote(
  uid: string,
  entryId: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, 'users', uid, 'skinEntries', entryId));
}

export async function mergeWithFirestore(
  uid: string,
  local: CloudSyncSnapshot
): Promise<CloudSyncSnapshot> {
  const db = getFirebaseDb();

  // 1. Settings
  const settingsRef = doc(db, 'users', uid, 'meta', 'settings');
  const settingsSnap = await getDoc(settingsRef);
  let mergedSettings = local.settings;
  if (settingsSnap.exists()) {
    const remoteSettings = settingsSnap.data() as AppSettings & {
      updatedAt?: string;
    };
    mergedSettings = {
      ...(local.settings ?? {}),
      ...remoteSettings,
      scheduleConfig: {
        ...(local.settings?.scheduleConfig ?? {
          startDateKey: '',
          azidermDaysPerWeek: 3,
          tretinDaysPerWeek: 2,
        }),
        ...(remoteSettings.scheduleConfig ?? {}),
      },
      timeWindows: {
        ...(local.settings?.timeWindows ?? {
          morningStartMinutes: 300,
          morningEndMinutes: 780,
          nightStartMinutes: 1080,
          nightEndMinutes: 60,
        }),
        ...(remoteSettings.timeWindows ?? {}),
      },
    };
  } else if (local.settings) {
    await pushSettings(uid, local.settings);
  }

  // 2. Routine records (last-write-wins by updatedAt)
  const recordsCol = collection(db, 'users', uid, 'routineRecords');
  const recordsSnap = await getDocs(recordsCol);
  const mergedRecords: Record<string, RoutineRecord> = { ...local.records };
  const remoteRecordIds = new Set<string>();

  for (const docSnap of recordsSnap.docs) {
    const remote = docSnap.data() as RoutineRecord;
    remoteRecordIds.add(remote.id);
    const localRec = mergedRecords[remote.id];
    if (!localRec || remote.updatedAt >= localRec.updatedAt) {
      mergedRecords[remote.id] = remote;
    } else {
      await pushRoutineRecord(uid, localRec);
    }
  }
  for (const [id, localRec] of Object.entries(local.records)) {
    if (!remoteRecordIds.has(id)) {
      await pushRoutineRecord(uid, localRec);
    }
  }

  // 3. Daily lifestyle entries (last-write-wins by updatedAt)
  const dailyCol = collection(db, 'users', uid, 'lifestyleDaily');
  const dailySnap = await getDocs(dailyCol);
  const mergedDaily: Record<string, DailyLifestyleEntry> = {
    ...local.dailyLifestyle,
  };
  const remoteDailyKeys = new Set<string>();

  for (const docSnap of dailySnap.docs) {
    const remote = docSnap.data() as DailyLifestyleEntry;
    remoteDailyKeys.add(remote.dateKey);
    const localEntry = mergedDaily[remote.dateKey];
    if (!localEntry || remote.updatedAt >= localEntry.updatedAt) {
      mergedDaily[remote.dateKey] = remote;
    } else {
      await pushDailyLifestyleEntry(uid, localEntry);
    }
  }
  for (const [key, localEntry] of Object.entries(local.dailyLifestyle)) {
    if (!remoteDailyKeys.has(key)) {
      await pushDailyLifestyleEntry(uid, localEntry);
    }
  }

  // 4. Skin progress metadata (last-write-wins by updatedAt)
  const skinCol = collection(db, 'users', uid, 'skinEntries');
  const skinSnap = await getDocs(skinCol);
  const skinMap = new Map<string, SkinProgressEntry>();
  for (const item of local.skinEntries) {
    skinMap.set(item.id, item);
  }
  const remoteSkinIds = new Set<string>();

  for (const docSnap of skinSnap.docs) {
    const remote = docSnap.data() as SkinProgressEntry;
    remoteSkinIds.add(remote.id);
    const localSkin = skinMap.get(remote.id);
    if (!localSkin || remote.updatedAt >= localSkin.updatedAt) {
      skinMap.set(remote.id, remote);
    } else {
      await pushSkinEntry(uid, localSkin);
    }
  }
  for (const localSkin of local.skinEntries) {
    if (!remoteSkinIds.has(localSkin.id)) {
      await pushSkinEntry(uid, localSkin);
    }
  }

  const mergedSkin = Array.from(skinMap.values()).sort((a, b) =>
    a.dateKey < b.dateKey ? 1 : -1
  );

  return {
    settings: mergedSettings,
    records: mergedRecords,
    dailyLifestyle: mergedDaily,
    skinEntries: mergedSkin,
  };
}
