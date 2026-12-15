import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Sparkles,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { EXAM_QUESTIONS, STUDY_MATERIALS } from '@/src/data/curriculum';
import { LearningProgress, StudyNote, StudySession, StudyTask, CgpaSemesterRecord } from '@/src/hooks/useStudyData';

export type AppSection = 'overview' | 'materials' | 'planner' | 'prep' | 'tools' | 'account';

interface OverviewViewProps {
  onNavigate: (section: AppSection) => void;
  tasks: StudyTask[];
  notes: StudyNote[];
  sessions: StudySession[];
  progressMap: Record<string, LearningProgress>;
  transcripts: CgpaSemesterRecord[];
  onToggleTaskStatus: (taskId: string, nextStatus: 'todo' | 'completed') => Promise<void>;
  onSeedStarterPlan: () => Promise<void>;
}

export function OverviewView({
  onNavigate,
  tasks,
  notes,
  sessions,
  progressMap,
  transcripts,
  onToggleTaskStatus,
  onSeedStarterPlan,
}: OverviewViewProps) {
  const { user, profile, isNewRegistration, dismissWelcomeBanner, openAuthModal } = useAuth();
  const [seeding, setSeeding] = React.useState(false);

  const totalFocusMinutes = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const goalMinutes = profile?.dailyGoalMinutes || 120;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const masteredCount = Object.values(progressMap).filter((p) => p.mastered).length;
  const totalCuratedItems = STUDY_MATERIALS.length + EXAM_QUESTIONS.length;

  const cumulativeGpa = React.useMemo(() => {
    if (transcripts.length === 0) return '—';
    const totalCreds = transcripts.reduce((sum, t) => sum + (t.totalCredits || 0), 0);
    if (totalCreds === 0) return '—';
    const weighted = transcripts.reduce((sum, t) => sum + t.gpa * t.totalCredits, 0);
    return (weighted / totalCreds).toFixed(2);
  }, [transcripts]);

  const handleLoadStarter = async () => {
    setSeeding(true);
    try {
      await onSeedStarterPlan();
    } finally {
      setSeeding(false);
    }
  };

  if (!user) {
    return (
      <div className="space-y-10">
        {/* Hero Split */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700 tracking-wide mb-3">
                Student Study Hub · Academic Companion
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-slate-900 leading-[1.15] tracking-tight headline-balance">
                Organize coursework, master core CS concepts, and track every semester.
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                Access structured study guides for DSA, C++, Python, DBMS, AI & ML, and Engineering
                Math. Register directly with your Gmail account to sync your study planner, focus
                sessions, exam prep progress, and CGPA transcripts across devices.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span>Sign up with Gmail</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>Log in</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse Study Materials</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            <img
              src="/src/assets/images/hero_study_workspace_1797355331095.jpg"
              alt="Sunlit university library desk with engineering notebook and laptop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* 4-column Feature Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <button
            type="button"
            onClick={() => onNavigate('materials')}
            className="p-6 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Curriculum Library</span>
              <BookOpen className="w-4 h-4 text-blue-700" />
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {STUDY_MATERIALS.length} Guides
            </p>
            <p className="text-xs text-slate-600 mt-1">
              DSA · C++ · Python · DBMS · AI/ML · Math
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="p-6 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Study Planner</span>
              <CalendarCheck className="w-4 h-4 text-blue-700" />
            </div>
            <p className="text-2xl font-bold text-slate-900">Cloud Synced</p>
            <p className="text-xs text-slate-600 mt-1">
              Priorities, due dates & personal notes
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('prep')}
            className="p-6 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Exam & Interview Prep</span>
              <GraduationCap className="w-4 h-4 text-blue-700" />
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {EXAM_QUESTIONS.length} Prompts
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Hints, model answers & mastery tracking
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="p-6 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Student Utilities</span>
              <Clock className="w-4 h-4 text-blue-700" />
            </div>
            <p className="text-2xl font-bold text-slate-900">3 Built-In Tools</p>
            <p className="text-xs text-slate-600 mt-1">
              Focus Timer · CGPA · Percentage Converter
            </p>
          </button>
        </section>

        {/* Featured Guides Preview */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Featured Study Guides</h2>
            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="text-sm font-medium text-blue-700 hover:text-blue-800 inline-flex items-center gap-1"
            >
              <span>View all guides</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STUDY_MATERIALS.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('materials')}
                className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col"
              >
                {item.imageUrl && (
                  <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-medium text-blue-700">{item.subjectLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTime}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {item.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {isNewRegistration && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                New Gmail account registered successfully
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Welcome to Student Study Hub, {profile?.displayName || user.displayName}. Your
                personal workspace is synced via Firebase.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Complete Profile
            </button>
            <button
              type="button"
              onClick={dismissWelcomeBanner}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {profile?.major || 'Academic Workspace'} · {profile?.semester || 'Active Term'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Welcome back, {profile?.displayName || user.displayName || 'Student'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Start Focus Timer
          </button>
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Open Planner
          </button>
        </div>
      </div>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Focus Time Logged</p>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {totalFocusMinutes} min
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Daily target: {goalMinutes} min
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Planner Tasks</p>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {completedTasks} / {tasks.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Completed assignments & topics</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Curriculum Mastery</p>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {masteredCount} / {totalCuratedItems}
          </p>
          <p className="text-xs text-slate-500 mt-1">Guides & exam questions mastered</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Saved CGPA</p>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{cumulativeGpa}</p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Across {transcripts.length} saved term{transcripts.length === 1 ? '' : 's'}
          </p>
        </div>
      </section>

      {/* Main Split: Active Tasks + Quick Notes & Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Study Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Your active tasks synced from Cloud Firestore
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Manage all
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-800">No study tasks scheduled yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Add your own assignments in the Study Planner or load a curated starter schedule for
                CS & engineering prep.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleLoadStarter}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {seeding ? 'Loading Plan...' : 'Load Sample Study Plan'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('planner')}
                  className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Create Custom Task
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tasks.slice(0, 5).map((task) => {
                const isDone = task.status === 'completed';
                return (
                  <li key={task.id} className="py-3.5 flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onToggleTaskStatus(task.id, isDone ? 'todo' : 'completed')}
                      className="flex items-start gap-3 text-left group flex-1 min-w-0"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            isDone ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {task.subject}
                          {task.dueDate ? ` · Due ${task.dueDate}` : ''}
                          {' · '}
                          <span
                            className={
                              task.priority === 'high'
                                ? 'text-red-700 font-medium'
                                : task.priority === 'medium'
                                ? 'text-amber-700 font-medium'
                                : 'text-slate-500'
                            }
                          >
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
                          </span>
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Recent Study Notes</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Personal summaries attached to subjects
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Open Library
              </button>
            </div>

            {notes.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600">No personal notes saved yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('materials')}
                  className="mt-3 text-xs font-semibold text-blue-700 hover:underline"
                >
                  Open a study guide to write your first note
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notes.slice(0, 4).map((note) => (
                  <li key={note.id} className="py-3">
                    <p className="text-sm font-medium text-slate-900 truncate">{note.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{note.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Recent focus sessions: {sessions.length}</span>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="font-semibold text-blue-700 hover:text-blue-800"
            >
              Log a session
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
