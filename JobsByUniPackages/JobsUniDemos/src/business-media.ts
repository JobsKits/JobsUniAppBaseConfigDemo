export type MediaKind = 'image' | 'video';

export interface SavedMedia {
  key: string;
  kind: MediaKind;
}

export interface MediaPreview extends SavedMedia {
  src: string;
}

// #ifdef H5
const mediaDatabase = 'jobs-uni-demo-media';
let connection: Promise<IDBDatabase> | undefined;

function openMediaDatabase() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(mediaDatabase, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('media');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      connection = undefined;
      reject(request.error);
    };
  });
  return connection;
}

async function mediaRequest<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openMediaDatabase();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction('media', mode);
    const request = operation(transaction.objectStore('media'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error ?? request.error);
    transaction.onerror = () => reject(transaction.error ?? request.error);
  });
}
// #endif

export async function savePickedMedia(path: string, kind: MediaKind): Promise<MediaPreview> {
  // #ifdef H5
  const response = await fetch(path);
  if (!response.ok) throw new Error('无法读取所选文件');
  const blob = await response.blob();
  const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await mediaRequest('readwrite', store => store.put(blob, key));
  return { key, kind, src: URL.createObjectURL(blob) };
  // #endif

  // #ifndef H5
  return new Promise((resolve, reject) => {
    uni.saveFile({
      tempFilePath: path,
      success(result) {
        resolve({ key: result.savedFilePath, kind, src: result.savedFilePath });
      },
      fail: reject,
    });
  });
  // #endif
}

export async function restoreMedia(media: SavedMedia): Promise<MediaPreview | undefined> {
  // #ifdef H5
  const blob = await mediaRequest<Blob | undefined>('readonly', store => store.get(media.key));
  return blob ? { ...media, src: URL.createObjectURL(blob) } : undefined;
  // #endif

  // #ifndef H5
  return { ...media, src: media.key };
  // #endif
}

export function closeMediaPreview(media?: MediaPreview) {
  // #ifdef H5
  if (media?.src.startsWith('blob:')) URL.revokeObjectURL(media.src);
  // #endif
}

export async function removeSavedMedia(media: MediaPreview) {
  closeMediaPreview(media);
  // #ifdef H5
  await mediaRequest('readwrite', store => store.delete(media.key));
  // #endif

  // #ifndef H5
  await new Promise<void>((resolve, reject) => {
    uni.removeSavedFile({ filePath: media.key, success: () => resolve(), fail: reject });
  });
  // #endif
}
