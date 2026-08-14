import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import {
  Clock,
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Send,
  Loader2,
  HelpCircle,
  Layers,
  X,
} from 'lucide-react';

const QuizAttempt = () => {
  const { id: attemptId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attempt, setAttempt] = useState(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: [selectedAnswers] }
  const [markedForReview, setMarkedForReview] = useState(new Set()); // Set of questionIds
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [autoSubmittedTriggered, setAutoSubmittedTriggered] = useState(false);

  const timerRef = useRef(null);

  // Initialize or fetch attempt & questions
  useEffect(() => {
    const initAttempt = async () => {
      try {
        // If passed through navigation state, utilize it
        if (location.state?.attempt && location.state?.questions) {
          setAttempt(location.state.attempt);
          setQuiz(location.state.quiz);
          setQuestions(location.state.questions);

          // Calculate remaining seconds
          const expiryTime = new Date(location.state.attempt.expiresAt).getTime();
          const now = Date.now();
          const remaining = Math.max(0, Math.floor((expiryTime - now) / 1000));
          setTimeLeft(remaining);

          // Recover local storage draft if available
          const savedDraft = localStorage.getItem(`quiz_draft_${attemptId}`);
          if (savedDraft) {
            try {
              const parsed = JSON.parse(savedDraft);
              if (parsed.answers) setAnswers(parsed.answers);
              if (parsed.marked) setMarkedForReview(new Set(parsed.marked));
            } catch (e) {
              console.error('Failed to parse draft', e);
            }
          }

          setLoading(false);
          return;
        }

        // Otherwise fetch attempt or handle resume
        // If direct navigation, redirect back to quiz list to start cleanly
        navigate('/quizzes', { replace: true });
      } catch (err) {
        console.error('Error initializing attempt:', err);
        navigate('/quizzes');
      }
    };

    initAttempt();
  }, [attemptId]);

  // Persist answers to localStorage on change
  useEffect(() => {
    if (!loading && attemptId) {
      localStorage.setItem(
        `quiz_draft_${attemptId}`,
        JSON.stringify({
          answers,
          marked: Array.from(markedForReview),
        })
      );
    }
  }, [answers, markedForReview, attemptId, loading]);

  // Countdown Timer Engine
  useEffect(() => {
    if (loading || timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [loading, timeLeft]);

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Selection handlers
  const handleSingleSelect = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: [option],
    }));
  };

  const handleMultipleSelect = (questionId, option) => {
    setAnswers((prev) => {
      const current = prev[questionId] || [];
      const exists = current.includes(option);
      const updated = exists ? current.filter((item) => item !== option) : [...current, option];
      return {
        ...prev,
        [questionId]: updated,
      };
    });
  };

  const handleClearResponse = (questionId) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedForReview((prev) => {
      const copy = new Set(prev);
      if (copy.has(questionId)) {
        copy.delete(questionId);
      } else {
        copy.add(questionId);
      }
      return copy;
    });
  };

  // Submit attempt to backend
  const executeSubmission = async (isAuto = false) => {
    if (submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const payloadAnswers = Object.entries(answers).map(([qId, selected]) => ({
        questionId: qId,
        selectedAnswers: selected,
      }));

      const res = await api.post(`/attempts/${attemptId}/submit`, {
        answers: payloadAnswers,
        autoSubmitted: isAuto,
      });

      // Clear draft storage
      localStorage.removeItem(`quiz_draft_${attemptId}`);

      if (res.data.success) {
        navigate(`/attempts/${attemptId}/result`, {
          replace: true,
          state: { isAutoSubmitted: isAuto },
        });
      }
    } catch (err) {
      console.error('Submission failed:', err);
      alert(err.response?.data?.message || 'Error submitting assessment. Please retry.');
      setSubmitting(false);
    }
  };

  const handleAutoSubmit = () => {
    if (!autoSubmittedTriggered) {
      setAutoSubmittedTriggered(true);
      executeSubmission(true);
    }
  };

  if (loading || !questions.length) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">Preparing assessment environment...</p>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const currentSelected = answers[currentQ._id] || [];
  const isMarked = markedForReview.has(currentQ._id);

  // Statistics for summary modal
  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] && answers[k].length > 0
  ).length;
  const unansweredCount = questions.length - answeredCount;
  const markedCount = markedForReview.size;

  const isLowTime = timeLeft < 120; // less than 2 mins

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Sticky Top Assessment Bar */}
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-800 bg-slate-950/90 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Quiz Title */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white line-clamp-1">{quiz?.title}</h2>
              <span className="text-[11px] text-slate-400 font-medium">
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>
          </div>

          {/* Timer & Submit Header Trigger */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Timer Badge */}
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm sm:text-base font-bold border transition-all ${
                isLowTime
                  ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse-fast shadow-lg shadow-red-500/25'
                  : 'bg-slate-900 border-slate-800 text-slate-100'
              }`}
            >
              <Clock className={`w-4 h-4 ${isLowTime ? 'text-red-400' : 'text-brand-400'}`} />
              <span>{formatTime(timeLeft)}</span>
            </div>

            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
            >
              <span>Submit</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Assessment Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        {/* Left / Main Question Area */}
        <div className="lg:col-span-8 flex flex-col justify-between glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
          <div>
            {/* Question Header & Marks Pill */}
            <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-800/80">
              <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
                Question {currentIdx + 1}
              </span>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium capitalize">
                  {currentQ.type === 'mcq-single'
                    ? 'Single Choice'
                    : currentQ.type === 'mcq-multiple'
                    ? 'Multiple Selection'
                    : 'True / False'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold">
                  +{currentQ.marks} {currentQ.marks === 1 ? 'Mark' : 'Marks'}
                </span>
              </div>
            </div>

            {/* Question Text */}
            <h3 className="text-lg sm:text-xl font-bold text-white leading-relaxed mb-8">
              {currentQ.questionText}
            </h3>

            {/* Options List */}
            <div className="space-y-3">
              {currentQ.options.map((option, idx) => {
                const isSelected = currentSelected.includes(option);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (currentQ.type === 'mcq-multiple') {
                        handleMultipleSelect(currentQ._id, option);
                      } else {
                        handleSingleSelect(currentQ._id, option);
                      }
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group ${
                      isSelected
                        ? 'bg-brand-500/15 border-brand-500 text-white shadow-md shadow-brand-500/10'
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                          isSelected
                            ? 'bg-brand-500 text-white'
                            : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </div>
                      <span className="text-sm font-medium leading-relaxed">{option}</span>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-brand-500 border-brand-500 text-white'
                          : 'border-slate-700 group-hover:border-slate-500'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Footer for Question */}
          <div className="pt-8 mt-8 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            {/* Quick Actions (Mark / Clear) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleMarkForReview(currentQ._id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  isMarked
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>

              {currentSelected.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleClearResponse(currentQ._id)}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Selection</span>
                </button>
              )}
            </div>

            {/* Navigation Buttons (Prev / Next) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-800 text-slate-300 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/25 transition-all flex items-center gap-1.5"
                >
                  <span>Finish & Submit</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right / Sidebar Question Navigator Palette */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-400" />
              <span>Question Palette</span>
            </h4>

            {/* Status Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 mb-6 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-emerald-500" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-slate-800 border border-slate-700" />
                <span>Unanswered ({unansweredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-amber-500" />
                <span>Marked ({markedCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md ring-2 ring-brand-400 bg-brand-500/30" />
                <span>Current Question</span>
              </div>
            </div>

            {/* Questions Grid Jump */}
            <div className="grid grid-cols-5 gap-2.5">
              {questions.map((q, idx) => {
                const hasAnswer = answers[q._id] && answers[q._id].length > 0;
                const isItemMarked = markedForReview.has(q._id);
                const isCurrent = currentIdx === idx;

                let btnStyle = 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800';

                if (hasAnswer) {
                  btnStyle = 'bg-emerald-600 text-white border-emerald-500 shadow-sm';
                }
                if (isItemMarked) {
                  btnStyle = 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-sm';
                }
                if (isCurrent) {
                  btnStyle += ' ring-2 ring-brand-400 ring-offset-2 ring-offset-slate-950 scale-105';
                }

                return (
                  <button
                    key={q._id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-11 rounded-xl font-bold text-xs border transition-all flex items-center justify-center ${btnStyle}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Summary in Sidebar */}
          <div className="pt-6 mt-6 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              <span>Submit Assessment</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setShowSubmitModal(false)}
              className="absolute top-5 right-5 p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Ready to Submit?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Verify your answered count before final scoring.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div>
                <div className="text-lg font-bold text-emerald-400">{answeredCount}</div>
                <div className="text-[10px] uppercase font-semibold text-slate-400">Answered</div>
              </div>
              <div>
                <div className="text-lg font-bold text-slate-300">{unansweredCount}</div>
                <div className="text-[10px] uppercase font-semibold text-slate-400">Unanswered</div>
              </div>
              <div>
                <div className="text-lg font-bold text-amber-400">{markedCount}</div>
                <div className="text-[10px] uppercase font-semibold text-slate-400">Marked</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold transition-all"
              >
                Continue Quiz
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => executeSubmission(false)}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Confirm & Submit</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizAttempt;
