import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Clock,
  Award,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ArrowLeft,
  Play,
  Loader2,
  HelpCircle,
  BarChart2,
} from 'lucide-react';

const QuizDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await api.get(`/quizzes/${id}`);
        if (res.data.success) {
          setQuiz(res.data.quiz);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error loading quiz details.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  const handleStartAttempt = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/quizzes/${id}` } } });
      return;
    }

    setStarting(true);
    setError('');

    try {
      const res = await api.post('/attempts/start', { quizId: id });
      if (res.data.success) {
        // Pass the quiz and questions via state or let attempt page load it
        navigate(`/attempts/${res.data.attempt._id}/take`, {
          state: {
            attempt: res.data.attempt,
            quiz: res.data.quiz,
            questions: res.data.questions,
          },
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start quiz attempt.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-slate-400 text-sm">Loading quiz instructions...</p>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="glass-panel p-8 rounded-2xl border border-red-500/30">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Unable to load quiz</h2>
          <p className="text-sm text-slate-400 mb-6">{error || 'Quiz not found.'}</p>
          <Link
            to="/quizzes"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
          >
            Back to All Quizzes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link
        to="/quizzes"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Quizzes</span>
      </Link>

      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Badges */}
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <span className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-brand-500/10 text-brand-400 border border-brand-500/20">
            {quiz.category}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
              quiz.difficulty === 'easy'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : quiz.difficulty === 'hard'
                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            }`}
          >
            {quiz.difficulty} Level
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
          {quiz.title}
        </h1>

        <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
          {quiz.description ||
            'Test your mastery and conceptual understanding in this timed assessment.'}
        </p>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <Clock className="w-4 h-4 text-brand-400" />
              <span>Duration</span>
            </div>
            <div className="text-xl font-bold text-white">{quiz.duration} Minutes</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Total Marks</span>
            </div>
            <div className="text-xl font-bold text-white">{quiz.totalMarks} Points</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <span>Passing Score</span>
            </div>
            <div className="text-xl font-bold text-white">{quiz.passingPercentage || 40}%</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
              <AlertTriangle className="w-4 h-4 text-purple-400" />
              <span>Negative Mark</span>
            </div>
            <div className="text-xl font-bold text-white">
              {quiz.negativeMarking ? `-${quiz.negativeMarksPerQuestion}` : 'None'}
            </div>
          </div>
        </div>

        {/* Examination Guidelines */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 mb-8 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-brand-400" />
            <span>Important Assessment Guidelines</span>
          </h3>

          <ul className="space-y-2 text-xs sm:text-sm text-slate-400 list-disc list-inside leading-relaxed">
            <li>
              Once you click <strong>Start Assessment</strong>, the {quiz.duration}-minute countdown begins immediately.
            </li>
            <li>
              When the timer reaches <strong>00:00</strong>, your responses will be automatically submitted and graded.
            </li>
            <li>You can jump to any question using the question navigator palette.</li>
            <li>
              Your selections are backed up continuously, so page reloads will not lose your progress.
            </li>
            {quiz.negativeMarking ? (
              <li className="text-amber-300 font-medium">
                Caution: Incorrect answers will deduct {quiz.negativeMarksPerQuestion} points each. Unanswered questions do not incur penalties.
              </li>
            ) : (
              <li>There is no penalty for incorrect answers in this quiz.</li>
            )}
          </ul>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs text-slate-500 text-center sm:text-left">
            Ready to begin? Ensure you have a stable connection.
          </div>

          <button
            onClick={handleStartAttempt}
            disabled={starting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50"
          >
            {starting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Initializing Attempt...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Start Assessment Now</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizDetail;
