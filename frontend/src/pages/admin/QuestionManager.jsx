import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  HelpCircle,
  Plus,
  Edit2,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  MoveUp,
  MoveDown,
  Loader2,
  X,
  BookOpen,
} from 'lucide-react';

const QuestionManager = () => {
  const { id: quizId } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Question Form
  const [formData, setFormData] = useState({
    questionText: '',
    type: 'mcq-single', // 'mcq-single' | 'mcq-multiple' | 'true-false'
    options: ['', ''],
    correctAnswers: [],
    marks: 1,
    explanation: '',
  });

  const fetchQuizAndQuestions = async () => {
    try {
      setLoading(true);
      const [qRes, questionsRes] = await Promise.all([
        api.get(`/quizzes/${quizId}`),
        api.get(`/quizzes/${quizId}/questions`),
      ]);

      if (qRes.data.success) setQuiz(qRes.data.quiz);
      if (questionsRes.data.success) setQuestions(questionsRes.data.questions);
    } catch (err) {
      console.error('Error fetching questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizAndQuestions();
  }, [quizId]);

  const openCreateModal = () => {
    setEditingQuestion(null);
    setFormData({
      questionText: '',
      type: 'mcq-single',
      options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
      correctAnswers: ['Option 1'],
      marks: 2,
      explanation: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingQuestion(q);
    setFormData({
      questionText: q.questionText,
      type: q.type,
      options: [...q.options],
      correctAnswers: [...q.correctAnswers],
      marks: q.marks || 1,
      explanation: q.explanation || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleTypeChange = (newType) => {
    if (newType === 'true-false') {
      setFormData({
        ...formData,
        type: newType,
        options: ['True', 'False'],
        correctAnswers: ['True'],
      });
    } else {
      setFormData({
        ...formData,
        type: newType,
        options:
          formData.options.length >= 2
            ? formData.options
            : ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
        correctAnswers: [formData.options[0] || 'Option 1'],
      });
    }
  };

  const handleAddOption = () => {
    const nextIdx = formData.options.length + 1;
    setFormData({
      ...formData,
      options: [...formData.options, `Option ${nextIdx}`],
    });
  };

  const handleRemoveOption = (indexToRemove) => {
    if (formData.options.length <= 2) return;
    const removedOpt = formData.options[indexToRemove];
    const updatedOptions = formData.options.filter((_, idx) => idx !== indexToRemove);
    const updatedCorrect = formData.correctAnswers.filter((ans) => ans !== removedOpt);

    setFormData({
      ...formData,
      options: updatedOptions,
      correctAnswers: updatedCorrect.length > 0 ? updatedCorrect : [updatedOptions[0]],
    });
  };

  const handleOptionChange = (idx, value) => {
    const oldVal = formData.options[idx];
    const newOptions = [...formData.options];
    newOptions[idx] = value;

    // Update correct answer mapping if current changed
    const newCorrect = formData.correctAnswers.map((ans) => (ans === oldVal ? value : ans));

    setFormData({
      ...formData,
      options: newOptions,
      correctAnswers: newCorrect,
    });
  };

  const toggleCorrectAnswer = (option) => {
    if (formData.type === 'mcq-multiple') {
      const exists = formData.correctAnswers.includes(option);
      if (exists) {
        if (formData.correctAnswers.length > 1) {
          setFormData({
            ...formData,
            correctAnswers: formData.correctAnswers.filter((a) => a !== option),
          });
        }
      } else {
        setFormData({
          ...formData,
          correctAnswers: [...formData.correctAnswers, option],
        });
      }
    } else {
      // Single choice or true/false
      setFormData({
        ...formData,
        correctAnswers: [option],
      });
    }
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    if (!formData.questionText.trim()) {
      setFormError('Please enter the question text.');
      setSaving(false);
      return;
    }

    if (formData.options.some((o) => !o.trim())) {
      setFormError('All options must contain valid text.');
      setSaving(false);
      return;
    }

    if (formData.correctAnswers.length === 0) {
      setFormError('Please designate at least one correct answer.');
      setSaving(false);
      return;
    }

    try {
      if (editingQuestion) {
        await api.put(`/questions/${editingQuestion._id}`, formData);
      } else {
        await api.post(`/quizzes/${quizId}/questions`, formData);
      }
      setModalOpen(false);
      fetchQuizAndQuestions();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save question.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question permanently?')) return;
    try {
      await api.delete(`/questions/${qId}`);
      fetchQuizAndQuestions();
    } catch (err) {
      alert('Error deleting question.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/quizzes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Quizzes</span>
          </Link>
          <h1 className="text-3xl font-black text-white tracking-tight">Question Bank</h1>
          <p className="text-sm text-slate-400 mt-1">
            Managing questions for <strong className="text-brand-300">{quiz?.title}</strong> &bull;{' '}
            {questions.length} Questions ({quiz?.totalMarks || 0} Total Marks)
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-500/25 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Question</span>
        </button>
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="min-h-[50vh] flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
          <p className="text-slate-400 text-sm">Loading question repository...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-4">
          <HelpCircle className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Questions in this Quiz</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Add multiple choice or true/false questions to complete this assessment.
          </p>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold"
          >
            Add First Question
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div
              key={q._id}
              className="glass-panel rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
                    #{idx + 1}
                  </span>
                  <span className="text-xs font-medium text-slate-400 capitalize">
                    {q.type.replace('-', ' ')}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold">
                    +{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(q)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all"
                    title="Edit Question"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(q._id)}
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all"
                    title="Delete Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-white leading-relaxed">{q.questionText}</h3>

              {/* Options Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isCorrect = q.correctAnswers.includes(opt);
                  return (
                    <div
                      key={oIdx}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                        isCorrect
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 font-semibold'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-md bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-[10px]">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {isCorrect && (
                        <span className="text-[10px] uppercase font-bold text-emerald-400">
                          Answer Key
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400">
                  <span className="font-bold text-brand-400 mr-1.5">Explanation:</span>
                  {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6 relative my-8">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-xl font-bold text-white">
                {editingQuestion ? 'Edit Question' : 'Add New Question'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Enter options and mark which selection constitutes the correct answer key.
              </p>
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Question Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleTypeChange(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:border-brand-500 focus:outline-none"
                  >
                    <option value="mcq-single">Single Choice (Radio)</option>
                    <option value="mcq-multiple">Multiple Selection (Checkboxes)</option>
                    <option value="true-false">True / False</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Marks Awarded
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.marks}
                    onChange={(e) => setFormData({ ...formData, marks: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Question Text
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.questionText}
                  onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                  placeholder="e.g. Which keyword declares a block-scoped variable in modern JavaScript?"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                />
              </div>

              {/* Options Configuration */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Options & Correct Answer Selection
                  </label>
                  {formData.type !== 'true-false' && (
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Option</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {formData.options.map((option, idx) => {
                    const isCorrect = formData.correctAnswers.includes(option);
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border flex items-center gap-3 transition-colors ${
                          isCorrect
                            ? 'bg-emerald-500/10 border-emerald-500/40'
                            : 'bg-slate-900 border-slate-800'
                        }`}
                      >
                        {/* Toggle Checkbox / Radio */}
                        <button
                          type="button"
                          onClick={() => toggleCorrectAnswer(option)}
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-700 hover:border-slate-500 text-transparent'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>

                        <input
                          type="text"
                          required
                          disabled={formData.type === 'true-false'}
                          value={option}
                          onChange={(e) => handleOptionChange(idx, e.target.value)}
                          placeholder={`Option ${idx + 1}`}
                          className="flex-1 bg-transparent text-sm text-white focus:outline-none disabled:opacity-75"
                        />

                        {formData.type !== 'true-false' && formData.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(idx)}
                            className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400">
                  Click the green checkmark beside an option to mark it as the correct answer key.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Explanation / Solution Guide (Shown in review)
                </label>
                <textarea
                  rows={2}
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Explain why this option is correct to aid student understanding..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-500/25 transition-all flex items-center gap-2"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>{editingQuestion ? 'Save Question' : 'Add Question'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionManager;
