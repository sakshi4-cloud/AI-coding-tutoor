import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { ActivityType, Language, LearningActivity, StudentProfile } from '../types/tutor';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_PROFILE_KEY = 'ai_code_tutor_profile_v1';
const LOCAL_ACTIVITIES_KEY = 'ai_code_tutor_activities_v1';
const LOCAL_DRAFTS_KEY = 'ai_code_tutor_drafts_v1';

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function calculateUpdatedStreak(lastDate: string, currentStreak: number): number {
  const today = todayIsoDate();
  if (lastDate === today) {
    return Math.max(1, currentStreak);
  }
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (lastDate === yesterday) {
    return Math.max(1, currentStreak + 1);
  }
  return 1;
}

export function loadLocalProfile(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudentProfile;
  } catch {
    return null;
  }
}

export function saveLocalProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalActivities(): LearningActivity[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACTIVITIES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LearningActivity[];
  } catch {
    return [];
  }
}

export function saveLocalActivities(items: LearningActivity[]): void {
  try {
    localStorage.setItem(LOCAL_ACTIVITIES_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalDraft(key: string): string | null {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return typeof map[key] === 'string' ? map[key] : null;
  } catch {
    return null;
  }
}

export function saveLocalDraft(key: string, code: string): void {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[key] = code.slice(0, 25000);
    localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchStudentProfile(uid: string): Promise<StudentProfile | null> {
  const path = `students/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'students', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as StudentProfile;
    saveLocalProfile(data);
    return data;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrUpdateStudentProfile(
  profile: Omit<StudentProfile, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<StudentProfile> {
  const uid = auth.currentUser?.uid;
  const sanitized: StudentProfile = {
    ...profile,
    uid: uid || profile.uid || 'local-student',
    name: profile.name.trim().slice(0, 100) || 'Student',
    qualification: profile.qualification.trim().slice(0, 120) || 'Student',
    academicYear: profile.academicYear.trim().slice(0, 60) || 'Year 1',
    learningGoals: profile.learningGoals.trim().slice(0, 400) || 'Build strong programming foundations',
    completedTopics: profile.completedTopics.slice(0, 120),
    solvedProblemIds: profile.solvedProblemIds.slice(0, 150),
    attemptedProblemIds: profile.attemptedProblemIds.slice(0, 150),
    streakDays: Math.max(0, Math.min(3650, Math.floor(profile.streakDays))),
    lastActiveDate: profile.lastActiveDate.slice(0, 20) || todayIsoDate(),
    totalRuns: Math.max(0, Math.min(100000, Math.floor(profile.totalRuns))),
  };

  saveLocalProfile(sanitized);

  if (!uid || !auth.currentUser?.emailVerified) {
    return sanitized;
  }

  const path = `students/${uid}`;
  try {
    const docRef = doc(db, 'students', uid);
    if (isNew) {
      await setDoc(docRef, {
        ...sanitized,
        uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        name: sanitized.name,
        qualification: sanitized.qualification,
        academicYear: sanitized.academicYear,
        experienceLevel: sanitized.experienceLevel,
        preferredLanguage: sanitized.preferredLanguage,
        learningGoals: sanitized.learningGoals,
        learningPace: sanitized.learningPace,
        updatedAt: serverTimestamp(),
      });
    }
    return { ...sanitized, uid };
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function persistProgressUpdate(
  profile: StudentProfile,
  patch: Pick<
    StudentProfile,
    'completedTopics' | 'solvedProblemIds' | 'attemptedProblemIds' | 'streakDays' | 'lastActiveDate' | 'totalRuns' | 'preferredLanguage'
  >
): Promise<StudentProfile> {
  const updated: StudentProfile = {
    ...profile,
    ...patch,
    completedTopics: patch.completedTopics.slice(0, 120),
    solvedProblemIds: patch.solvedProblemIds.slice(0, 150),
    attemptedProblemIds: patch.attemptedProblemIds.slice(0, 150),
  };
  saveLocalProfile(updated);

  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) {
    return updated;
  }

  const path = `students/${uid}`;
  try {
    await updateDoc(doc(db, 'students', uid), {
      completedTopics: updated.completedTopics,
      solvedProblemIds: updated.solvedProblemIds,
      attemptedProblemIds: updated.attemptedProblemIds,
      streakDays: updated.streakDays,
      lastActiveDate: updated.lastActiveDate,
      totalRuns: updated.totalRuns,
      preferredLanguage: updated.preferredLanguage,
      updatedAt: serverTimestamp(),
    });
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchStudentActivities(uid: string): Promise<LearningActivity[]> {
  const path = `students/${uid}/activities`;
  try {
    const q = query(collection(db, 'students', uid, 'activities'), orderBy('createdAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    const rows: LearningActivity[] = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
      return {
        id: d.id,
        uid: String(data.uid || uid),
        type: data.type as ActivityType,
        title: String(data.title || ''),
        detail: String(data.detail || ''),
        language: String(data.language || 'Java'),
        createdAtMs: ts,
      };
    });
    saveLocalActivities(rows);
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordLearningActivity(
  type: ActivityType,
  title: string,
  detail: string,
  language: Language | string
): Promise<LearningActivity> {
  const uid = auth.currentUser?.uid || 'local-student';
  const id = `act_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const item: LearningActivity = {
    id,
    uid,
    type,
    title: title.slice(0, 160),
    detail: detail.slice(0, 400),
    language: String(language).slice(0, 30),
    createdAtMs: Date.now(),
  };

  const existing = loadLocalActivities();
  saveLocalActivities([item, ...existing]);

  if (!auth.currentUser?.uid || !auth.currentUser?.emailVerified) {
    return item;
  }

  const path = `students/${uid}/activities/${id}`;
  try {
    await setDoc(doc(db, 'students', uid, 'activities', id), {
      uid,
      type: item.type,
      title: item.title,
      detail: item.detail,
      language: item.language,
      createdAt: serverTimestamp(),
    });
    return item;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function savePlaygroundDraft(draftId: string, language: Language, code: string): Promise<void> {
  const safeKey = `${draftId}_${language}`;
  saveLocalDraft(safeKey, code);

  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return;

  const cleanDraftId = safeKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `students/${uid}/drafts/${cleanDraftId}`;
  try {
    await setDoc(doc(db, 'students', uid, 'drafts', cleanDraftId), {
      uid,
      language,
      code: code.slice(0, 25000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
