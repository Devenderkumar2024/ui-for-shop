import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '@/services/firebase/client';

export async function uploadShopLogo(file, userId) {
  if (!storage) {
    throw new Error('Firebase Storage is not configured.');
  }

  const safeFileName = `${Date.now()}-${file.name.replace(/\s+/g, '-').toLowerCase()}`;
  const storageRef = ref(storage, `logos/${userId || 'anonymous'}/${safeFileName}`);

  await uploadBytes(storageRef, file, {
    contentType: file.type || 'application/octet-stream',
  });

  return getDownloadURL(storageRef);
}
