import blueprint from '@/firebase-blueprint.json';

const entities = blueprint.entities;

export const VALIDATION_LIMITS = {
  displayNameMax: entities.UserProfile.properties.displayName.maxLength,
  photoUrlMax: entities.UserProfile.properties.photoURL.maxLength,
  universityMax: entities.UserProfile.properties.university.maxLength,
  majorMax: entities.UserProfile.properties.major.maxLength,
  semesterMax: entities.UserProfile.properties.semester.maxLength,
  dailyGoalMin: 15,
  dailyGoalMax: 720,
  emailMax: entities.UserPrivateInfo.properties.email.maxLength,
  taskTitleMax: entities.StudyTask.properties.title.maxLength,
  taskSubjectMax: entities.StudyTask.properties.subject.maxLength,
  taskNotesMax: entities.StudyTask.properties.notes.maxLength,
  dueDateMax: entities.StudyTask.properties.dueDate.maxLength,
  noteTitleMax: entities.StudyNote.properties.title.maxLength,
  noteContentMax: entities.StudyNote.properties.content.maxLength,
  sessionDurationMin: 1,
  sessionDurationMax: 480,
  semesterNameMax: entities.CgpaSemester.properties.semesterName.maxLength,
  coursesMaxItems: 15,
  courseNameMax: 80,
  idPattern: new RegExp(entities.UserProfile.properties.uid.pattern),
  dueDatePattern: new RegExp(entities.StudyTask.properties.dueDate.pattern),
} as const;

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidDocumentId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && VALIDATION_LIMITS.idPattern.test(id);
}

export function normalizeDueDate(dateValue: string): string {
  const trimmed = dateValue.trim().slice(0, VALIDATION_LIMITS.dueDateMax);
  return VALIDATION_LIMITS.dueDatePattern.test(trimmed) ? trimmed : '';
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
