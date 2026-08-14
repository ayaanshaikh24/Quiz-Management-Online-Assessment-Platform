import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  FileCheck,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Layers,
} from 'lucide-react';

const AttemptsMonitor = () => {
  const [attempts, setAttempts] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const fetchAttempts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedQuiz !== 'all') params.quizId = selectedQuiz;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (search) params.search = search;

      const res = await api.get('/admin/attempts', { params });
      if (res.data.success) {
        setAttempts(res.data.attempts);
      }
    } catch (err) {
      console.error('Error fetching attempts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await api.get('/quizzes');
        if (res.data.success) setQuizzes(res.data.quizzes);
      } catch (e) {
        console.error(e);
      }
    };
    fetchQuizzes();
  }, []);

  useEffect(() => {
    fetchAttempts();
  }, [selectedQuiz, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAttempts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <FileCheck className="w-3.5 h-3.5" />
          <span>Submissions Monitor</span>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">Student Attempts</h1>
        <p className="text-sm text-slate-400 mt-1">
          Inspect assessment submissions, review student scores, and audit attempt times.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row items-center gap-4">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, or quiz title..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={selectedQuiz}
            onChange={(e) => setSelectedQuiz(e.target.value)}
            className="w-full md:w-48 py-2 px-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
          >
            <option value="all">All Quizzes</option>
            {quizzes.map((q) => (
              <option key={q._id} value={q._id}>
                {q.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full md:w-36 py-2 px-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="auto-submitted">Auto-submitted</option>
            <option value="in-progress">In Progress</option>
          </select>
        </div>
      </div>

      {/* Attempts Table */}
      {loading ? (
        <div className="min-h-[50vh] flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
          <p className="text-slate-400 text-sm">Loading attempts...</p>
        </div>
      ) : attempts.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <Layers className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Attempts Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No submissions matched your chosen filter criteria.
          </p>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800 font-bold text-xs text-slate-400 uppercase tracking-wider">
            {attempts.length} Total Submissions
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Assessment</th>
                  <th className="px-6 py-3.5">Score</th>
                  <th className="px-6 py-3.5">Accuracy</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Time Taken</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {attempts.map((att) => (
                  <tr key={att._id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">{att.userId?.name || 'Deleted User'}</div>
                      <div className="text-[11px] text-slate-400">{att.userId?.email}</div>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-200">
                      {att.quizId?.title || 'Deleted Quiz'}
                    </td>

                    <td className="px-6 py-4 font-bold text-slate-200">
                      {att.score} / {att.totalMarks}
                    </td>

                    <td className="px-6 py-4 font-semibold text-brand-400">
                      {att.percentage}%
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                          att.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : att.status === 'auto-submitted'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {att.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-400">{att.timeTaken}s</td>

                    <td className="px-6 py-4 text-slate-400">
                      {new Date(att.submittedAt || att.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/attempts/${att._id}/result`}
                        className="px-3 py-1.5 rounded-lg bg-brand-600/20 hover:bg-brand-600 text-brand-300 hover:text-white border border-brand-500/30 text-xs font-semibold transition-all inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </Link>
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

export default AttemptsMonitor;
