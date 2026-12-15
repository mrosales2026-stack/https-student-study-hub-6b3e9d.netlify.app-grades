/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LogOut, Menu, User, X } from 'lucide-react';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { AuthModal } from '@/src/components/AuthModal';
import { AppSection, OverviewView } from '@/src/components/OverviewView';
import { MaterialsView } from '@/src/components/MaterialsView';
import { PlannerView } from '@/src/components/PlannerView';
import { ExamPrepView } from '@/src/components/ExamPrepView';
import { ToolsView } from '@/src/components/ToolsView';
import { AccountView } from '@/src/components/AccountView';
import { useStudyData } from '@/src/hooks/useStudyData';

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'materials', label: 'Materials' },
  { id: 'planner', label: 'Planner' },
  { id: 'prep', label: 'Exam Prep' },
  { id: 'tools', label: 'Tools' },
];

function StudyHubShell() {
  const { user, profile, authReady, openAuthModal, logout } = useAuth();
  const [section, setSection] = useState<AppSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    tasks,
    notes,
    sessions,
    progressMap,
    transcripts,
    loading,
    addTask,
    updateTaskStatus,
    deleteTask,
    addNote,
    deleteNote,
    logStudySession,
    toggleProgress,
    saveTranscriptSemester,
    deleteTranscriptSemester,
    seedStarterPlan,
  } = useStudyData();

  const handleNav = (next: AppSection) => {
    setSection(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('overview')}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            StudyHub
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-blue-700 border-blue-700 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Auth / Account Action */}
          <div className="flex items-center gap-3 shrink-0">
            {!authReady ? (
              <div className="w-28 h-9 bg-slate-100 rounded-lg animate-pulse" />
            ) : user ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('account')}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    section === 'account'
                      ? 'bg-blue-50 border-blue-200 text-blue-800'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={profile?.displayName || 'Student'}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                  <span className="max-w-[130px] truncate">
                    {profile?.displayName || user.displayName || 'Account'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign in with Gmail
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`block w-full text-left px-3 py-2 text-sm font-medium rounded-lg ${
                  section === item.id
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav('account')}
                    className="flex-1 text-left px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg truncate"
                  >
                    Account ({profile?.displayName || user.email})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 rounded-lg"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex w-full gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      openAuthModal('signup');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg"
                  >
                    Sign up with Gmail
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      openAuthModal('login');
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
                  >
                    Log in
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {section === 'overview' && (
          <OverviewView
            onNavigate={handleNav}
            tasks={tasks}
            notes={notes}
            sessions={sessions}
            progressMap={progressMap}
            transcripts={transcripts}
            onToggleTaskStatus={updateTaskStatus}
            onSeedStarterPlan={seedStarterPlan}
          />
        )}

        {section === 'materials' && (
          <MaterialsView
            progressMap={progressMap}
            notes={notes}
            onToggleProgress={toggleProgress}
            onAddNote={addNote}
            onDeleteNote={deleteNote}
          />
        )}

        {section === 'planner' && (
          <PlannerView
            tasks={tasks}
            loading={loading}
            onAddTask={addTask}
            onUpdateTaskStatus={updateTaskStatus}
            onDeleteTask={deleteTask}
            onSeedStarterPlan={seedStarterPlan}
          />
        )}

        {section === 'prep' && (
          <ExamPrepView progressMap={progressMap} onToggleProgress={toggleProgress} />
        )}

        {section === 'tools' && (
          <ToolsView
            sessions={sessions}
            transcripts={transcripts}
            onLogSession={logStudySession}
            onSaveTranscript={saveTranscriptSemester}
            onDeleteTranscript={deleteTranscriptSemester}
          />
        )}

        {section === 'account' && <AccountView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>Student Study Hub · Academic Companion & Exam Preparation</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNav('materials')}
              className="hover:text-slate-900"
            >
              Materials
            </button>
            <button
              type="button"
              onClick={() => handleNav('planner')}
              className="hover:text-slate-900"
            >
              Study Planner
            </button>
            <button
              type="button"
              onClick={() => handleNav('tools')}
              className="hover:text-slate-900"
            >
              CGPA & Timer
            </button>
          </div>
        </div>
      </footer>

      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StudyHubShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
