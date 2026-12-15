import React, { useState } from 'react';
import { X, ShieldCheck, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';

export function AuthModal() {
  const {
    authModalMode,
    closeAuthModal,
    openAuthModal,
    signUpWithGmail,
    loginWithGmail,
    authBusy,
    authError,
  } = useAuth();

  const [tab, setTab] = useState<'signup' | 'login'>(authModalMode || 'signup');

  React.useEffect(() => {
    if (authModalMode) {
      setTab(authModalMode);
    }
  }, [authModalMode]);

  if (!authModalMode) return null;

  const isSignUp = tab === 'signup';

  const handleContinueWithGmail = async () => {
    if (isSignUp) {
      await signUpWithGmail();
    } else {
      await loginWithGmail();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 sm:p-8 relative">
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="Close authentication modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                openAuthModal('signup');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                isSignUp
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              New Student Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('login');
                openAuthModal('login');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !isSignUp
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Existing Log In
            </button>
          </div>

          <h2 id="auth-modal-title" className="text-xl font-bold text-slate-900 headline-balance">
            {isSignUp ? 'Create your StudyHub account with Gmail' : 'Log in to your StudyHub account'}
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {isSignUp
              ? 'Register directly using your Google / Gmail address to sync your study planner, notes, focus sessions, and CGPA transcripts.'
              : 'Sign in with your registered Gmail account to restore your saved tasks, exam prep mastery, and study logs.'}
          </p>
        </div>

        {authError && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={authBusy}
          onClick={handleContinueWithGmail}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
        >
          {authBusy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting to Google...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{isSignUp ? 'Sign up with Gmail' : 'Log in with Gmail'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="mt-6 pt-5 border-t border-slate-200 flex items-start gap-2.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Secured via Firebase Authentication. Your Gmail identity is verified and your study
            records are stored privately under your account.
          </p>
        </div>
      </div>
    </div>
  );
}
