const DRIVE_UPLOAD_URL =
  'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

export async function uploadPhotoToDrive(
  entryId: string,
  blob: Blob,
  accessToken: string,
  existingFileId?: string
): Promise<string> {
  if (existingFileId) {
    await deletePhotoFromDrive(existingFileId, accessToken).catch(() => {});
  }

  const metadata = {
    name: `skin_${entryId}.jpg`,
    parents: ['appDataFolder'],
  };

  const boundary = `followalong_${Date.now()}`;
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataPart =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata);

  const mediaHeader =
    delimiter + `Content-Type: ${blob.type || 'image/jpeg'}\r\n\r\n`;

  const body = new Blob(
    [metadataPart, mediaHeader, blob, closeDelimiter],
    { type: `multipart/related; boundary=${boundary}` }
  );

  const res = await fetch(DRIVE_UPLOAD_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Google Drive upload failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { id?: string };
  if (!data.id) {
    throw new Error('Google Drive did not return a file ID.');
  }
  return data.id;
}

export async function fetchPhotoBlobFromDrive(
  driveFileId: string,
  accessToken: string
): Promise<Blob | null> {
  const res = await fetch(`${DRIVE_FILES_URL}/${driveFileId}?alt=media`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) return null;
  return res.blob();
}

export async function fetchPhotoFromDrive(
  driveFileId: string,
  accessToken: string
): Promise<string | null> {
  const blob = await fetchPhotoBlobFromDrive(driveFileId, accessToken);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}

export async function deletePhotoFromDrive(
  driveFileId: string,
  accessToken: string
): Promise<void> {
  const res = await fetch(`${DRIVE_FILES_URL}/${driveFileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Google Drive delete failed (${res.status}).`);
  }
}
