import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import api from '../services/api';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Award,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const QuizResult = () => {
  const { id: attemptId } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await api.get(`/attempts/${attemptId}/result`);
        if (res.data.success) {
          setResult(res.data.result);

          // If passed, trigger celebratory confetti
          if (res.data.result.passed) {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#6366f1', '#a855f7', '#22c55e', '#eab308'],
            });
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error loading attempt result.');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">Calculating assessment scores & ranks...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="glass-panel p-8 rounded-2xl border border-red-500/30">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Unable to load result</h2>
          <p className="text-sm text-slate-400 mb-6">{error || 'Result record missing.'}</p>
          <Link
            to="/quizzes"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
          >
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  const formatSeconds = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 animate-slide-up">
      {/* Result Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl relative overflow-hidden text-center">
        {/* Glow ambient */}
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 rounded-full blur-3xl -z-10 ${
            result.passed ? 'bg-emerald-500/15' : 'bg-red-500/10'
          }`}
        />

        {/* Trophy / Status Icon */}
        <div
          className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center shadow-xl mb-5 ${
            result.passed
              ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/25'
              : 'bg-gradient-to-tr from-amber-600 to-red-600 text-white shadow-red-500/25'
          }`}
        >
          {result.passed ? <Trophy className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
        </div>

        <div className="space-y-1 mb-6">
          <span
            className={`inline-block px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
              result.passed
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}
          >
            {result.passed ? 'Passed Assessment' : 'Needs Improvement'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {result.quiz?.title}
          </h1>
          <p className="text-xs text-slate-400">
            Completed on {new Date(result.submittedAt).toLocaleDateString()} at{' '}
            {new Date(result.submittedAt).toLocaleTimeString()}
          </p>
        </div>

        {/* Main Score Display */}
        <div className="max-w-xs mx-auto p-6 rounded-3xl bg-slate-900/90 border border-slate-800 mb-8 shadow-inner">
          <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
            {result.score}{' '}
            <span className="text-xl sm:text-2xl font-normal text-slate-400">
              / {result.totalMarks}
            </span>
          </div>
          <div className="text-sm font-semibold text-brand-400 mt-1.5">
            {result.percentage}% Overall Score
          </div>
        </div>

        {/* Detailed Metrics Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-8 text-left">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold text-white">{result.correctCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Correct</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold text-white">{result.incorrectCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Incorrect</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold text-white">{result.unattemptedCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Skipped</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold text-white">{formatSeconds(result.timeTaken)}</div>
              <div className="text-[11px] text-slate-400 font-medium">Time Taken</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-6 border-t border-slate-800/80">
          <Link
            to={`/attempts/${attemptId}/review`}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>Review Full Answer Sheet</span>
          </Link>

          <Link
            to={`/leaderboard?quizId=${result.quiz?._id}`}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-semibold transition-all flex items-center gap-2"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>View Quiz Leaderboard</span>
          </Link>

          <Link
            to="/quizzes"
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold transition-all flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Browse More Quizzes</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;
