import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  clampNumber,
  isValidDocumentId,
  normalizeDueDate,
  sanitizeString,
  VALIDATION_LIMITS,
} from '@/src/lib/validation';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface StudyTask {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StudyNote {
  id: string;
  ownerId: string;
  subjectId: string;
  title: string;
  content: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StudySession {
  id: string;
  ownerId: string;
  subject: string;
  durationMinutes: number;
  mode: 'focus' | 'deep_work' | 'break';
  completedAt?: Timestamp;
}

export interface LearningProgress {
  id: string;
  ownerId: string;
  itemType: 'material' | 'question';
  subjectId: string;
  bookmarked: boolean;
  mastered: boolean;
  updatedAt?: Timestamp;
}

export interface CgpaCourseItem {
  name: string;
  credits: number;
  gradePoint: number;
}

export interface CgpaSemesterRecord {
  id: string;
  ownerId: string;
  semesterName: string;
  scale: 4 | 10;
  courses: CgpaCourseItem[];
  totalCredits: number;
  gpa: number;
  updatedAt?: Timestamp;
}

function createDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${randomPart}`;
}

export function useStudyData() {
  const { user, authReady } = useAuth();
  const uid = user?.uid;

  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LearningProgress>>({});
  const [transcripts, setTranscripts] = useState<CgpaSemesterRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady || !uid) {
      setTasks([]);
      setNotes([]);
      setSessions([]);
      setProgressMap({});
      setTranscripts([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const tasksPath = `users/${uid}/tasks`;
    const tasksQuery = query(
      collection(db, tasksPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubTasks = onSnapshot(
      tasksQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudyTask, 'id'>),
        }));
        items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setTasks(items);
        setLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, tasksPath)
    );

    const notesPath = `users/${uid}/notes`;
    const notesQuery = query(
      collection(db, notesPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubNotes = onSnapshot(
      notesQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudyNote, 'id'>),
        }));
        items.sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
        setNotes(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, notesPath)
    );

    const sessionsPath = `users/${uid}/studySessions`;
    const sessionsQuery = query(
      collection(db, sessionsPath),
      where('ownerId', '==', uid),
      limit(40)
    );
    const unsubSessions = onSnapshot(
      sessionsQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudySession, 'id'>),
        }));
        items.sort((a, b) => (b.completedAt?.toMillis?.() ?? 0) - (a.completedAt?.toMillis?.() ?? 0));
        setSessions(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, sessionsPath)
    );

    const progressPath = `users/${uid}/progress`;
    const progressQuery = query(
      collection(db, progressPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubProgress = onSnapshot(
      progressQuery,
      (snap) => {
        const next: Record<string, LearningProgress> = {};
        snap.docs.forEach((d) => {
          next[d.id] = { id: d.id, ...(d.data() as Omit<LearningProgress, 'id'>) };
        });
        setProgressMap(next);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, progressPath)
    );

    const transcriptsPath = `users/${uid}/transcripts`;
    const transcriptsQuery = query(
      collection(db, transcriptsPath),
      where('ownerId', '==', uid),
      limit(20)
    );
    const unsubTranscripts = onSnapshot(
      transcriptsQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CgpaSemesterRecord, 'id'>),
        }));
        items.sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
        setTranscripts(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, transcriptsPath)
    );

    return () => {
      unsubTasks();
      unsubNotes();
      unsubSessions();
      unsubProgress();
      unsubTranscripts();
    };
  }, [authReady, uid]);

  const addTask = useCallback(
    async (input: {
      title: string;
      subject: string;
      priority: TaskPriority;
      dueDate: string;
      notes: string;
    }) => {
      if (!uid) return;
      const taskId = createDocId('task');
      const path = `users/${uid}/tasks/${taskId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'tasks', taskId), {
          ownerId: uid,
          title: sanitizeString(input.title, VALIDATION_LIMITS.taskTitleMax) || 'Untitled Study Task',
          subject: sanitizeString(input.subject, VALIDATION_LIMITS.taskSubjectMax) || 'General',
          priority: input.priority,
          status: 'todo',
          dueDate: normalizeDueDate(input.dueDate),
          notes: sanitizeString(input.notes, VALIDATION_LIMITS.taskNotesMax),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const updateTaskStatus = useCallback(
    async (taskId: string, status: TaskStatus) => {
      if (!uid || !isValidDocumentId(taskId)) return;
      const path = `users/${uid}/tasks/${taskId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const updateTaskDetails = useCallback(
    async (
      taskId: string,
      input: {
        title: string;
        subject: string;
        priority: TaskPriority;
        status: TaskStatus;
        dueDate: string;
        notes: string;
      }
    ) => {
      if (!uid || !isValidDocumentId(taskId)) return;
      const path = `users/${uid}/tasks/${taskId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
          title: sanitizeString(input.title, VALIDATION_LIMITS.taskTitleMax) || 'Untitled Study Task',
          subject: sanitizeString(input.subject, VALIDATION_LIMITS.taskSubjectMax) || 'General',
          priority: input.priority,
          status: input.status,
          dueDate: normalizeDueDate(input.dueDate),
          notes: sanitizeString(input.notes, VALIDATION_LIMITS.taskNotesMax),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!uid || !isValidDocumentId(taskId)) return;
      const path = `users/${uid}/tasks/${taskId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'tasks', taskId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const addNote = useCallback(
    async (input: { subjectId: string; title: string; content: string }) => {
      if (!uid) return;
      const noteId = createDocId('note');
      const path = `users/${uid}/notes/${noteId}`;
      const safeSubjectId = isValidDocumentId(input.subjectId) ? input.subjectId : 'general';
      try {
        await setDoc(doc(db, 'users', uid, 'notes', noteId), {
          ownerId: uid,
          subjectId: safeSubjectId,
          title: sanitizeString(input.title, VALIDATION_LIMITS.noteTitleMax) || 'Study Note',
          content: sanitizeString(input.content, VALIDATION_LIMITS.noteContentMax) || '-',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const deleteNote = useCallback(
    async (noteId: string) => {
      if (!uid || !isValidDocumentId(noteId)) return;
      const path = `users/${uid}/notes/${noteId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const logStudySession = useCallback(
    async (input: {
      subject: string;
      durationMinutes: number;
      mode: 'focus' | 'deep_work' | 'break';
    }) => {
      if (!uid) return;
      const sessionId = createDocId('sess');
      const path = `users/${uid}/studySessions/${sessionId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'studySessions', sessionId), {
          ownerId: uid,
          subject: sanitizeString(input.subject, VALIDATION_LIMITS.taskSubjectMax) || 'General',
          durationMinutes: Math.round(
            clampNumber(
              input.durationMinutes,
              VALIDATION_LIMITS.sessionDurationMin,
              VALIDATION_LIMITS.sessionDurationMax
            )
          ),
          mode: input.mode,
          completedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const toggleProgress = useCallback(
    async (
      itemId: string,
      itemType: 'material' | 'question',
      subjectId: string,
      field: 'bookmarked' | 'mastered'
    ) => {
      if (!uid || !isValidDocumentId(itemId)) return;
      const existingItem = progressMap[itemId];
      const path = `users/${uid}/progress/${itemId}`;
      const nextBookmarked =
        field === 'bookmarked' ? !(existingItem?.bookmarked ?? false) : (existingItem?.bookmarked ?? false);
      const nextMastered =
        field === 'mastered' ? !(existingItem?.mastered ?? false) : (existingItem?.mastered ?? false);

      try {
        if (existingItem) {
          await updateDoc(doc(db, 'users', uid, 'progress', itemId), {
            bookmarked: nextBookmarked,
            mastered: nextMastered,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'users', uid, 'progress', itemId), {
            ownerId: uid,
            itemType,
            subjectId: isValidDocumentId(subjectId) ? subjectId : 'general',
            bookmarked: nextBookmarked,
            mastered: nextMastered,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [uid, progressMap]
  );

  const saveTranscriptSemester = useCallback(
    async (input: {
      semesterName: string;
      scale: 4 | 10;
      courses: CgpaCourseItem[];
      totalCredits: number;
      gpa: number;
    }) => {
      if (!uid) return;
      const semId = createDocId('sem');
      const path = `users/${uid}/transcripts/${semId}`;
      const boundedCourses = input.courses
        .slice(0, VALIDATION_LIMITS.coursesMaxItems)
        .map((c) => ({
          name: sanitizeString(c.name, VALIDATION_LIMITS.courseNameMax) || 'Course',
          credits: clampNumber(Number(c.credits) || 0, 0, 20),
          gradePoint: clampNumber(Number(c.gradePoint) || 0, 0, input.scale),
        }));

      try {
        await setDoc(doc(db, 'users', uid, 'transcripts', semId), {
          ownerId: uid,
          semesterName:
            sanitizeString(input.semesterName, VALIDATION_LIMITS.semesterNameMax) || 'Semester',
          scale: input.scale,
          courses: boundedCourses,
          totalCredits: clampNumber(input.totalCredits, 0, 100),
          gpa: clampNumber(input.gpa, 0, 10),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const deleteTranscriptSemester = useCallback(
    async (semesterId: string) => {
      if (!uid || !isValidDocumentId(semesterId)) return;
      const path = `users/${uid}/transcripts/${semesterId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'transcripts', semesterId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const seedStarterPlan = useCallback(async () => {
    if (!uid) return;
    const batch = writeBatch(db);
    const today = new Date();
    const fmt = (offsetDays: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offsetDays);
      return d.toISOString().slice(0, 10);
    };

    const starterTasks = [
      {
        title: 'Revise Dijkstra & Bellman-Ford shortest path proofs',
        subject: 'DSA',
        priority: 'high',
        status: 'todo',
        dueDate: fmt(1),
        notes: 'Focus on negative cycle detection and heap complexity.',
      },
      {
        title: 'Solve 4 B+ Tree indexing & BCNF normalization problems',
        subject: 'DBMS',
        priority: 'high',
        status: 'in_progress',
        dueDate: fmt(2),
        notes: 'Check past semester midterm paper questions 3–6.',
      },
      {
        title: 'Implement RAII smart pointer lab in modern C++20',
        subject: 'C++',
        priority: 'medium',
        status: 'todo',
        dueDate: fmt(4),
        notes: 'Verify move constructor noexcept qualification.',
      },
      {
        title: 'Review Eigenvalue spectral decomposition & Bayes examples',
        subject: 'Eng. Math',
        priority: 'low',
        status: 'completed',
        dueDate: fmt(0),
        notes: 'Completed summary sheet.',
      },
    ] as const;

    starterTasks.forEach((t) => {
      const id = createDocId('task');
      batch.set(doc(db, 'users', uid, 'tasks', id), {
        ownerId: uid,
        ...t,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    const noteId = createDocId('note');
    batch.set(doc(db, 'users', uid, 'notes', noteId), {
      ownerId: uid,
      subjectId: 'dsa',
      title: 'Graph Traversal Quick Checklist',
      content:
        '1. Unweighted shortest path -> BFS\n2. Cycle detection in directed graph -> 3-color DFS\n3. DAG ordering -> Kahn algorithm\n4. Non-negative weighted shortest path -> Dijkstra with min-heap',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/tasks`);
    }
  }, [uid]);

  return {
    tasks,
    notes,
    sessions,
    progressMap,
    transcripts,
    loading,
    addTask,
    updateTaskStatus,
    updateTaskDetails,
    deleteTask,
    addNote,
    deleteNote,
    logStudySession,
    toggleProgress,
    saveTranscriptSemester,
    deleteTranscriptSemester,
    seedStarterPlan,
  };
}
