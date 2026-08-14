import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  BookOpen,
  Trophy,
  History,
  LayoutDashboard,
  Users,
  Layers,
  FileCheck,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  Shield,
  GraduationCap,
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const navLinkClass = (path) =>
    `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive(path)
        ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30 shadow-sm'
        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
    }`;

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/25 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Quiz<span className="text-brand-400">Pulse</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {isAuthenticated && !isAdmin && (
              <>
                <Link to="/quizzes" className={navLinkClass('/quizzes')}>
                  <BookOpen className="w-4 h-4" />
                  <span>Quizzes</span>
                </Link>
                <Link to="/leaderboard" className={navLinkClass('/leaderboard')}>
                  <Trophy className="w-4 h-4" />
                  <span>Leaderboard</span>
                </Link>
                <Link to="/history" className={navLinkClass('/history')}>
                  <History className="w-4 h-4" />
                  <span>My History</span>
                </Link>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <>
                <Link to="/admin" className={navLinkClass('/admin')} end="true">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Analytics</span>
                </Link>
                <Link to="/admin/quizzes" className={navLinkClass('/admin/quizzes')}>
                  <Layers className="w-4 h-4" />
                  <span>Manage Quizzes</span>
                </Link>
                <Link to="/admin/attempts" className={navLinkClass('/admin/attempts')}>
                  <FileCheck className="w-4 h-4" />
                  <span>Attempts</span>
                </Link>
                <Link to="/admin/users" className={navLinkClass('/admin/users')}>
                  <Users className="w-4 h-4" />
                  <span>Students</span>
                </Link>
                <Link to="/leaderboard" className={navLinkClass('/leaderboard')}>
                  <Trophy className="w-4 h-4" />
                  <span>Leaderboard</span>
                </Link>
              </>
            )}

            {!isAuthenticated && (
              <>
                <Link to="/quizzes" className={navLinkClass('/quizzes')}>
                  <BookOpen className="w-4 h-4" />
                  <span>Explore Quizzes</span>
                </Link>
                <Link to="/leaderboard" className={navLinkClass('/leaderboard')}>
                  <Trophy className="w-4 h-4" />
                  <span>Leaderboard</span>
                </Link>
              </>
            )}
          </div>

          {/* User Menu / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold ${
                      isAdmin
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                    }`}
                  >
                    {isAdmin ? <Shield className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-medium text-slate-200 leading-tight">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      {user.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-xl hover:bg-slate-800/80 transition-all"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-md shadow-brand-500/20 hover:shadow-brand-500/35 transition-all"
                >
                  Sign Up Free
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 pt-3 pb-5 space-y-2 animate-fade-in">
          {isAuthenticated && !isAdmin && (
            <>
              <Link
                to="/quizzes"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/quizzes')}
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore Quizzes</span>
              </Link>
              <Link
                to="/leaderboard"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/leaderboard')}
              >
                <Trophy className="w-4 h-4" />
                <span>Leaderboard</span>
              </Link>
              <Link
                to="/history"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/history')}
              >
                <History className="w-4 h-4" />
                <span>My History</span>
              </Link>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/admin')}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Analytics Dashboard</span>
              </Link>
              <Link
                to="/admin/quizzes"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/admin/quizzes')}
              >
                <Layers className="w-4 h-4" />
                <span>Manage Quizzes</span>
              </Link>
              <Link
                to="/admin/attempts"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/admin/attempts')}
              >
                <FileCheck className="w-4 h-4" />
                <span>All Attempts</span>
              </Link>
              <Link
                to="/admin/users"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/admin/users')}
              >
                <Users className="w-4 h-4" />
                <span>Manage Students</span>
              </Link>
              <Link
                to="/leaderboard"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/leaderboard')}
              >
                <Trophy className="w-4 h-4" />
                <span>Leaderboard</span>
              </Link>
            </>
          )}

          {!isAuthenticated && (
            <>
              <Link
                to="/quizzes"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/quizzes')}
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore Quizzes</span>
              </Link>
              <Link
                to="/leaderboard"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/leaderboard')}
              >
                <Trophy className="w-4 h-4" />
                <span>Leaderboard</span>
              </Link>
              <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-medium text-slate-300 rounded-xl bg-slate-900 border border-slate-800"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-semibold text-white bg-brand-600 rounded-xl"
                >
                  Sign Up Free
                </Link>
              </div>
            </>
          )}

          {isAuthenticated && (
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{user.name}</div>
                  <div className="text-xs text-slate-400">{user.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
