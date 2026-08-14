import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowLeft,
  BookOpen,
  Info,
  Loader2,
  AlertCircle,
  Filter,
} from 'lucide-react';

const QuizReview = () => {
  const { id: attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'correct' | 'incorrect' | 'skipped'

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const res = await api.get(`/attempts/${attemptId}/result`);
        if (res.data.success) {
          setResult(res.data.result);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error loading review details.');
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">Loading answer review details...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="glass-panel p-8 rounded-2xl border border-red-500/30">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Unable to load review</h2>
          <p className="text-sm text-slate-400 mb-6">{error || 'Review data missing.'}</p>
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

  const reviewItems = result.review || [];

  const filteredItems = reviewItems.filter((item) => {
    const isAnswered = item.selectedAnswers && item.selectedAnswers.length > 0;
    if (filter === 'correct') return item.isCorrect;
    if (filter === 'incorrect') return !item.isCorrect && isAnswered;
    if (filter === 'skipped') return !isAnswered;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to={`/attempts/${attemptId}/result`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Result Summary</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Answer Review & Solutions
          </h1>
          <p className="text-xs text-slate-400">
            {result.quiz?.title} &bull; Final Score: {result.score}/{result.totalMarks} ({result.percentage}%)
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'all' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({reviewItems.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('correct')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'correct' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Correct ({result.correctCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('incorrect')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'incorrect' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Incorrect ({result.incorrectCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('skipped')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'skipped' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Skipped ({result.unattemptedCount})
          </button>
        </div>
      </div>

      {/* Questions Review List */}
      <div className="space-y-6">
        {filteredItems.map((item, index) => {
          const isAnswered = item.selectedAnswers && item.selectedAnswers.length > 0;
          const isCorrect = item.isCorrect;
          const isSkipped = !isAnswered;

          return (
            <div
              key={item.questionId}
              className={`glass-panel rounded-3xl p-6 sm:p-8 border shadow-lg space-y-6 ${
                isCorrect
                  ? 'border-emerald-500/30'
                  : isSkipped
                  ? 'border-slate-800'
                  : 'border-red-500/30'
              }`}
            >
              {/* Question Item Header */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
                    Question #{index + 1}
                  </span>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                      isCorrect
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : isSkipped
                        ? 'bg-slate-800 text-slate-400 border border-slate-700'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct (+{item.marksAwarded})</span>
                      </>
                    ) : isSkipped ? (
                      <>
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Unattempted (0)</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Incorrect ({item.marksAwarded})</span>
                      </>
                    )}
                  </span>
                </div>

                <span className="text-xs text-slate-500 capitalize">
                  {item.type.replace('-', ' ')}
                </span>
              </div>

              {/* Question Text */}
              <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
                {item.questionText}
              </h3>

              {/* Options Breakdown */}
              <div className="space-y-2.5">
                {item.options.map((opt, oIdx) => {
                  const wasSelected = item.selectedAnswers.includes(opt);
                  const isAnswerKey = item.correctAnswers.includes(opt);

                  let optClass = 'bg-slate-900/60 border-slate-800/80 text-slate-400';
                  let badge = null;

                  if (isAnswerKey) {
                    optClass = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200 font-medium';
                    badge = (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                        Correct Answer
                      </span>
                    );
                  } else if (wasSelected && !isAnswerKey) {
                    optClass = 'bg-red-500/15 border-red-500/50 text-red-200';
                    badge = (
                      <span className="px-2 py-0.5 rounded-md bg-red-500/20 text-red-300 text-[10px] font-bold uppercase tracking-wider">
                        Your Choice
                      </span>
                    );
                  }

                  return (
                    <div
                      key={oIdx}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm ${optClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-md bg-slate-800/90 text-slate-400 flex items-center justify-center text-xs font-bold shrink-0">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </div>

                      {badge}
                    </div>
                  );
                })}
              </div>

              {/* Explanation & Rationale Box */}
              {item.explanation && (
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/90 text-xs sm:text-sm text-slate-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-brand-400 font-bold uppercase tracking-wider text-[11px]">
                    <Info className="w-3.5 h-3.5" />
                    <span>Explanation & Reference</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{item.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuizReview;
