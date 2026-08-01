import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  Users, 
  TrendingUp, 
  BookOpen, 
  Activity, 
  Loader2, 
  Trash2, 
  Edit, 
  Plus, 
  X,
  CheckCircle,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminPanel: React.FC = () => {
  const { apiFetch, user } = useAuth();

  const [activeTab, setActiveTab] = useState<string>('analytics');
  const [analytics, setAnalytics] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [lessonsList, setLessonsList] = useState<any[]>([]);
  const [stocksList, setStocksList] = useState<any[]>([]);
  const [challengesList, setChallengesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Message banners
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Lesson Creation States
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonLevel, setLessonLevel] = useState('BEGINNER');
  const [lessonCategory, setLessonCategory] = useState('Basics');
  const [lessonTime, setLessonTime] = useState<number>(5);

  // Quiz Editor States (nested in lessons tab)
  const [selectedLessonForQuiz, setSelectedLessonForQuiz] = useState<any>(null);
  const [quizList, setQuizList] = useState<any[]>([]);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizQuestion, setQuizQuestion] = useState('');
  const [qA, setQA] = useState('');
  const [qB, setQB] = useState('');
  const [qC, setQC] = useState('');
  const [qD, setQD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [quizExplanation, setQuizExplanation] = useState('');

  // Stock Editing States
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [stockPrice, setStockPrice] = useState<number>(0);
  const [stockHigh, setStockHigh] = useState<number>(0);
  const [stockLow, setStockLow] = useState<number>(0);
  const [stockVolume, setStockVolume] = useState<number>(0);

  // Challenge Creation States
  const [challengeModalOpen, setChallengeModalOpen] = useState(false);
  const [scenarioText, setScenarioText] = useState('');
  const [challengeDate, setChallengeDate] = useState('');
  const [challengeBudget, setChallengeBudget] = useState<number>(100000);
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [challengeExplanation, setChallengeExplanation] = useState('');
  const [rewardXp, setRewardXp] = useState<number>(100);

  const fetchAdminData = async () => {
    if (!user || user.role !== 'ADMIN') {
      setLoading(false);
      return;
    }

    try {
      const stats = await apiFetch<any>('/api/admin/analytics');
      setAnalytics(stats);

      const users = await apiFetch<any[]>('/api/admin/users');
      setUsersList(users);

      const lessons = await apiFetch<any[]>('/api/learning/lessons');
      setLessonsList(lessons);

      const stocks = await apiFetch<any[]>('/api/admin/stocks');
      setStocksList(stocks);

      const challenges = await apiFetch<any[]>('/api/admin/challenges');
      setChallengesList(challenges);
    } catch (e) {
      console.error('Error fetching admin data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Handle Clean error display timeouts
  useEffect(() => {
    if (error || message) {
      const timer = setTimeout(() => {
        setError(null);
        setMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, message]);

  // Lessons CRUD
  const handleDeleteLesson = async (id: number) => {
    if (!window.confirm('Delete this lesson? All progress records will be affected.')) return;
    try {
      await apiFetch(`/api/admin/lessons/${id}`, { method: 'DELETE' });
      setMessage('Lesson deleted successfully!');
      fetchAdminData();
    } catch (e: any) {
      setError(e.message || 'Failed to delete lesson.');
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await apiFetch('/api/admin/lessons', {
        method: 'POST',
        body: JSON.stringify({
          title: lessonTitle.trim(),
          content: lessonContent.trim(),
          level: lessonLevel,
          category: lessonCategory,
          estimatedTime: lessonTime
        })
      });
      setMessage('Lesson created successfully!');
      setLessonModalOpen(false);
      setLessonTitle('');
      setLessonContent('');
      setLessonLevel('BEGINNER');
      setLessonCategory('Basics');
      setLessonTime(5);
      fetchAdminData();
    } catch (e: any) {
      setError(e.message || 'Failed to create lesson.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Quizzes CRUD (nested under Syllabus tab)
  const handleLoadQuizzes = async (lesson: any) => {
    setSelectedLessonForQuiz(lesson);
    try {
      const quizzes = await apiFetch<any[]>(`/api/learning/quizzes/${lesson.id}`);
      setQuizList(quizzes);
    } catch (e) {
      console.error(e);
      setQuizList([]);
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLessonForQuiz) return;
    setSubmitLoading(true);
    try {
      await apiFetch('/api/admin/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          lessonId: selectedLessonForQuiz.id,
          question: quizQuestion.trim(),
          optionA: qA.trim(),
          optionB: qB.trim(),
          optionC: qC.trim(),
          optionD: qD.trim(),
          correctAnswer,
          explanation: quizExplanation.trim()
        })
      });
      setMessage('Quiz question added to lesson successfully!');
      setQuizModalOpen(false);
      setQuizQuestion('');
      setQA('');
      setQB('');
      setQC('');
      setQD('');
      setCorrectAnswer('A');
      setQuizExplanation('');
      handleLoadQuizzes(selectedLessonForQuiz);
    } catch (e: any) {
      setError(e.message || 'Failed to add quiz question.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteQuiz = async (id: number) => {
    if (!window.confirm('Delete this quiz question?')) return;
    try {
      await apiFetch(`/api/admin/quizzes/${id}`, { method: 'DELETE' });
      setMessage('Quiz question deleted successfully!');
      if (selectedLessonForQuiz) {
        handleLoadQuizzes(selectedLessonForQuiz);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to delete quiz question.');
    }
  };

  // Stock CRUD
  const handleOpenEditStock = (stock: any) => {
    setSelectedStock(stock);
    setStockPrice(stock.price);
    setStockHigh(stock.high);
    setStockLow(stock.low);
    setStockVolume(stock.volume);
  };

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStock) return;
    setSubmitLoading(true);
    try {
      await apiFetch(`/api/admin/stocks/${selectedStock.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          price: stockPrice,
          prevPrice: selectedStock.price,
          high: stockHigh,
          low: stockLow,
          volume: stockVolume
        })
      });
      setMessage(`Price structures for ${selectedStock.symbol} modified!`);
      setSelectedStock(null);
      fetchAdminData();
    } catch (e: any) {
      setError(e.message || 'Failed to update stock prices.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Challenge CRUD
  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await apiFetch('/api/admin/challenges', {
        method: 'POST',
        body: JSON.stringify({
          scenarioText: scenarioText.trim(),
          date: challengeDate, // Mapped to column challenge_date
          budget: challengeBudget,
          optionA: optionA.trim(),
          optionB: optionB.trim(),
          explanation: challengeExplanation.trim(),
          rewardXp
        })
      });
      setMessage('Daily Challenge published successfully!');
      setChallengeModalOpen(false);
      setScenarioText('');
      setChallengeDate('');
      setChallengeBudget(100000);
      setOptionA('');
      setOptionB('');
      setChallengeExplanation('');
      setRewardXp(100);
      fetchAdminData();
    } catch (e: any) {
      setError(e.message || 'Failed to publish challenge.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteChallenge = async (id: number) => {
    if (!window.confirm('Delete this Daily Challenge?')) return;
    try {
      await apiFetch(`/api/admin/challenges/${id}`, { method: 'DELETE' });
      setMessage('Daily Challenge deleted successfully!');
      fetchAdminData();
    } catch (e: any) {
      setError(e.message || 'Failed to delete challenge.');
    }
  };

  // 1. Role validation blocker
  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="glass-card p-6 max-w-md text-center flex flex-col items-center gap-3 border-red-500/20">
          <Shield className="h-10 w-10 text-red-500 animate-pulse" />
          <h3 className="text-base font-bold text-white">Access Unauthorized</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            You do not have administrative privileges to access this console. Please contact StockMentor security if you believe this is a mistake.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="h-6 w-6 text-blue-400" />
          Administration Console
        </h1>
        <p className="text-xs text-slate-500">Configure simulated stock data models, modify course syllabus, and review users telemetry.</p>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-white/5 gap-4">
        {['analytics', 'lessons', 'stocks', 'challenges'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-xs font-bold transition-all relative capitalize cursor-pointer ${
              activeTab === tab 
                ? 'text-blue-400' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab === 'lessons' ? 'Syllabus & Quizzes' : tab}
            {activeTab === tab && (
              <motion.div 
                layoutId="activeAdminTab" 
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" 
              />
            )}
          </button>
        ))}
      </div>

      {/* Message feedback */}
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2 items-start">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2 items-start">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {/* Panels based on activeTab */}
      {activeTab === 'analytics' && (
        <div className="flex flex-col gap-6">
          {/* Analytics stats Grid */}
          {analytics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card p-5 relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-blue-500/10 text-blue-400 p-2.5 rounded-xl border border-blue-500/15">
                  <Users className="h-5 w-5" />
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-500">Registered Users</span>
                <h2 className="text-2xl font-bold text-white mt-2 font-mono">{analytics.totalUsers}</h2>
                <p className="text-[9px] text-slate-500 mt-2">Active student subscriptions.</p>
              </div>

              <div className="glass-card p-5 relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-emerald-500/10 text-emerald-400 p-2.5 rounded-xl border border-emerald-500/15">
                  <Activity className="h-5 w-5" />
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-500">Executed Trades</span>
                <h2 className="text-2xl font-bold text-white mt-2 font-mono">{analytics.totalTrades}</h2>
                <p className="text-[9px] text-slate-500 mt-2">Total BUY/SELL orders processed.</p>
              </div>

              <div className="glass-card p-5 relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-amber-500/10 text-amber-500 p-2.5 rounded-xl border border-amber-500/15">
                  <BookOpen className="h-5 w-5" />
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-500">Syllabus Lessons</span>
                <h2 className="text-2xl font-bold text-white mt-2 font-mono">{analytics.totalLessons}</h2>
                <p className="text-[9px] text-slate-500 mt-2">Syllabus modules seeded.</p>
              </div>

              <div className="glass-card p-5 relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-purple-500/10 text-purple-400 p-2.5 rounded-xl border border-purple-500/15">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-500">Avg User XP</span>
                <h2 className="text-2xl font-bold text-white mt-2 font-mono">{analytics.averageXp}</h2>
                <p className="text-[9px] text-slate-500 mt-2">Aggregated student scores.</p>
              </div>
            </div>
          )}

          {/* User Telemetry List */}
          <div className="glass-card p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200">Student Telemetry Logs</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {usersList.map((usr) => (
                <div key={usr.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-200">{usr.username}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{usr.email}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mt-1">
                    <span className="text-amber-500">🔥 {usr.streak} day streak</span>
                    <span className="text-blue-400">⚡ {usr.xp} XP</span>
                    <span className="text-slate-500 uppercase tracking-widest text-[8px] bg-white/10 px-1.5 py-0.5 rounded">{usr.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Syllabus Lessons */}
          <div className="glass-card p-5 lg:col-span-2 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200">Syllabus Editor Desk</h3>
              <button
                onClick={() => setLessonModalOpen(true)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-all hover:scale-[1.02] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Lesson
              </button>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto max-h-[30rem] pr-1">
              {lessonsList.map((lesson) => (
                <div 
                  key={lesson.id}
                  onClick={() => handleLoadQuizzes(lesson)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedLessonForQuiz?.id === lesson.id 
                      ? 'bg-blue-600/10 border-blue-500/30' 
                      : 'bg-white/5 border-white/0 hover:border-white/5'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-bold bg-white/10 text-slate-300 px-1.5 py-0.5 rounded">{lesson.level}</span>
                      <span className="text-[8px] font-bold bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded">{lesson.category}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-200 mt-2">{lesson.title}</h4>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteLesson(lesson.id);
                      }}
                      className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors cursor-pointer"
                      title="Delete Lesson"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quizzes Manager */}
          <div className="glass-card p-5 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200">Lesson Quiz Manager</h3>
              {selectedLessonForQuiz && (
                <button
                  onClick={() => setQuizModalOpen(true)}
                  className="flex items-center gap-1 bg-blue-600/10 border border-blue-500/25 hover:bg-blue-600/20 text-blue-400 font-semibold py-1.5 px-3 rounded-lg text-[10px] transition-all cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Add Question
                </button>
              )}
            </div>

            {selectedLessonForQuiz ? (
              <div className="flex flex-col gap-3">
                <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Lesson: {selectedLessonForQuiz.title}</span>
                
                <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[25rem] pr-1">
                  {quizList.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500">
                      No quiz questions defined for this lesson. Click Add Question to build one.
                    </div>
                  ) : (
                    quizList.map((quiz, index) => (
                      <div key={quiz.id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-2 relative">
                        <button
                          onClick={() => handleDeleteQuiz(quiz.id)}
                          className="absolute top-3 right-3 text-red-400 hover:text-red-300 transition-colors"
                          title="Delete Quiz"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[9px] font-bold text-slate-500 font-mono">Q.0{index + 1}</span>
                        <h4 className="text-xs font-bold text-slate-300 leading-relaxed pr-6">{quiz.question}</h4>
                        <div className="grid grid-cols-2 gap-1.5 mt-1 text-[10px] text-slate-400 font-medium">
                          <span className={quiz.correctAnswer === 'A' ? 'text-emerald-400 font-bold' : ''}>A. {quiz.optionA}</span>
                          <span className={quiz.correctAnswer === 'B' ? 'text-emerald-400 font-bold' : ''}>B. {quiz.optionB}</span>
                          <span className={quiz.correctAnswer === 'C' ? 'text-emerald-400 font-bold' : ''}>C. {quiz.optionC}</span>
                          <span className={quiz.correctAnswer === 'D' ? 'text-emerald-400 font-bold' : ''}>D. {quiz.optionD}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-xs text-slate-500">
                Select a syllabus lesson module from the left panel to load and edit its quiz questions.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'stocks' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Stocks Exchange table */}
          <div className="glass-card p-5 lg:col-span-2 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Stock Exchange Ticker Database</h3>
              <p className="text-[10px] text-slate-500">Review base prices, highs, lows, and trading volume parameters.</p>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto max-h-[30rem] pr-1">
              {stocksList.map((stk) => (
                <div 
                  key={stk.symbol} 
                  className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{stk.symbol}</h4>
                    <p className="text-[10px] text-slate-500 mt-1">{stk.name} • {stk.sector}</p>
                  </div>
                  <div className="text-right flex items-center gap-6">
                    <div>
                      <p className="text-xs font-bold text-slate-300 font-mono">₹{stk.price.toLocaleString('en-IN')}</p>
                      <p className="text-[9px] text-slate-500 font-semibold mt-1">High: ₹{stk.high} | Low: ₹{stk.low}</p>
                    </div>
                    <button
                      onClick={() => handleOpenEditStock(stk)}
                      className="p-2 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 hover:text-blue-300 transition-colors cursor-pointer"
                      title="Edit Prices"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stock price updates form */}
          <div className="glass-card p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-400" />
              Adjust Stock Pricing
            </h3>

            {selectedStock ? (
              <form onSubmit={handleUpdateStock} className="flex flex-col gap-4">
                <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Symbol: {selectedStock.symbol} ({selectedStock.name})</span>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Current Base Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={stockPrice}
                    onChange={(e) => setStockPrice(parseFloat(e.target.value) || 0)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Day High (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={stockHigh}
                      onChange={(e) => setStockHigh(parseFloat(e.target.value) || 0)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Day Low (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={stockLow}
                      onChange={(e) => setStockLow(parseFloat(e.target.value) || 0)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Trading Volume (Shares)</label>
                  <input
                    type="number"
                    value={stockVolume}
                    onChange={(e) => setStockVolume(parseInt(e.target.value) || 0)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                    required
                  />
                </div>

                <div className="flex gap-2.5 mt-2">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all duration-300 shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50"
                    disabled={submitLoading}
                  >
                    {submitLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Price Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStock(null)}
                    className="px-3 border border-white/10 text-slate-400 hover:text-white rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-20 text-xs text-slate-500">
                Select a stock from the left list table and click its edit pencil to adjust price parameters.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Daily Challenges List */}
          <div className="glass-card p-5 lg:col-span-2 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Daily Challenge Syllabus</h3>
                <p className="text-[10px] text-slate-500">Review, add or delete daily interactive decision challenges.</p>
              </div>
              <button
                onClick={() => setChallengeModalOpen(true)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-all hover:scale-[1.02] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Publish Challenge
              </button>
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto max-h-[30rem] pr-1">
              {challengesList.map((ch) => (
                <div 
                  key={ch.id} 
                  className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-2 relative"
                >
                  <button
                    onClick={() => handleDeleteChallenge(ch.id)}
                    className="absolute top-4 right-4 p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors cursor-pointer"
                    title="Delete Challenge"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[9px] font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded flex items-center gap-1"><Calendar className="h-3 w-3" /> Date: {ch.date || ch.challengeDate}</span>
                    <span className="text-[9px] font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded">⚡ {ch.rewardXp} XP</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 leading-relaxed pr-10 mt-1">{ch.scenarioText}</h4>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] text-slate-400 font-semibold bg-white/5 p-2 rounded-lg">
                    <span>A: {ch.optionA}</span>
                    <span>B: {ch.optionB}</span>
                  </div>
                  <p className="text-[9px] text-slate-500 leading-normal mt-1"><span className="font-bold text-slate-400">Mentor Coaching:</span> {ch.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Guidelines info */}
          <div className="glass-card p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200">Challenge Guidelines</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Daily challenges give students real-world macro events (e.g. rate cuts, sector breakdowns) and force them to make strategic allocation options under tight budgets.
            </p>
            <div className="p-3 bg-blue-600/5 border border-blue-500/15 rounded-xl flex flex-col gap-2 mt-2">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Seeding Tips:</span>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Provide concise option choices (under 8 words) and detail why a choice is better under a macro outlook in the explanation feedback.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD LESSON MODAL --- */}
      <AnimatePresence>
        {lessonModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-md p-6 relative shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto border-blue-500/20"
            >
              <button 
                onClick={() => setLessonModalOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              
              <h3 className="text-sm font-bold text-slate-200">Publish New Course Lesson</h3>
              
              <form onSubmit={handleCreateLesson} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Lesson Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Introduction to Derivatives"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-semibold"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Course Tier</label>
                    <select
                      value={lessonLevel}
                      onChange={(e) => setLessonLevel(e.target.value)}
                      className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-semibold"
                    >
                      <option value="BEGINNER">BEGINNER</option>
                      <option value="INTERMEDIATE">INTERMEDIATE</option>
                      <option value="ADVANCED">ADVANCED</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Duration (Minutes)</label>
                    <input
                      type="number"
                      min="1"
                      value={lessonTime}
                      onChange={(e) => setLessonTime(Math.max(1, parseInt(e.target.value) || 5))}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Category Tags</label>
                  <input
                    type="text"
                    placeholder="e.g. Risk Management"
                    value={lessonCategory}
                    onChange={(e) => setLessonCategory(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-semibold"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Lesson Material Description</label>
                  <textarea
                    placeholder="Provide full text (Markdown elements allowed)..."
                    value={lessonContent}
                    onChange={(e) => setLessonContent(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-40 resize-none leading-relaxed"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all duration-300 shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50 mt-2"
                  disabled={submitLoading}
                >
                  {submitLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Publish Lesson'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ADD QUIZ QUESTIONS MODAL --- */}
      <AnimatePresence>
        {quizModalOpen && selectedLessonForQuiz && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-md p-6 relative shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto border-blue-500/20"
            >
              <button 
                onClick={() => setQuizModalOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              
              <h3 className="text-sm font-bold text-slate-200">Add Quiz Question</h3>
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Lesson: {selectedLessonForQuiz.title}</span>
              
              <form onSubmit={handleCreateQuiz} className="flex flex-col gap-4 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Question Text</label>
                  <input
                    type="text"
                    placeholder="e.g. What does a high Beta coefficient signify?"
                    value={quizQuestion}
                    onChange={(e) => setQuizQuestion(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-semibold"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Option A</label>
                    <input
                      type="text"
                      placeholder="Choice A"
                      value={qA}
                      onChange={(e) => setQA(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-medium"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Option B</label>
                    <input
                      type="text"
                      placeholder="Choice B"
                      value={qB}
                      onChange={(e) => setQB(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-medium"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Option C</label>
                    <input
                      type="text"
                      placeholder="Choice C"
                      value={qC}
                      onChange={(e) => setQC(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-medium"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Option D</label>
                    <input
                      type="text"
                      placeholder="Choice D"
                      value={qD}
                      onChange={(e) => setQD(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Correct Answer Option</label>
                  <select
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-semibold"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Explanation Note</label>
                  <textarea
                    placeholder="Detail why this choice is correct..."
                    value={quizExplanation}
                    onChange={(e) => setQuizExplanation(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-24 resize-none leading-relaxed"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all duration-300 shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50 mt-2"
                  disabled={submitLoading}
                >
                  {submitLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Quiz Question'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ADD DAILY CHALLENGE MODAL --- */}
      <AnimatePresence>
        {challengeModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-md p-6 relative shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto border-blue-500/20"
            >
              <button 
                onClick={() => setChallengeModalOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              
              <h3 className="text-sm font-bold text-slate-200">Publish Daily Challenge</h3>
              
              <form onSubmit={handleCreateChallenge} className="flex flex-col gap-4 mt-2">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Date (YYYY-MM-DD)</label>
                    <input
                      type="date"
                      value={challengeDate}
                      onChange={(e) => setChallengeDate(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500/50 text-white"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Reward XP</label>
                    <input
                      type="number"
                      min="10"
                      value={rewardXp}
                      onChange={(e) => setRewardXp(Math.max(10, parseInt(e.target.value) || 100))}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Challenge Budget (₹)</label>
                  <input
                    type="number"
                    min="1000"
                    value={challengeBudget}
                    onChange={(e) => setChallengeBudget(Math.max(1000, parseInt(e.target.value) || 100000))}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Scenario Text Details</label>
                  <textarea
                    placeholder="e.g. Inflation reaches a 5-year high of 7.2%. The central bank is expected to hike rates..."
                    value={scenarioText}
                    onChange={(e) => setScenarioText(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-24 resize-none leading-relaxed"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Option A</label>
                    <input
                      type="text"
                      placeholder="e.g. Move Cash to Debt Mutual Funds"
                      value={optionA}
                      onChange={(e) => setOptionA(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-medium"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Option B</label>
                    <input
                      type="text"
                      placeholder="e.g. Invest in Leveraged Growth Tech"
                      value={optionB}
                      onChange={(e) => setOptionB(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Coaching Review Explanation</label>
                  <textarea
                    placeholder="Detail which option is superior and provide the rationale reasoning..."
                    value={challengeExplanation}
                    onChange={(e) => setChallengeExplanation(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-24 resize-none leading-relaxed"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all duration-300 shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50 mt-2"
                  disabled={submitLoading}
                >
                  {submitLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Publish Daily Challenge'}
                </button>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
