import type { CoupleProfile } from "@/features/couple/model/types";

const DB_NAME = "couple-profile-db";
const DB_VERSION = 1;
const IMAGE_STORE_NAME = "profile-images";
const IMAGE_RECORD_KEY = "latest";
const IMAGE_FALLBACK_STORAGE_KEY = "couple-profile-images-v1";

export type StoredProfileImages = Pick<CoupleProfile, "backgroundImage" | "leftAvatar" | "rightAvatar">;

export type StoredProfileFields = Omit<CoupleProfile, keyof StoredProfileImages>;

function supportsIndexedDb() {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function isStoredProfileImages(value: unknown): value is StoredProfileImages {
  if (!value || typeof value !== "object") {
    return false;
  }

  const parsed = value as Partial<StoredProfileImages>;

  return (
    typeof parsed.backgroundImage === "string"
    && typeof parsed.leftAvatar === "string"
    && typeof parsed.rightAvatar === "string"
  );
}

function readFallbackStoredImages() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(IMAGE_FALLBACK_STORAGE_KEY);

    if (!saved) {
      return null;
    }

    const parsed = JSON.parse(saved) as unknown;
    return isStoredProfileImages(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeFallbackStoredImages(images: StoredProfileImages) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(IMAGE_FALLBACK_STORAGE_KEY, JSON.stringify(images));
}

function clearFallbackStoredImages() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(IMAGE_FALLBACK_STORAGE_KEY);
}

function openProfileDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        database.createObjectStore(IMAGE_STORE_NAME);
      }
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Failed to open profile storage."));
    };

    request.onsuccess = () => {
      resolve(request.result);
    };
  });
}

async function readIndexedDbImages() {
  const database = await openProfileDatabase();

  return new Promise<StoredProfileImages | null>((resolve, reject) => {
    const transaction = database.transaction(IMAGE_STORE_NAME, "readonly");
    const store = transaction.objectStore(IMAGE_STORE_NAME);
    const request = store.get(IMAGE_RECORD_KEY);

    request.onsuccess = () => {
      const parsed = request.result;
      database.close();
      resolve(isStoredProfileImages(parsed) ? parsed : null);
    };

    request.onerror = () => {
      database.close();
      reject(request.error ?? new Error("Failed to read profile images."));
    };
  });
}

async function writeIndexedDbImages(images: StoredProfileImages) {
  const database = await openProfileDatabase();

  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(IMAGE_STORE_NAME, "readwrite");
    const store = transaction.objectStore(IMAGE_STORE_NAME);
    const request = store.put(images, IMAGE_RECORD_KEY);

    request.onsuccess = () => {
      database.close();
      resolve();
    };

    request.onerror = () => {
      database.close();
      reject(request.error ?? new Error("Failed to write profile images."));
    };
  });
}

async function clearIndexedDbImages() {
  const database = await openProfileDatabase();

  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(IMAGE_STORE_NAME, "readwrite");
    const store = transaction.objectStore(IMAGE_STORE_NAME);
    const request = store.delete(IMAGE_RECORD_KEY);

    request.onsuccess = () => {
      database.close();
      resolve();
    };

    request.onerror = () => {
      database.close();
      reject(request.error ?? new Error("Failed to clear profile images."));
    };
  });
}

export async function readStoredProfileImages() {
  const fallbackImages = readFallbackStoredImages();

  if (!supportsIndexedDb()) {
    return fallbackImages;
  }

  try {
    const indexedDbImages = await readIndexedDbImages();

    if (indexedDbImages) {
      clearFallbackStoredImages();
      return indexedDbImages;
    }

    if (fallbackImages) {
      await writeIndexedDbImages(fallbackImages);
      clearFallbackStoredImages();
      return fallbackImages;
    }

    return null;
  } catch {
    return fallbackImages;
  }
}

export async function writeStoredProfileImages(images: StoredProfileImages) {
  if (!supportsIndexedDb()) {
    writeFallbackStoredImages(images);
    return;
  }

  try {
    await writeIndexedDbImages(images);
    clearFallbackStoredImages();
  } catch (indexedDbError) {
    try {
      writeFallbackStoredImages(images);
    } catch {
      throw indexedDbError;
    }
  }
}

export async function clearStoredProfileImages() {
  clearFallbackStoredImages();

  if (!supportsIndexedDb()) {
    return;
  }

  try {
    await clearIndexedDbImages();
  } catch {
    // Ignore cleanup errors to keep reset flow non-blocking.
  }
}