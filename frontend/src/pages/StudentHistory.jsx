import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  History,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Loader2,
  Layers,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const StudentHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/attempts/history');
        if (res.data.success) {
          setHistory(res.data.attempts);
        }
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">Loading your performance history...</p>
      </div>
    );
  }

  // Calculate summary metrics
  const totalAttempts = history.length;
  const passedCount = history.filter((a) => a.passed).length;
  const avgPercentage =
    totalAttempts > 0
      ? (history.reduce((sum, a) => sum + (a.percentage || 0), 0) / totalAttempts).toFixed(1)
      : 0;

  // Format data for chart (chronological order)
  const chartData = [...history]
    .reverse()
    .map((item, idx) => ({
      index: `#${idx + 1}`,
      name: item.quizId?.title ? item.quizId.title.substring(0, 15) + '...' : `Quiz ${idx + 1}`,
      percentage: item.percentage,
      score: item.score,
      total: item.totalMarks,
      date: new Date(item.submittedAt || item.createdAt).toLocaleDateString(),
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <History className="w-3.5 h-3.5" />
          <span>My Performance History</span>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">Attempt Timeline</h1>
        <p className="text-sm text-slate-400 mt-1">
          Review your past assessment results, score progression, and answer keys.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Completed
            </div>
            <div className="text-2xl font-black text-white mt-1">{totalAttempts} Quizzes</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Average Score
            </div>
            <div className="text-2xl font-black text-brand-400 mt-1">{avgPercentage}%</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Passed Quizzes
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {passedCount} / {totalAttempts}
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Score Progression Chart */}
      {history.length > 1 && (
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-400" />
            <span>Score Progression (%) Over Time</span>
          </h3>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="index" stroke="#64748b" textAnchor="end" fontSize={11} />
                <YAxis stroke="#64748b" domain={[0, 100]} unit="%" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  name="Score %"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#scoreGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Attempts Table */}
      {history.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-slate-500 flex items-center justify-center mx-auto border border-slate-800">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">No Attempt History Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't completed any assessments yet. Start a quiz to track your mastery.
          </p>
          <Link
            to="/quizzes"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-all"
          >
            <span>Browse Quizzes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
          <div className="p-5 border-b border-slate-800 font-bold text-sm text-white">
            Past Submissions
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Quiz Title</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Score</th>
                  <th className="px-6 py-3.5">Percentage</th>
                  <th className="px-6 py-3.5">Outcome</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {history.map((attempt) => (
                  <tr key={attempt._id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white">
                      {attempt.quizId?.title || 'Untitled Assessment'}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]">
                        {attempt.quizId?.category || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-200">
                      {attempt.score} / {attempt.totalMarks}
                    </td>
                    <td className="px-6 py-4 font-semibold text-brand-400">
                      {attempt.percentage}%
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          attempt.passed
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {attempt.passed ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(attempt.submittedAt || attempt.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/attempts/${attempt._id}/result`}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
                        >
                          Summary
                        </Link>
                        <Link
                          to={`/attempts/${attempt._id}/review`}
                          className="px-3 py-1.5 rounded-lg bg-brand-600/20 hover:bg-brand-600 text-brand-300 hover:text-white border border-brand-500/30 text-xs font-semibold transition-all flex items-center gap-1"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Review</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentHistory;
