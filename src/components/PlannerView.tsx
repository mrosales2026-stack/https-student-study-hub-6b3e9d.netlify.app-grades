import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { StudyTask, TaskPriority, TaskStatus } from '@/src/hooks/useStudyData';
import { useAuth } from '@/src/contexts/AuthContext';
import { VALIDATION_LIMITS } from '@/src/lib/validation';

interface PlannerViewProps {
  tasks: StudyTask[];
  loading: boolean;
  onAddTask: (input: {
    title: string;
    subject: string;
    priority: TaskPriority;
    dueDate: string;
    notes: string;
  }) => Promise<void>;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onSeedStarterPlan: () => Promise<void>;
}

const SUBJECT_OPTIONS = ['DSA', 'C++', 'Python', 'DBMS', 'AI & ML', 'Eng. Math', 'General'];

export function PlannerView({
  tasks,
  loading,
  onAddTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onSeedStarterPlan,
}: PlannerViewProps) {
  const { user, openAuthModal } = useAuth();
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [search, setSearch] = useState('');

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('DSA');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tasks, statusFilter, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('signup');
      return;
    }
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onAddTask({ title, subject, priority, dueDate, notes });
      setTitle('');
      setDueDate('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const nextStatusLabel = (status: TaskStatus): TaskStatus => {
    if (status === 'todo') return 'in_progress';
    if (status === 'in_progress') return 'completed';
    return 'todo';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Study Planner</h1>
        <p className="text-sm text-slate-600 mt-1">
          Schedule assignments, lab deadlines, and exam revision blocks with real-time Firestore
          sync.
        </p>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Add Study Task</h2>
          {!user && (
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign up with Gmail to sync tasks</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">Task Title</label>
            <input
              type="text"
              required
              maxLength={VALIDATION_LIMITS.taskTitleMax}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Complete AVL Tree rotations problem set"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <input
            type="text"
            maxLength={VALIDATION_LIMITS.taskNotesMax}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes, chapter numbers, or links..."
            className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? 'Adding...' : 'Add Task'}</span>
          </button>
        </div>
      </form>

      {/* Filters + List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {[
              { id: 'all', label: 'All' },
              { id: 'todo', label: 'To Do' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'completed', label: 'Completed' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id as 'all' | TaskStatus)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tasks..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>
        </div>

        {!user ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Sign in with Gmail to manage your Study Planner
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Your tasks, completion progress, and due dates are stored securely per account in
              Cloud Firestore.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                Sign up with Gmail
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                Log in
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((row) => (
              <div key={row} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {tasks.length === 0 ? 'Your Study Planner is empty' : 'No tasks match this filter'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tasks.length === 0
                ? 'Add your first study goal above or load a 4-task starter curriculum.'
                : 'Switch status filters or clear your search term.'}
            </p>
            {tasks.length === 0 && (
              <button
                type="button"
                onClick={onSeedStarterPlan}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                Load Sample Study Plan
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {filteredTasks.map((task) => {
              const statusText =
                task.status === 'completed'
                  ? 'Completed'
                  : task.status === 'in_progress'
                  ? 'In Progress'
                  : 'To Do';

              return (
                <li
                  key={task.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onUpdateTaskStatus(task.id, nextStatusLabel(task.status))}
                      className="mt-0.5 text-slate-400 hover:text-blue-700 shrink-0"
                      aria-label={`Cycle status for ${task.title}`}
                    >
                      {task.status === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : task.status === 'in_progress' ? (
                        <Clock className="w-5 h-5 text-amber-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          task.status === 'completed'
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="font-medium text-blue-700">{task.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'high'
                              ? 'text-red-700 font-medium'
                              : task.priority === 'medium'
                              ? 'text-amber-700 font-medium'
                              : 'text-slate-600'
                          }
                        >
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
                        </span>
                        {task.dueDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Due {task.dueDate}</span>
                          </>
                        )}
                      </div>
                      {task.notes && (
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{task.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <select
                      value={task.status}
                      onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                      aria-label={`Status for ${task.title}`}
                      className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>

                    <span className="text-xs text-slate-500 hidden md:inline w-20 text-right">
                      {statusText}
                    </span>

                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="p-2 text-slate-400 hover:text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
