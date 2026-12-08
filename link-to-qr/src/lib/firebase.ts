import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  collection, 
  deleteDoc, 
  onSnapshot,
  getDocFromServer,
  query,
  orderBy,
  where,
  limit
} from 'firebase/firestore';

import firebaseConfig from '../../firebase-applet-config.json';
import { User, QrConfig } from '../types';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore & Auth
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)' 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId) 
  : getFirestore(app);
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Firestore Error Handler Interface
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test Connection on Boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

// User Profile Sync
export async function syncUserProfile(firebaseUser: FirebaseUser, customName?: string): Promise<User> {
  const userPath = `users/${firebaseUser.uid}`;
  const userRef = doc(db, userPath);

  const fallbackName = customName || firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User');
  const avatarUrl = firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.email || firebaseUser.uid}`;

  try {
    const existingDoc = await getDoc(userRef);
    if (existingDoc.exists()) {
      const data = existingDoc.data();
      return {
        id: firebaseUser.uid,
        name: data.name || fallbackName,
        email: firebaseUser.email || data.email || 'user@linktoqr.in',
        avatar: data.avatar || avatarUrl,
        plan: data.plan || 'Pro',
        createdAt: data.createdAt || new Date().toISOString().split('T')[0],
      };
    } else {
      const newUser: User = {
        id: firebaseUser.uid,
        name: fallbackName,
        email: firebaseUser.email || 'user@linktoqr.in',
        avatar: avatarUrl,
        plan: 'Pro',
        createdAt: new Date().toISOString().split('T')[0],
      };

      await setDoc(userRef, {
        uid: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar,
        plan: newUser.plan,
        createdAt: newUser.createdAt,
      });

      return newUser;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
    throw err;
  }
}

// Authentication Helpers
export async function loginWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return await syncUserProfile(result.user);
  } catch (error: any) {
    if (
      error?.code === 'auth/cancelled-popup-request' || 
      error?.code === 'auth/popup-closed-by-user'
    ) {
      console.warn('Google Sign-In popup request was cancelled or closed by user.');
    } else {
      console.error('Google Sign-In Error:', error);
    }
    throw error;
  }
}

export async function loginWithEmail(email: string, pass: string): Promise<User> {
  try {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    return await syncUserProfile(result.user);
  } catch (error) {
    console.error('Email Login Error:', error);
    throw error;
  }
}

export async function signupWithEmail(email: string, pass: string, fullName: string): Promise<User> {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, pass);
    return await syncUserProfile(result.user, fullName);
  } catch (error) {
    console.error('Email Signup Error:', error);
    throw error;
  }
}

export async function logoutFirebase(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout Error:', error);
  }
}

// Firestore Saved QRs Interface
export interface FirestoreSavedQr {
  id: string;
  userId: string;
  name: string;
  type: string;
  payload: string;
  config?: Partial<QrConfig>;
  createdAt: string;
}

// Saved QRs API Helpers
export async function saveQrCodeToFirestore(userId: string, name: string, type: string, payload: string, config?: QrConfig): Promise<FirestoreSavedQr> {
  const qrId = `qr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const qrPath = `users/${userId}/savedQrs/${qrId}`;

  let sanitizedConfig: Partial<QrConfig> = {};
  if (config) {
    const cloned = JSON.parse(JSON.stringify(config)) as Partial<QrConfig>;
    if (cloned.photo?.previewDataUrl && cloned.photo.previewDataUrl.length > 1000) {
      delete cloned.photo.previewDataUrl;
    }
    if (cloned.video?.previewDataUrl && cloned.video.previewDataUrl.length > 1000) {
      delete cloned.video.previewDataUrl;
    }
    if (cloned.bgPhoto && cloned.bgPhoto.length > 120000) {
      cloned.bgPhoto = null;
    }
    if (cloned.logo && cloned.logo.length > 120000) {
      cloned.logo = null;
    }
    sanitizedConfig = cloned;
  }
  
  const savedItem: FirestoreSavedQr = {
    id: qrId,
    userId,
    name: (name || 'Untitled QR').slice(0, 128),
    type: (type || 'url').slice(0, 32),
    payload: (payload || '').slice(0, 4096),
    config: sanitizedConfig,
    createdAt: new Date().toISOString().split('T')[0],
  };

  try {
    await setDoc(doc(db, qrPath), savedItem);
    return savedItem;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, qrPath);
    throw err;
  }
}

export async function fetchUserSavedQrsFromFirestore(userId: string): Promise<FirestoreSavedQr[]> {
  const collectionPath = `users/${userId}/savedQrs`;
  try {
    const q = query(collection(db, collectionPath), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as FirestoreSavedQr);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionPath);
    return [];
  }
}

export async function deleteSavedQrFromFirestore(userId: string, qrId: string): Promise<void> {
  const qrPath = `users/${userId}/savedQrs/${qrId}`;
  try {
    await deleteDoc(doc(db, qrPath));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, qrPath);
    throw err;
  }
}

// Firestore Shared Photo Interface (Photo-to-QR)
export interface FirestoreSharedPhoto {
  id: string;
  ownerId: string;
  title: string;
  imageData: string;
  mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  width: number;
  height: number;
  createdAt: string;
}

export async function uploadSharedPhotoToFirestore(
  userId: string,
  title: string,
  photo: { dataUrl: string; mimeType: 'image/jpeg' | 'image/webp' | 'image/png'; width: number; height: number }
): Promise<FirestoreSharedPhoto> {
  const photoId = `ph_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const photoPath = `sharedPhotos/${photoId}`;

  const item: FirestoreSharedPhoto = {
    id: photoId,
    ownerId: userId,
    title: (title || 'Custom Photo').trim().slice(0, 128),
    imageData: photo.dataUrl,
    mimeType: photo.mimeType,
    width: Math.max(1, Math.round(photo.width)),
    height: Math.max(1, Math.round(photo.height)),
    createdAt: new Date().toISOString().split('T')[0],
  };

  try {
    await setDoc(doc(db, photoPath), item);
    return item;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, photoPath);
    throw err;
  }
}

export async function fetchSharedPhotoFromFirestore(photoId: string): Promise<FirestoreSharedPhoto | null> {
  if (!photoId || !/^[a-zA-Z0-9_-]+$/.test(photoId)) {
    return null;
  }
  const photoPath = `sharedPhotos/${photoId}`;
  try {
    const snap = await getDoc(doc(db, photoPath));
    if (!snap.exists()) return null;
    return snap.data() as FirestoreSharedPhoto;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, photoPath);
    return null;
  }
}

export async function fetchUserSharedPhotosFromFirestore(userId: string): Promise<FirestoreSharedPhoto[]> {
  const collectionPath = 'sharedPhotos';
  try {
    const q = query(
      collection(db, collectionPath),
      where('ownerId', '==', userId),
      limit(30)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as FirestoreSharedPhoto);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionPath);
    return [];
  }
}

export async function deleteSharedPhotoFromFirestore(photoId: string): Promise<void> {
  const photoPath = `sharedPhotos/${photoId}`;
  try {
    await deleteDoc(doc(db, photoPath));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, photoPath);
    throw err;
  }
}

// Firestore Shared Video Interface (Video-to-QR)
export interface FirestoreSharedVideo {
  id: string;
  ownerId: string;
  title: string;
  videoData: string;
  mimeType: 'video/mp4' | 'video/webm';
  sizeBytes: number;
  createdAt: string;
}

export async function uploadSharedVideoToFirestore(
  userId: string,
  title: string,
  video: { dataUrl: string; mimeType: 'video/mp4' | 'video/webm'; sizeBytes: number }
): Promise<FirestoreSharedVideo> {
  const videoId = `vd_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const videoPath = `sharedVideos/${videoId}`;

  const item: FirestoreSharedVideo = {
    id: videoId,
    ownerId: userId,
    title: (title || 'Custom Video').trim().slice(0, 128),
    videoData: video.dataUrl,
    mimeType: video.mimeType,
    sizeBytes: Math.max(1, Math.round(video.sizeBytes)),
    createdAt: new Date().toISOString().split('T')[0],
  };

  try {
    await setDoc(doc(db, videoPath), item);
    return item;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, videoPath);
    throw err;
  }
}

export async function fetchSharedVideoFromFirestore(videoId: string): Promise<FirestoreSharedVideo | null> {
  if (!videoId || !/^[a-zA-Z0-9_-]+$/.test(videoId)) {
    return null;
  }
  const videoPath = `sharedVideos/${videoId}`;
  try {
    const snap = await getDoc(doc(db, videoPath));
    if (!snap.exists()) return null;
    return snap.data() as FirestoreSharedVideo;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, videoPath);
    return null;
  }
}

export async function fetchUserSharedVideosFromFirestore(userId: string): Promise<FirestoreSharedVideo[]> {
  const collectionPath = 'sharedVideos';
  try {
    const q = query(
      collection(db, collectionPath),
      where('ownerId', '==', userId),
      limit(30)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as FirestoreSharedVideo);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionPath);
    return [];
  }
}

export async function deleteSharedVideoFromFirestore(videoId: string): Promise<void> {
  const videoPath = `sharedVideos/${videoId}`;
  try {
    await deleteDoc(doc(db, videoPath));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, videoPath);
    throw err;
  }
}

// Test connection on module load
testConnection();
