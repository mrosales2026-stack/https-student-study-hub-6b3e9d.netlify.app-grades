import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { STUDY_MATERIALS, SUBJECT_FILTERS, StudyMaterial } from '@/src/data/curriculum';
import { LearningProgress, StudyNote } from '@/src/hooks/useStudyData';
import { useAuth } from '@/src/contexts/AuthContext';
import { VALIDATION_LIMITS } from '@/src/lib/validation';

interface MaterialsViewProps {
  progressMap: Record<string, LearningProgress>;
  notes: StudyNote[];
  onToggleProgress: (
    itemId: string,
    itemType: 'material' | 'question',
    subjectId: string,
    field: 'bookmarked' | 'mastered'
  ) => Promise<void>;
  onAddNote: (input: { subjectId: string; title: string; content: string }) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

export function MaterialsView({
  progressMap,
  notes,
  onToggleProgress,
  onAddNote,
  onDeleteNote,
}: MaterialsViewProps) {
  const { user, openAuthModal } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterial | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const filteredMaterials = useMemo(() => {
    return STUDY_MATERIALS.filter((item) => {
      if (selectedSubject !== 'all' && item.subjectId !== selectedSubject) return false;
      if (bookmarkedOnly && !progressMap[item.id]?.bookmarked) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.subjectLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedSubject, bookmarkedOnly, searchQuery, progressMap]);

  const handleProgressAction = async (
    material: StudyMaterial,
    field: 'bookmarked' | 'mastered'
  ) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    await onToggleProgress(material.id, 'material', material.subjectId, field);
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('signup');
      return;
    }
    if (!activeMaterial || !noteTitle.trim() || !noteContent.trim()) return;
    setSavingNote(true);
    try {
      await onAddNote({
        subjectId: activeMaterial.subjectId,
        title: noteTitle,
        content: noteContent,
      });
      setNoteTitle('');
      setNoteContent('');
    } finally {
      setSavingNote(false);
    }
  };

  const subjectNotes = activeMaterial
    ? notes.filter((n) => n.subjectId === activeMaterial.subjectId)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Study Materials & Notes</h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured core engineering & computer science guides with complexity tables and personal
            cloud notes.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {SUBJECT_FILTERS.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => setSelectedSubject(subj.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedSubject === subj.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {subj.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics or formulas..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              bookmarkedOnly
                ? 'bg-blue-50 border-blue-200 text-blue-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bookmarked</span>
          </button>
        </div>
      </div>

      {/* Material Grid */}
      {filteredMaterials.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-sm font-semibold text-slate-900">No study guides match your filter</p>
          <p className="text-xs text-slate-500 mt-1">
            Clear your search query or switch back to All Subjects.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedSubject('all');
              setSearchQuery('');
              setBookmarkedOnly(false);
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((material) => {
            const prog = progressMap[material.id];
            const isBookmarked = Boolean(prog?.bookmarked);
            const isMastered = Boolean(prog?.mastered);

            return (
              <article
                key={material.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  {material.imageUrl && (
                    <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                      <img
                        src={material.imageUrl}
                        alt={material.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-medium text-blue-700 truncate">
                          {material.subjectLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0">{material.readTime}</span>
                      </div>
                      <span className="shrink-0">{material.difficulty}</span>
                    </div>

                    <h2 className="text-lg font-semibold text-slate-900 leading-snug mb-2">
                      {material.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{material.summary}</p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveMaterial(material)}
                    className="text-sm font-semibold text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap"
                  >
                    Open Guide
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleProgressAction(material, 'bookmarked')}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark guide'}
                      className={`p-2 rounded-lg border transition-colors ${
                        isBookmarked
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProgressAction(material, 'mastered')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        isMastered
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isMastered ? 'Mastered' : 'Mark Done'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Slide-over / Modal Study Guide Reader */}
      {activeMaterial && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-reader-title"
        >
          <div className="bg-white w-full max-w-3xl h-full overflow-y-auto border-l border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  {activeMaterial.subjectLabel} · {activeMaterial.difficulty} ·{' '}
                  {activeMaterial.readTime}
                </p>
                <h2 id="guide-reader-title" className="text-2xl font-bold text-slate-900 mt-1">
                  {activeMaterial.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveMaterial(null)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                aria-label="Close study guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{activeMaterial.summary}</p>

            {/* Key Takeaways */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Core Concepts</h3>
              <ul className="space-y-2.5">
                {activeMaterial.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Formulas & Complexity Table */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Complexity & Formula Sheet
              </h3>
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                {activeMaterial.formulasOrComplexity.map((row) => (
                  <div
                    key={row.label}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                  >
                    <span className="font-medium text-slate-800">{row.label}</span>
                    <code className="text-xs font-mono text-blue-800 bg-blue-50 px-2 py-1 rounded">
                      {row.value}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            {/* Code Example */}
            {activeMaterial.codeExample && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {activeMaterial.codeExample.caption}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCode(activeMaterial.id, activeMaterial.codeExample!.code)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    {copiedId === activeMaterial.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy snippet</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{activeMaterial.codeExample.code}</code>
                </pre>
              </div>
            )}

            {/* Personal Subject Notes */}
            <div className="pt-6 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">
                  Personal Notes ({subjectNotes.length})
                </h3>
                {!user && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="text-xs font-semibold text-blue-700 hover:underline"
                  >
                    Sign up with Gmail to save notes
                  </button>
                )}
              </div>

              <form onSubmit={handleCreateNote} className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  maxLength={VALIDATION_LIMITS.noteTitleMax}
                  placeholder="Note heading (e.g., Midterm theorem proof)"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <textarea
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  maxLength={VALIDATION_LIMITS.noteContentMax}
                  placeholder="Write your formula summary, edge cases, or revision cues..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingNote || !noteTitle.trim() || !noteContent.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{savingNote ? 'Saving...' : 'Save Note to Cloud'}</span>
                  </button>
                </div>
              </form>

              {subjectNotes.length > 0 && (
                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {subjectNotes.map((note) => (
                    <li key={note.id} className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                        <p className="text-xs text-slate-600 mt-1 whitespace-pre-line leading-relaxed">
                          {note.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors shrink-0"
                        aria-label="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
