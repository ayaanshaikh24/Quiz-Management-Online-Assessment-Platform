import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import {
  Trophy,
  Award,
  Clock,
  Crown,
  Medal,
  Sparkles,
  Loader2,
  Filter,
  CheckCircle2,
} from 'lucide-react';

const LeaderboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuizId = searchParams.get('quizId') || '';

  const [activeTab, setActiveTab] = useState(initialQuizId ? 'quiz' : 'global');
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState(initialQuizId);

  const [leaderboardData, setLeaderboardData] = useState([]);
  const [quizInfo, setQuizInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch available quizzes for the dropdown
  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await api.get('/quizzes');
        if (res.data.success && res.data.quizzes.length > 0) {
          setQuizzes(res.data.quizzes);
          if (!selectedQuizId) {
            setSelectedQuizId(res.data.quizzes[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching quizzes:', err);
      }
    };

    fetchQuizzes();
  }, []);

  // Fetch Leaderboard based on activeTab
  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        if (activeTab === 'global') {
          const res = await api.get('/leaderboard');
          if (res.data.success) {
            setLeaderboardData(res.data.leaderboard);
            setQuizInfo(null);
          }
        } else if (activeTab === 'quiz' && selectedQuizId) {
          const res = await api.get(`/leaderboard/${selectedQuizId}`);
          if (res.data.success) {
            setLeaderboardData(res.data.leaderboard);
            setQuizInfo(res.data.quiz);
          }
        }
      } catch (err) {
        console.error('Error loading leaderboard:', err);
        setLeaderboardData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [activeTab, selectedQuizId]);

  const formatSeconds = (sec) => {
    if (!sec) return '0s';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const top3 = leaderboardData.slice(0, 3);
  const restList = leaderboardData.slice(3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider shadow-sm">
          <Trophy className="w-4 h-4" />
          <span>Hall of Fame</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Performance Leaderboards
        </h1>
        <p className="text-sm text-slate-400">
          Celebrate the highest scoring performers across individual quizzes and global rankings.
        </p>

        {/* Tab Switcher */}
        <div className="inline-flex p-1 rounded-2xl bg-slate-900 border border-slate-800 mt-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('global');
              setSearchParams({});
            }}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'global'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Global Rankings
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('quiz');
              if (selectedQuizId) setSearchParams({ quizId: selectedQuizId });
            }}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'quiz'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Quiz-Specific
          </button>
        </div>
      </div>

      {/* Quiz Selector when activeTab === 'quiz' */}
      {activeTab === 'quiz' && quizzes.length > 0 && (
        <div className="max-w-md mx-auto flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={selectedQuizId}
            onChange={(e) => {
              setSelectedQuizId(e.target.value);
              setSearchParams({ quizId: e.target.value });
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:border-brand-500 focus:outline-none"
          >
            {quizzes.map((q) => (
              <option key={q._id} value={q._id}>
                {q.title} ({q.category})
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
          <p className="text-slate-400 text-sm">Calculating rankings...</p>
        </div>
      ) : leaderboardData.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-slate-500 flex items-center justify-center mx-auto border border-slate-800">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">No Leaderboard Submissions Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Be the first student to take this quiz and claim the #1 spot on the leaderboard!
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Podium for Top 3 */}
          {top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto items-end pt-4">
              {/* Rank 2 (Silver) */}
              {top3[1] ? (
                <div className="order-2 md:order-1 glass-panel rounded-3xl p-6 border border-slate-800 text-center space-y-3 relative overflow-hidden transform hover:-translate-y-1 transition-transform">
                  <div className="w-12 h-12 rounded-2xl bg-slate-400/10 border border-slate-400/20 text-slate-300 flex items-center justify-center mx-auto text-lg font-black shadow-inner">
                    #2
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">
                      {top3[1].user?.name || top3[1].name}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {top3[1].user?.email || top3[1].email}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                    <div className="text-xl font-black text-slate-200">
                      {activeTab === 'global' ? `${top3[1].totalScore} pts` : `${top3[1].score} pts`}
                    </div>
                    <div className="text-[11px] text-slate-400 font-semibold">
                      {activeTab === 'global'
                        ? `${top3[1].totalQuizzesAttempted} Quizzes Completed`
                        : `${top3[1].percentage}% • ${formatSeconds(top3[1].timeTaken)}`}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="order-2 md:order-1 hidden md:block" />
              )}

              {/* Rank 1 (Gold) */}
              {top3[0] && (
                <div className="order-1 md:order-2 glass-panel rounded-3xl p-8 border border-amber-500/40 text-center space-y-4 relative overflow-hidden bg-gradient-to-b from-amber-500/10 to-transparent transform md:-translate-y-4 hover:-translate-y-5 transition-transform shadow-2xl shadow-amber-500/10">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/30">
                    <Crown className="w-8 h-8 fill-current" />
                  </div>
                  <div>
                    <span className="px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-extrabold uppercase tracking-wider">
                      Champion #1
                    </span>
                    <h3 className="font-extrabold text-white text-lg mt-1.5">
                      {top3[0].user?.name || top3[0].name}
                    </h3>
                    <p className="text-xs text-slate-400">{top3[0].user?.email || top3[0].email}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-inner">
                    <div className="text-2xl font-black text-amber-300">
                      {activeTab === 'global' ? `${top3[0].totalScore} pts` : `${top3[0].score} pts`}
                    </div>
                    <div className="text-xs text-slate-300 font-semibold mt-1">
                      {activeTab === 'global'
                        ? `${top3[0].totalQuizzesAttempted} Quizzes Completed`
                        : `${top3[0].percentage}% • ${formatSeconds(top3[0].timeTaken)}`}
                    </div>
                  </div>
                </div>
              )}

              {/* Rank 3 (Bronze) */}
              {top3[2] ? (
                <div className="order-3 glass-panel rounded-3xl p-6 border border-slate-800 text-center space-y-3 relative overflow-hidden transform hover:-translate-y-1 transition-transform">
                  <div className="w-12 h-12 rounded-2xl bg-amber-700/10 border border-amber-700/20 text-amber-600 flex items-center justify-center mx-auto text-lg font-black shadow-inner">
                    #3
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">
                      {top3[2].user?.name || top3[2].name}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {top3[2].user?.email || top3[2].email}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                    <div className="text-xl font-black text-slate-200">
                      {activeTab === 'global' ? `${top3[2].totalScore} pts` : `${top3[2].score} pts`}
                    </div>
                    <div className="text-[11px] text-slate-400 font-semibold">
                      {activeTab === 'global'
                        ? `${top3[2].totalQuizzesAttempted} Quizzes Completed`
                        : `${top3[2].percentage}% • ${formatSeconds(top3[2].timeTaken)}`}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="order-3 hidden md:block" />
              )}
            </div>
          )}

          {/* Full Rankings Table */}
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-800 font-bold text-sm text-white flex items-center justify-between">
              <span>All Ranked Students</span>
              <span className="text-xs font-normal text-slate-400">
                {leaderboardData.length} Total Competitors
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-3.5 text-center w-16">Rank</th>
                    <th className="px-6 py-3.5">Student</th>
                    {activeTab === 'quiz' ? (
                      <>
                        <th className="px-6 py-3.5">Score</th>
                        <th className="px-6 py-3.5">Accuracy</th>
                        <th className="px-6 py-3.5">Time Taken</th>
                        <th className="px-6 py-3.5">Submitted</th>
                      </>
                    ) : (
                      <>
                        <th className="px-6 py-3.5">Total Points</th>
                        <th className="px-6 py-3.5">Quizzes Done</th>
                        <th className="px-6 py-3.5">Avg Accuracy</th>
                        <th className="px-6 py-3.5">Total Time</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {leaderboardData.map((item) => (
                    <tr
                      key={item.rank}
                      className={`hover:bg-slate-900/50 transition-colors ${
                        item.rank === 1
                          ? 'bg-amber-500/5 font-medium'
                          : item.rank <= 3
                          ? 'bg-slate-900/30'
                          : ''
                      }`}
                    >
                      <td className="px-6 py-4 text-center font-bold">
                        {item.rank === 1 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 font-black border border-amber-500/30">
                            1
                          </span>
                        ) : item.rank === 2 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-400/20 text-slate-300 font-black border border-slate-400/30">
                            2
                          </span>
                        ) : item.rank === 3 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-700/20 text-amber-500 font-black border border-amber-700/30">
                            3
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono">#{item.rank}</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-bold text-white">
                          {item.user?.name || item.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.user?.email || item.email}
                        </div>
                      </td>

                      {activeTab === 'quiz' ? (
                        <>
                          <td className="px-6 py-4 font-bold text-brand-300">
                            {item.score} / {item.totalMarks}
                          </td>
                          <td className="px-6 py-4 text-slate-200 font-semibold">
                            {item.percentage}%
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {formatSeconds(item.timeTaken)}
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {new Date(item.submittedAt).toLocaleDateString()}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 font-bold text-brand-300">
                            {item.totalScore} pts
                          </td>
                          <td className="px-6 py-4 text-slate-200">
                            {item.totalQuizzesAttempted}
                          </td>
                          <td className="px-6 py-4 font-semibold text-emerald-400">
                            {item.avgPercentage}%
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {formatSeconds(item.totalTimeTaken)}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaderboardPage;
