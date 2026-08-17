import { getAccessToken } from './googleAuthService.js';

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  webViewLink?: string;
  webContentLink?: string;
  iconLink?: string;
  parents?: string[];
  thumbnailLink?: string;
}

export interface DriveAbout {
  user: {
    displayName: string;
    emailAddress: string;
    photoLink?: string;
  };
  storageQuota?: {
    limit?: string;
    usage?: string;
    usageInDrive?: string;
  };
}

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';

// Fetch Google Drive About / User Profile
export async function getDriveAbout(): Promise<DriveAbout> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const res = await fetch(`${DRIVE_API_BASE}/about?fields=user,storageQuota`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Failed to fetch Drive user info (${res.status})`);
  }

  return res.json();
}

// List Files in Google Drive
export async function listDriveFiles(params?: {
  query?: string;
  pageSize?: number;
  folderId?: string;
}): Promise<DriveFile[]> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const qParts: string[] = ['trashed = false'];

  if (params?.folderId) {
    qParts.push(`'${params.folderId}' in parents`);
  }

  if (params?.query && params.query.trim()) {
    qParts.push(`name contains '${params.query.replace(/'/g, "\\'")}'`);
  }

  const searchParams = new URLSearchParams({
    q: qParts.join(' and '),
    pageSize: String(params?.pageSize || 30),
    fields: 'files(id, name, mimeType, size, createdTime, modifiedTime, webViewLink, webContentLink, iconLink, parents, thumbnailLink)',
    orderBy: 'modifiedTime desc',
  });

  const res = await fetch(`${DRIVE_API_BASE}/files?${searchParams.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Failed to list files (${res.status})`);
  }

  const data = await res.json();
  return data.files || [];
}

// Find or Create MILO Archive Folder in Google Drive
export async function getOrCreateMiloFolder(folderName: string = 'MILO Nomadic Deli Archives'): Promise<DriveFile> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  // Check if folder exists
  const existingFiles = await listDriveFiles({
    query: folderName,
  });

  const folder = existingFiles.find(
    (f) => f.name === folderName && f.mimeType === 'application/vnd.google-apps.folder'
  );

  if (folder) return folder;

  // Create folder
  const res = await fetch(`${DRIVE_API_BASE}/files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      description: 'Official archives and records from MILO Nomadic Italian-Iranian Deli Residencies.',
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Failed to create folder (${res.status})`);
  }

  return res.json();
}

// Upload Text / JSON / HTML / Blob to Google Drive
export async function uploadFileToDrive(params: {
  name: string;
  mimeType: string;
  content: string | Blob;
  folderId?: string;
  description?: string;
}): Promise<DriveFile> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const metadata: Record<string, any> = {
    name: params.name,
    mimeType: params.mimeType,
  };

  if (params.folderId) {
    metadata.parents = [params.folderId];
  }

  if (params.description) {
    metadata.description = params.description;
  }

  // Multipart upload
  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metaHeader = 'Content-Type: application/json; charset=UTF-8\r\n\r\n';
  const dataHeader = `Content-Type: ${params.mimeType}\r\n\r\n`;

  let bodyData: any;

  if (typeof params.content === 'string') {
    bodyData =
      delimiter +
      metaHeader +
      JSON.stringify(metadata) +
      delimiter +
      dataHeader +
      params.content +
      closeDelimiter;
  } else {
    // If Blob
    const metadataBlob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
    const formData = new FormData();
    formData.append('metadata', metadataBlob);
    formData.append('file', params.content, params.name);

    const res = await fetch(`${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime,webViewLink`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData?.error?.message || `Failed to upload file (${res.status})`);
    }

    return res.json();
  }

  const res = await fetch(`${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime,webViewLink`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: bodyData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Failed to upload file (${res.status})`);
  }

  return res.json();
}

// Delete File from Google Drive (DESTRUCTIVE OPERATION)
export async function deleteDriveFile(fileId: string): Promise<boolean> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const res = await fetch(`${DRIVE_API_BASE}/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `Failed to delete file (${res.status})`);
  }

  return true;
}

// Download File content as Text / Blob
export async function getDriveFileContent(fileId: string): Promise<string> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated with Google Drive');

  const res = await fetch(`${DRIVE_API_BASE}/files/${fileId}?alt=media`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to read file content (${res.status})`);
  }

  return res.text();
}
