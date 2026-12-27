import { useState } from 'react';
import { Camera, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { SkinProgressSavePayload } from '../../hooks/useSkinProgress';
import {
  attachGoogleAccountForDrive,
  formatAuthError,
  getDriveAccessToken,
} from '../../services/authService';
import { isNativeAndroid } from '../../services/firebaseClient';
import type {
  SkinConditionLevel,
  SkinProgressEntry,
} from '../../types/skinProgress';
import { formatReadableDate, parseLocalDateKey } from '../../utils/dateUtils';

interface SkinProgressViewProps {
  todayKey: string;
  entries: SkinProgressEntry[];
  photoUrls: Record<string, string>;
  onSaveEntry: (payload: SkinProgressSavePayload) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

const CONDITION_LEVELS: { value: SkinConditionLevel; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'mild', label: 'Mild' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'noticeable', label: 'Noticeable' },
];

const LEVEL_LABELS: Record<SkinConditionLevel, string> = {
  none: 'None',
  mild: 'Mild',
  moderate: 'Moderate',
  noticeable: 'Noticeable',
};

function ConditionSelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: SkinConditionLevel | null;
  onChange: (next: SkinConditionLevel | null) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-[#111827]">{label}</p>
      <div className="grid grid-cols-4 gap-1.5">
        {CONDITION_LEVELS.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? null : opt.value)}
              className={`min-h-[38px] rounded-xl border py-1.5 text-xs font-semibold transition-colors ${
                selected
                  ? 'border-[#263D5A] bg-[#263D5A] text-white'
                  : 'border-[#D1D5DB] bg-[#F1F3F5] text-[#4B5563] hover:bg-[#EBF1F6] hover:text-[#111827]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SkinProgressView({
  todayKey,
  entries,
  photoUrls,
  onSaveEntry,
  onDeleteEntry,
}: SkinProgressViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<SkinProgressEntry | null>(
    null
  );
  const [detailEntry, setDetailEntry] = useState<SkinProgressEntry | null>(
    null
  );

  const [dateKey, setDateKey] = useState(todayKey);
  const [acne, setAcne] = useState<SkinConditionLevel | null>(null);
  const [darkSpots, setDarkSpots] = useState<SkinConditionLevel | null>(null);
  const [irritation, setIrritation] = useState<SkinConditionLevel | null>(null);
  const [dryness, setDryness] = useState<SkinConditionLevel | null>(null);
  const [notes, setNotes] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [driveConnected, setDriveConnected] = useState(() =>
    Boolean(getDriveAccessToken())
  );
  const [attachingDrive, setAttachingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  const needsDriveAttachment = isNativeAndroid() && !driveConnected;

  const handleAttachDrive = async () => {
    setDriveError(null);
    setAttachingDrive(true);
    try {
      await attachGoogleAccountForDrive();
      setDriveConnected(true);
    } catch (err) {
      setDriveError(formatAuthError(err));
    } finally {
      setAttachingDrive(false);
    }
  };

  // Comparison state
  const photoEntries = entries.filter((e) => e.photoId !== null);
  const [compareLeftId, setCompareLeftId] = useState<string>('');
  const [compareRightId, setCompareRightId] = useState<string>('');

  const leftEntry =
    photoEntries.find((e) => e.id === compareLeftId) ??
    photoEntries[photoEntries.length - 1] ??
    null;
  const rightEntry =
    photoEntries.find((e) => e.id === compareRightId) ??
    photoEntries[0] ??
    null;

  const openNewForm = () => {
    setEditingEntry(null);
    setDateKey(todayKey);
    setAcne(null);
    setDarkSpots(null);
    setIrritation(null);
    setDryness(null);
    setNotes('');
    setPhotoFile(null);
    setRemoveExistingPhoto(false);
    setShowForm(true);
  };

  const openEditForm = (entry: SkinProgressEntry) => {
    setEditingEntry(entry);
    setDateKey(entry.dateKey);
    setAcne(entry.acne);
    setDarkSpots(entry.darkSpots);
    setIrritation(entry.irritation);
    setDryness(entry.dryness);
    setNotes(entry.notes);
    setPhotoFile(null);
    setRemoveExistingPhoto(false);
    setDetailEntry(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveEntry({
        id: editingEntry?.id,
        dateKey,
        acne,
        darkSpots,
        irritation,
        dryness,
        notes,
        photoFile,
        removeExistingPhoto,
      });
      setShowForm(false);
      setEditingEntry(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await onDeleteEntry(id);
    if (detailEntry?.id === id) setDetailEntry(null);
  };

  return (
    <div className="space-y-4">
      {/* Add entry button / header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#111827]">
            Skin Progress
          </h2>
          <p className="text-sm text-[#4B5563]">
            Photos and notes are stored locally on your device only.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#263D5A] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#1E3149]"
          >
            <Plus className="h-4 w-4" />
            Add entry
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#111827]">
              {editingEntry ? 'Edit progress entry' : 'New progress entry'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
              className="rounded-lg p-1.5 text-[#4B5563] hover:bg-[#F1F3F5] hover:text-[#111827]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">Date</span>
            <input
              type="date"
              required
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>

          {/* Optional photo upload */}
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-[#111827]">
              Face photo (optional)
            </span>
            {needsDriveAttachment && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#B8CCE0] bg-[#EBF2F8] px-3 py-2 text-xs text-[#111827]">
                <span>
                  Optional: attach Gmail to back up photos to your Google Drive.
                </span>
                <button
                  type="button"
                  disabled={attachingDrive}
                  onClick={handleAttachDrive}
                  className="shrink-0 rounded-lg bg-[#263D5A] px-2.5 py-1.5 font-semibold text-white hover:bg-[#1E3149] disabled:opacity-60"
                >
                  {attachingDrive ? 'Linking...' : 'Attach Gmail'}
                </button>
              </div>
            )}
            {driveError && (
              <p className="text-xs font-medium text-[#93372E]">{driveError}</p>
            )}
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#A9BED0] bg-[#F1F3F5] px-3 py-3 text-sm font-semibold text-[#263D5A] hover:bg-[#EBF1F6]">
              <Camera className="h-4 w-4" />
              <span>
                {photoFile
                  ? photoFile.name
                  : editingEntry?.photoId && !removeExistingPhoto
                    ? 'Replace existing photo'
                    : 'Choose or take a photo'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setPhotoFile(file);
                  if (file) setRemoveExistingPhoto(false);
                }}
              />
            </label>
            {editingEntry?.photoId && !removeExistingPhoto && !photoFile && (
              <button
                type="button"
                onClick={() => setRemoveExistingPhoto(true)}
                className="text-sm font-medium text-[#93372E] hover:underline"
              >
                Remove current photo
              </button>
            )}
          </div>

          <ConditionSelector label="Acne" value={acne} onChange={setAcne} />
          <ConditionSelector
            label="Dark spots"
            value={darkSpots}
            onChange={setDarkSpots}
          />
          <ConditionSelector
            label="Irritation"
            value={irritation}
            onChange={setIrritation}
          />
          <ConditionSelector
            label="Dryness"
            value={dryness}
            onChange={setDryness}
          />

          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
              Notes (optional)
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any observations..."
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] flex-1 rounded-xl bg-[#263D5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3149] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save entry'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[44px] rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Side-by-Side Photo Comparison */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h3 className="text-base font-semibold text-[#111827]">
          Photo Comparison
        </h3>
        {photoEntries.length < 2 ? (
          <p className="text-sm text-[#4B5563]">
            Add at least 2 entries with photos to compare them side by side.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                aria-label="First photo date"
                value={leftEntry?.id ?? ''}
                onChange={(e) => setCompareLeftId(e.target.value)}
                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-2.5 py-2 text-sm text-[#111827]"
              >
                {photoEntries.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.dateKey}
                  </option>
                ))}
              </select>
              <select
                aria-label="Second photo date"
                value={rightEntry?.id ?? ''}
                onChange={(e) => setCompareRightId(e.target.value)}
                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-2.5 py-2 text-sm text-[#111827]"
              >
                {photoEntries.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.dateKey}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[leftEntry, rightEntry].map((entry, idx) => {
                if (!entry) return null;
                const url = entry.photoId ? photoUrls[entry.photoId] : null;
                return (
                  <div key={`${entry.id}-${idx}`} className="space-y-1.5">
                    <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] flex items-center justify-center">
                      {url ? (
                        <img
                          src={url}
                          alt={`Skin progress on ${entry.dateKey}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="px-2 text-center text-xs text-[#4B5563]">
                          Photo unavailable
                        </span>
                      )}
                    </div>
                    <p className="text-center tabular-nums text-xs font-semibold text-[#111827]">
                      {formatReadableDate(parseLocalDateKey(entry.dateKey))}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Selected Entry Detail Modal / Card */}
      {detailEntry && (
        <section className="rounded-2xl border-2 border-[#263D5A] bg-white p-5 space-y-3 shadow-[0_2px_8px_rgba(38,61,90,0.10)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                Entry Details
              </p>
              <h3 className="font-display text-xl font-semibold text-[#111827]">
                {formatReadableDate(parseLocalDateKey(detailEntry.dateKey))}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setDetailEntry(null)}
              aria-label="Close entry details"
              className="rounded-lg p-1.5 text-[#4B5563] hover:bg-[#F1F3F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {detailEntry.photoId && (
            <div className="overflow-hidden rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5]">
              {photoUrls[detailEntry.photoId] ? (
                <img
                  src={photoUrls[detailEntry.photoId]}
                  alt={`Skin progress on ${detailEntry.dateKey}`}
                  className="max-h-72 w-full object-cover"
                />
              ) : (
                <div className="py-10 text-center text-sm text-[#4B5563]">
                  Photo unavailable
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2">
              <span className="text-[#4B5563]">Acne: </span>
              <span className="font-semibold text-[#111827]">
                {detailEntry.acne ? LEVEL_LABELS[detailEntry.acne] : '—'}
              </span>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2">
              <span className="text-[#4B5563]">Dark spots: </span>
              <span className="font-semibold text-[#111827]">
                {detailEntry.darkSpots
                  ? LEVEL_LABELS[detailEntry.darkSpots]
                  : '—'}
              </span>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2">
              <span className="text-[#4B5563]">Irritation: </span>
              <span className="font-semibold text-[#111827]">
                {detailEntry.irritation
                  ? LEVEL_LABELS[detailEntry.irritation]
                  : '—'}
              </span>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2">
              <span className="text-[#4B5563]">Dryness: </span>
              <span className="font-semibold text-[#111827]">
                {detailEntry.dryness ? LEVEL_LABELS[detailEntry.dryness] : '—'}
              </span>
            </div>
          </div>

          {detailEntry.notes && (
            <p className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2.5 text-sm text-[#111827]">
              {detailEntry.notes}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => openEditForm(detailEntry)}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3 py-2 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5]"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => handleDelete(detailEntry.id)}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDB5B0] bg-[#F7EAE8] px-3 py-2 text-sm font-semibold text-[#93372E] hover:bg-[#EEDAD7]"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </section>
      )}

      {/* Progress History List */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h3 className="text-base font-semibold text-[#111827]">
          Progress History
        </h3>
        {entries.length === 0 ? (
          <p className="text-sm text-[#4B5563]">
            No skin progress entries yet. Tap &ldquo;Add entry&rdquo; to record
            your first check-in.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {entries.map((entry) => {
              const thumbUrl = entry.photoId ? photoUrls[entry.photoId] : null;
              const tags = [
                entry.acne ? `Acne: ${LEVEL_LABELS[entry.acne]}` : null,
                entry.darkSpots
                  ? `Spots: ${LEVEL_LABELS[entry.darkSpots]}`
                  : null,
                entry.irritation
                  ? `Irritation: ${LEVEL_LABELS[entry.irritation]}`
                  : null,
                entry.dryness ? `Dryness: ${LEVEL_LABELS[entry.dryness]}` : null,
              ].filter(Boolean);

              return (
                <li
                  key={entry.id}
                  className="flex items-start gap-3 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-3"
                >
                  {entry.photoId && (
                    <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl border border-[#D1D5DB] bg-white flex items-center justify-center">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={`Thumbnail ${entry.dateKey}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Camera className="h-4 w-4 text-[#4B5563]" />
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setDetailEntry(entry)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="text-sm font-semibold text-[#111827]">
                      {formatReadableDate(parseLocalDateKey(entry.dateKey))}
                    </p>
                    {tags.length > 0 && (
                      <p className="mt-0.5 text-xs font-medium text-[#263D5A]">
                        {tags.join(' · ')}
                      </p>
                    )}
                    {entry.notes && (
                      <p className="mt-0.5 truncate text-xs text-[#4B5563]">
                        {entry.notes}
                      </p>
                    )}
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(entry)}
                      aria-label={`Edit entry ${entry.dateKey}`}
                      className="rounded-lg p-2 text-[#4B5563] hover:bg-white hover:text-[#111827]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={`Delete entry ${entry.dateKey}`}
                      className="rounded-lg p-2 text-[#93372E] hover:bg-[#F7EAE8]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
