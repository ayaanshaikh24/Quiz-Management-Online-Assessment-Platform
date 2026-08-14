import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import QuizList from './pages/QuizList';
import QuizDetail from './pages/QuizDetail';
import QuizAttempt from './pages/QuizAttempt';
import QuizResult from './pages/QuizResult';
import QuizReview from './pages/QuizReview';
import StudentHistory from './pages/StudentHistory';
import LeaderboardPage from './pages/LeaderboardPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import QuizManager from './pages/admin/QuizManager';
import QuestionManager from './pages/admin/QuestionManager';
import AttemptsMonitor from './pages/admin/AttemptsMonitor';
import UserManager from './pages/admin/UserManager';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/quizzes" element={<QuizList />} />
              <Route path="/quizzes/:id" element={<QuizDetail />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />

              {/* Student & Protected Live Assessment Routes */}
              <Route
                path="/attempts/:id/take"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <QuizAttempt />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/attempts/:id/result"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <QuizResult />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/attempts/:id/review"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <QuizReview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <StudentHistory />
                  </ProtectedRoute>
                }
              />

              {/* Admin Management Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/quizzes"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <QuizManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/quizzes/:id/questions"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <QuestionManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/attempts"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AttemptsMonitor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManager />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
