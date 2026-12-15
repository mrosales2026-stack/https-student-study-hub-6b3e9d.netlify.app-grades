import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  Clock,
  Pause,
  Percent,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CgpaCourseItem, CgpaSemesterRecord, StudySession } from '@/src/hooks/useStudyData';
import { useAuth } from '@/src/contexts/AuthContext';
import { VALIDATION_LIMITS } from '@/src/lib/validation';

interface ToolsViewProps {
  sessions: StudySession[];
  transcripts: CgpaSemesterRecord[];
  onLogSession: (input: {
    subject: string;
    durationMinutes: number;
    mode: 'focus' | 'deep_work' | 'break';
  }) => Promise<void>;
  onSaveTranscript: (input: {
    semesterName: string;
    scale: 4 | 10;
    courses: CgpaCourseItem[];
    totalCredits: number;
    gpa: number;
  }) => Promise<void>;
  onDeleteTranscript: (semesterId: string) => Promise<void>;
}

const TIMER_PRESETS = [
  { id: 'focus', label: '25m Focus', minutes: 25 },
  { id: 'deep_work', label: '50m Deep Work', minutes: 50 },
  { id: 'break', label: '5m Break', minutes: 5 },
] as const;

export function ToolsView({
  sessions,
  transcripts,
  onLogSession,
  onSaveTranscript,
  onDeleteTranscript,
}: ToolsViewProps) {
  const { user, openAuthModal } = useAuth();
  const [activeTool, setActiveTool] = useState<'timer' | 'cgpa' | 'percentage'>('timer');

  // --- Timer State ---
  const [mode, setMode] = useState<'focus' | 'deep_work' | 'break'>('focus');
  const [timerSubject, setTimerSubject] = useState('DSA');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loggingSession, setLoggingSession] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  const presetMinutes = TIMER_PRESETS.find((p) => p.id === mode)?.minutes || 25;

  const playChime = () => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Ignore audio autoplay constraints
    }
  };

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime();
          if (user) {
            onLogSession({
              subject: timerSubject,
              durationMinutes: presetMinutes,
              mode,
            });
            setSessionNotice(`Logged ${presetMinutes} min ${timerSubject} session to cloud.`);
          } else {
            setSessionNotice('Timer finished. Sign in with Gmail to save study logs.');
          }
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running, mode, timerSubject, presetMinutes, user, onLogSession]);

  const handleModeSelect = (nextMode: 'focus' | 'deep_work' | 'break') => {
    const mins = TIMER_PRESETS.find((p) => p.id === nextMode)?.minutes || 25;
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(mins * 60);
    setSessionNotice(null);
  };

  const handleManualLog = async () => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    const elapsedMinutes = Math.max(
      1,
      Math.round((presetMinutes * 60 - secondsLeft) / 60) || presetMinutes
    );
    setLoggingSession(true);
    try {
      await onLogSession({
        subject: timerSubject,
        durationMinutes: elapsedMinutes,
        mode,
      });
      setSessionNotice(`Logged ${elapsedMinutes} min of ${timerSubject} to your study log.`);
    } finally {
      setLoggingSession(false);
    }
  };

  const formattedClock = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  // --- CGPA Calculator State ---
  const [scale, setScale] = useState<4 | 10>(10);
  const [semesterName, setSemesterName] = useState('Semester 4');
  const [courses, setCourses] = useState<CgpaCourseItem[]>([
    { name: 'Data Structures & Algorithms', credits: 4, gradePoint: 9 },
    { name: 'Database Management Systems', credits: 4, gradePoint: 9 },
    { name: 'Engineering Mathematics III', credits: 3, gradePoint: 8 },
  ]);
  const [savingCgpa, setSavingCgpa] = useState(false);

  const cgpaSummary = useMemo(() => {
    const totalCredits = courses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
    const weighted = courses.reduce(
      (sum, c) => sum + (Number(c.credits) || 0) * (Number(c.gradePoint) || 0),
      0
    );
    const gpa = totalCredits > 0 ? weighted / totalCredits : 0;
    return { totalCredits, gpa: Number(gpa.toFixed(2)) };
  }, [courses]);

  const cumulativeAllTerms = useMemo(() => {
    const totalCredits = transcripts.reduce((sum, t) => sum + t.totalCredits, 0);
    if (totalCredits === 0) return '0.00';
    const weighted = transcripts.reduce((sum, t) => sum + t.gpa * t.totalCredits, 0);
    return (weighted / totalCredits).toFixed(2);
  }, [transcripts]);

  const handleAddCourse = () => {
    if (courses.length >= VALIDATION_LIMITS.coursesMaxItems) return;
    setCourses((prev) => [...prev, { name: '', credits: 3, gradePoint: scale === 10 ? 8 : 3.5 }]);
  };

  const handleSaveCgpa = async () => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    if (!semesterName.trim() || courses.length === 0) return;
    setSavingCgpa(true);
    try {
      await onSaveTranscript({
        semesterName,
        scale,
        courses,
        totalCredits: cgpaSummary.totalCredits,
        gpa: cgpaSummary.gpa,
      });
    } finally {
      setSavingCgpa(false);
    }
  };

  // --- Percentage & Converter State ---
  const [obtainedMarks, setObtainedMarks] = useState('438');
  const [totalMarks, setTotalMarks] = useState('500');
  const [cgpaInput, setCgpaInput] = useState('8.6');
  const [converterScale, setConverterScale] = useState<4 | 10>(10);

  const marksPct = useMemo(() => {
    const obt = Number(obtainedMarks);
    const tot = Number(totalMarks);
    if (!Number.isFinite(obt) || !Number.isFinite(tot) || tot <= 0) return '0.00';
    return ((obt / tot) * 100).toFixed(2);
  }, [obtainedMarks, totalMarks]);

  const convertedPct = useMemo(() => {
    const val = Number(cgpaInput);
    if (!Number.isFinite(val) || val < 0) return '0.00';
    if (converterScale === 10) {
      return Math.min(100, val * 9.5).toFixed(2);
    }
    return Math.min(100, (val / 4) * 100).toFixed(2);
  }, [cgpaInput, converterScale]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Tools</h1>
          <p className="text-sm text-slate-600 mt-1">
            Focus timer with cloud session logging, SGPA/CGPA transcript calculator, and percentage
            converters.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveTool('timer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTool === 'timer'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Study Timer</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('cgpa')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTool === 'cgpa'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>CGPA Calculator</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('percentage')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTool === 'percentage'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Percentage Converter</span>
          </button>
        </div>
      </div>

      {/* TOOL 1: FOCUS TIMER */}
      {activeTool === 'timer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col items-center text-center">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-8">
              {TIMER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleModeSelect(preset.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    mode === preset.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="font-mono text-6xl sm:text-7xl font-bold text-slate-900 tracking-tight tabular-nums">
              {formattedClock}
            </div>

            <div className="mt-6 flex items-center gap-3">
              <label htmlFor="timer-subject" className="text-xs font-medium text-slate-500">
                Active Subject
              </label>
              <select
                id="timer-subject"
                value={timerSubject}
                onChange={(e) => setTimerSubject(e.target.value)}
                className="px-3 py-1.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {['DSA', 'C++', 'Python', 'DBMS', 'AI & ML', 'Eng. Math', 'General'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSessionNotice(null);
                  setRunning((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{running ? 'Pause' : 'Start Focus'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(presetMinutes * 60);
                  setSessionNotice(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                disabled={loggingSession}
                onClick={handleManualLog}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{loggingSession ? 'Logging...' : 'Log Session'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-label={soundEnabled ? 'Mute timer chime' : 'Enable timer chime'}
                className="p-2.5 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            {sessionNotice && (
              <p className="mt-5 text-xs font-medium text-emerald-700">{sessionNotice}</p>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              Logged Study Sessions
            </h2>
            {!user ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-700">
                  Sign in with Gmail to keep a permanent log of your focus blocks.
                </p>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Sign up with Gmail
                </button>
              </div>
            ) : sessions.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No study sessions logged yet. Complete or log a block to record your focus hours.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {sessions.slice(0, 8).map((s) => (
                  <li key={s.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{s.subject}</p>
                      <p className="text-xs text-slate-500">
                        {s.mode === 'deep_work'
                          ? 'Deep Work'
                          : s.mode === 'break'
                          ? 'Break'
                          : 'Focus'}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {s.durationMinutes} min
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TOOL 2: CGPA CALCULATOR */}
      {activeTool === 'cgpa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.semesterNameMax}
                  value={semesterName}
                  onChange={(e) => setSemesterName(e.target.value)}
                  aria-label="Semester name"
                  className="px-3 py-1.5 text-sm font-semibold bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setScale(10)}
                    className={`px-2.5 py-1 text-xs font-medium rounded ${
                      scale === 10 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    10.0 Scale
                  </button>
                  <button
                    type="button"
                    onClick={() => setScale(4)}
                    className={`px-2.5 py-1 text-xs font-medium rounded ${
                      scale === 4 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    4.0 Scale
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-500 block">Calculated SGPA</span>
                <span className="text-2xl font-bold text-blue-700 font-mono tabular-nums">
                  {cgpaSummary.gpa.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-12 gap-2 text-xs font-medium text-slate-500 px-1">
                <span className="col-span-6">Course Name</span>
                <span className="col-span-2">Credits</span>
                <span className="col-span-3">Grade Point (0–{scale})</span>
                <span className="col-span-1" />
              </div>

              {courses.map((course, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    maxLength={VALIDATION_LIMITS.courseNameMax}
                    value={course.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCourses((prev) =>
                        prev.map((c, idx) => (idx === index ? { ...c, name: val } : c))
                      );
                    }}
                    placeholder={`Course ${index + 1}`}
                    className="col-span-6 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.5}
                    value={course.credits}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCourses((prev) =>
                        prev.map((c, idx) => (idx === index ? { ...c, credits: val } : c))
                      );
                    }}
                    className="col-span-2 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <input
                    type="number"
                    min={0}
                    max={scale}
                    step={0.1}
                    value={course.gradePoint}
                    onChange={(e) => {
                      const val = Math.min(scale, Math.max(0, Number(e.target.value)));
                      setCourses((prev) =>
                        prev.map((c, idx) => (idx === index ? { ...c, gradePoint: val } : c))
                      );
                    }}
                    className="col-span-3 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setCourses((prev) => prev.filter((_, idx) => idx !== index))}
                    className="col-span-1 p-2 text-slate-400 hover:text-red-700 justify-self-center"
                    aria-label="Remove course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={courses.length >= VALIDATION_LIMITS.coursesMaxItems}
                onClick={handleAddCourse}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Course</span>
              </button>

              <div className="flex items-center gap-4">
                <span className="text-xs text-slate-600 tabular-nums">
                  Total Credits: <strong>{cgpaSummary.totalCredits}</strong>
                </span>
                <button
                  type="button"
                  disabled={savingCgpa}
                  onClick={handleSaveCgpa}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingCgpa ? 'Saving...' : 'Save Semester'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs font-medium text-slate-500">Cumulative CGPA</p>
              <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                {transcripts.length > 0 ? cumulativeAllTerms : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Weighted average across saved semesters
              </p>
            </div>

            {!user ? (
              <div className="py-6 text-center">
                <p className="text-xs text-slate-600 mb-3">
                  Sign in with Gmail to store semester transcripts in your account.
                </p>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Sign up with Gmail
                </button>
              </div>
            ) : transcripts.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                No saved semesters yet. Click &ldquo;Save Semester&rdquo; to track your cumulative
                CGPA.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {transcripts.map((sem) => (
                  <li key={sem.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{sem.semesterName}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {sem.totalCredits} credits · {sem.scale}.0 scale
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                        {sem.gpa.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteTranscript(sem.id)}
                        className="p-1.5 text-slate-400 hover:text-red-700"
                        aria-label={`Delete ${sem.semesterName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TOOL 3: PERCENTAGE CONVERTER */}
      {activeTool === 'percentage' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Marks Percentage Calculator</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Compute aggregate exam percentages instantly
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Marks Obtained
                </label>
                <input
                  type="number"
                  value={obtainedMarks}
                  onChange={(e) => setObtainedMarks(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Total Marks</label>
                <input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
              <span className="text-sm text-slate-600">Resulting Percentage</span>
              <span className="text-3xl font-bold font-mono text-blue-700 tabular-nums">
                {marksPct}%
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  CGPA to Percentage Converter
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Standard CBSE/UGC 9.5x formula or 4.0 linear scale
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setConverterScale(10)}
                  className={`px-2.5 py-1 text-xs font-medium rounded ${
                    converterScale === 10 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  10-pt
                </button>
                <button
                  type="button"
                  onClick={() => setConverterScale(4)}
                  className={`px-2.5 py-1 text-xs font-medium rounded ${
                    converterScale === 4 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  4.0-pt
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Enter CGPA (0–{converterScale})
              </label>
              <input
                type="number"
                step={0.05}
                min={0}
                max={converterScale}
                value={cgpaInput}
                onChange={(e) => setCgpaInput(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
              <span className="text-sm text-slate-600">Equivalent Percentage</span>
              <span className="text-3xl font-bold font-mono text-blue-700 tabular-nums">
                {convertedPct}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
