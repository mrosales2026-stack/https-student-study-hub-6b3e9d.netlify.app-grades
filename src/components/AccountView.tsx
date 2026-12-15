import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, Mail, Save, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { VALIDATION_LIMITS } from '@/src/lib/validation';

export function AccountView() {
  const { user, profile, privateInfo, logout, updateProfilePreferences, openAuthModal } = useAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [university, setUniversity] = useState(profile?.university || '');
  const [major, setMajor] = useState(profile?.major || '');
  const [semester, setSemester] = useState(profile?.semester || '');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile?.dailyGoalMinutes || 120);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setUniversity(profile.university || '');
      setMajor(profile.major || '');
      setSemester(profile.semester || '');
      setDailyGoalMinutes(profile.dailyGoalMinutes || 120);
    }
  }, [profile]);

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Student Account</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Register directly with your Gmail account or log in to manage your academic profile and
          sync your study data across sessions.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => openAuthModal('signup')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            Sign up with Gmail
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg"
          >
            Log in
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateProfilePreferences({
        displayName,
        university,
        major,
        semester,
        dailyGoalMinutes: Number(dailyGoalMinutes) || 120,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const initials = (profile?.displayName || user.displayName || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account & Academic Profile</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your Firebase Gmail session and personal academic preferences.
        </p>
      </div>

      {/* Gmail Identity Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile?.displayName || 'Student avatar'}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center text-lg">
              {initials}
            </div>
          )}

          <div>
            <h2 className="text-base font-bold text-slate-900">
              {profile?.displayName || user.displayName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {privateInfo?.email || user.email}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                {user.emailVerified ? 'Verified Gmail Account' : 'Gmail Connected'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Provider: {privateInfo?.authProvider || 'google.com'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </section>

      {/* Academic Profile Form */}
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-700" />
            <h2 className="text-base font-semibold text-slate-900">Academic Details</h2>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved to Firestore
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Display Name</label>
            <input
              type="text"
              required
              maxLength={VALIDATION_LIMITS.displayNameMax}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              University / Institution
            </label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.universityMax}
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="e.g., State Institute of Technology"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Major / Discipline
            </label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.majorMax}
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder="e.g., Computer Science & Engineering"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Current Semester</label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.semesterMax}
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              placeholder="e.g., Semester 4"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Daily Focus Goal (minutes)
            </label>
            <input
              type="number"
              min={VALIDATION_LIMITS.dailyGoalMin}
              max={VALIDATION_LIMITS.dailyGoalMax}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="w-full sm:w-48 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
