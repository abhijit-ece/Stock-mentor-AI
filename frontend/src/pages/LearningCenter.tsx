import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  CheckCircle, 
  Award, 
  Clock, 
  ChevronRight, 
  X, 
  Loader2, 
  Check, 
  AlertCircle,
  HelpCircle,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface Lesson {
  id: number;
  title: string;
  content: string;
  level: string;
  category: string;
  estimatedTime: number;
  completed: boolean;
}

export const LearningCenter: React.FC = () => {
  const { apiFetch, user, refreshProfile } = useAuth();

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Quiz Modal State
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  // Certificate State
  const [certificateLevel, setCertificateLevel] = useState<string | null>(null);

  const fetchLessons = async () => {
    try {
      const data = await apiFetch<Lesson[]>('/api/learning/lessons');
      setLessons(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const openLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const startQuiz = async (lessonId: number) => {
    try {
      const quizzes = await apiFetch<any[]>(`/api/learning/quizzes/${lessonId}`);
      if (quizzes.length > 0) {
        setQuiz(quizzes[0]); // assume 1 quiz per lesson for simplicity
        setSelectedOption(null);
        setQuizSubmitted(false);
        setQuizResult(null);
        setQuizModalOpen(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuizSubmit = async () => {
    if (!quiz || !selectedOption) return;

    try {
      const result = await apiFetch<any>(`/api/learning/quizzes/submit/${quiz.id}`, {
        method: 'POST',
        body: JSON.stringify({ selectedOption })
      });

      setQuizResult(result);
      setQuizSubmitted(true);

      if (result.correct) {
        // Trigger confetti blast!
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 }
        });
        
        // Refresh local lesson states
        fetchLessons();
        await refreshProfile();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  const getSyllabusProgress = (level: string) => {
    const levelLessons = lessons.filter(l => l.level === level);
    if (levelLessons.length === 0) return 0;
    const completed = levelLessons.filter(l => l.completed).length;
    return Math.round((completed / levelLessons.length) * 100);
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const beginnerProgress = getSyllabusProgress('BEGINNER');
  const intermediateProgress = getSyllabusProgress('INTERMEDIATE');
  const advancedProgress = getSyllabusProgress('ADVANCED');



  return (
    <div className="flex flex-col gap-6">
      
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Learning Center</h1>
        <p className="text-xs text-slate-500">Complete modules, pass quizzes, and earn printable certification badges.</p>
      </div>

      {/* Curriculum Difficulty Paths */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* BEGINNER TRACK */}
        <div className="glass-card p-5 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-emerald-500/10">
            <BookOpen className="h-16 w-16" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">Track 01</span>
            <h3 className="text-base font-bold text-slate-100 mt-1">Beginner investing</h3>
            <p className="text-xs text-slate-500 mt-1">Essential market principles, shares definitions, and IPO stages.</p>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold mb-1">
              <span>Course Progress</span>
              <span>{beginnerProgress}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${beginnerProgress}%` }} />
            </div>
          </div>
          {beginnerProgress === 100 && (
            <button
              onClick={() => setCertificateLevel('BEGINNER')}
              className="mt-4 flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-semibold py-2.5 px-4 rounded-xl text-xs hover:bg-emerald-500/20 transition-all cursor-pointer"
            >
              <Award className="h-4 w-4" />
              Claim Beginner Certificate
            </button>
          )}
        </div>

        {/* INTERMEDIATE TRACK */}
        <div className="glass-card p-5 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-blue-500/10">
            <BookOpen className="h-16 w-16" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-blue-400">Track 02</span>
            <h3 className="text-base font-bold text-slate-100 mt-1">Intermediate Analysis</h3>
            <p className="text-xs text-slate-500 mt-1">Bull/bear cycles, mutual funds, ETFs, and asset diversification.</p>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold mb-1">
              <span>Course Progress</span>
              <span>{intermediateProgress}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: `${intermediateProgress}%` }} />
            </div>
          </div>
          {intermediateProgress === 100 && (
            <button
              onClick={() => setCertificateLevel('INTERMEDIATE')}
              className="mt-4 flex items-center justify-center gap-2 bg-blue-500/10 border border-blue-500/25 text-blue-400 font-semibold py-2.5 px-4 rounded-xl text-xs hover:bg-blue-500/20 transition-all cursor-pointer"
            >
              <Award className="h-4 w-4" />
              Claim Intermediate Certificate
            </button>
          )}
        </div>

        {/* ADVANCED TRACK */}
        <div className="glass-card p-5 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-purple-500/10">
            <BookOpen className="h-16 w-16" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-purple-400">Track 03</span>
            <h3 className="text-base font-bold text-slate-100 mt-1">Portfolio Strategies</h3>
            <p className="text-xs text-slate-500 mt-1">Technical chart patterns, stop-loss ratios, and company valuations.</p>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold mb-1">
              <span>Course Progress</span>
              <span>{advancedProgress}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500" style={{ width: `${advancedProgress}%` }} />
            </div>
          </div>
          {advancedProgress === 100 && (
            <button
              onClick={() => setCertificateLevel('ADVANCED')}
              className="mt-4 flex items-center justify-center gap-2 bg-purple-500/10 border border-purple-500/25 text-purple-400 font-semibold py-2.5 px-4 rounded-xl text-xs hover:bg-purple-500/20 transition-all cursor-pointer"
            >
              <Award className="h-4 w-4" />
              Claim Advanced Certificate
            </button>
          )}
        </div>

      </div>

      {/* Syllabus Modules Accordion/Grid */}
      <div className="glass-card p-6 flex flex-col gap-4">
        <h3 className="text-sm font-bold text-slate-200">Syllabus Breakdown</h3>
        
        <div className="flex flex-col gap-3">
          {['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((track) => {
            const trackLessons = lessons.filter(l => l.level === track);
            return (
              <div key={track} className="flex flex-col gap-2 border-b border-white/5 pb-4 last:border-0 last:pb-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{track} Track Modules</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {trackLessons.map((lesson) => (
                    <div 
                      key={lesson.id} 
                      onClick={() => openLesson(lesson)}
                      className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-[9px] font-semibold bg-white/10 px-2 py-0.5 rounded text-slate-300">
                            {lesson.category}
                          </span>
                          <h4 className="text-xs font-bold text-slate-200 mt-2 group-hover:text-blue-400 transition-colors">
                            {lesson.title}
                          </h4>
                        </div>
                        {lesson.completed ? (
                          <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <BookOpen className="h-5 w-5 text-slate-500 shrink-0" />
                        )}
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {lesson.estimatedTime} min read
                        </span>
                        <span className="text-blue-400 group-hover:translate-x-1 transition-transform flex items-center">
                          Learn
                          <ChevronRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- OVERLAYS & MODALS --- */}

      {/* 1. Lesson Reading Modal */}
      <AnimatePresence>
        {selectedLesson && (
          <div className="fixed inset-0 bg-black/60 z-40 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-2xl p-6 relative shadow-2xl flex flex-col max-h-[85vh]"
            >
              <button 
                onClick={() => setSelectedLesson(null)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
              
              <div className="overflow-y-auto pr-2 flex-grow">
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">{selectedLesson.level} Track</span>
                <h2 className="text-xl font-bold text-white mt-1 mb-4">{selectedLesson.title}</h2>
                
                {/* Simulated Markdown Parsing */}
                <div className="text-xs leading-relaxed text-slate-300 flex flex-col gap-3">
                  {selectedLesson.content.split('\n\n').map((para, i) => {
                    if (para.startsWith('### ')) {
                      return <h3 key={i} className="text-sm font-bold text-white mt-2">{para.replace('### ', '')}</h3>;
                    }
                    if (para.startsWith('#### ')) {
                      return <h4 key={i} className="text-xs font-semibold text-slate-200 mt-1">{para.replace('#### ', '')}</h4>;
                    }
                    return <p key={i}>{para}</p>;
                  })}
                </div>
              </div>

              <div className="border-t border-white/5 pt-4 mt-6 flex justify-between items-center">
                <button
                  onClick={() => setSelectedLesson(null)}
                  className="text-xs text-slate-400 hover:text-slate-200 border border-white/10 px-4 py-2 rounded-xl hover:bg-white/5 transition-all"
                >
                  Close Lesson
                </button>
                <button
                  onClick={() => {
                    const id = selectedLesson.id;
                    setSelectedLesson(null);
                    startQuiz(id);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-2.5 px-6 rounded-xl text-xs shadow-md shadow-blue-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                  Take Lesson Quiz
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Interactive Quiz Modal */}
      <AnimatePresence>
        {quizModalOpen && quiz && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-md p-6 relative shadow-2xl flex flex-col gap-4"
            >
              <button 
                onClick={() => setQuizModalOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>

              <div>
                <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Lesson Quiz Assessment</span>
                <h3 className="text-sm font-bold text-white mt-1 leading-relaxed">{quiz.question}</h3>
              </div>

              {/* Options */}
              <div className="flex flex-col gap-2 mt-2">
                {[
                  { key: 'A', text: quiz.optionA },
                  { key: 'B', text: quiz.optionB },
                  { key: 'C', text: quiz.optionC },
                  { key: 'D', text: quiz.optionD }
                ].map((opt) => {
                  const isSelected = selectedOption === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => !quizSubmitted && setSelectedOption(opt.key)}
                      className={`w-full p-3 rounded-xl border text-left text-xs transition-all flex gap-3 items-center ${
                        quizSubmitted 
                          ? quiz.correctAnswer === opt.key
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-semibold'
                            : isSelected
                              ? 'bg-red-500/10 border-red-500/40 text-red-400'
                              : 'bg-white/5 border-white/5 text-slate-500'
                          : isSelected
                            ? 'border-blue-500 bg-blue-500/10 text-blue-400 font-semibold'
                            : 'border-white/5 bg-white/5 hover:bg-white/10'
                      }`}
                      disabled={quizSubmitted}
                    >
                      <span className={`h-6 w-6 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                        isSelected ? 'bg-blue-500 text-white' : 'bg-slate-900 text-slate-400'
                      }`}>{opt.key}</span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Submitted Feedback details */}
              {quizSubmitted && quizResult && (
                <div className={`p-3 rounded-xl border text-xs leading-relaxed flex flex-col gap-1.5 ${
                  quizResult.correct 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  <div className="flex items-center gap-1 font-bold">
                    {quizResult.correct ? <Check className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                    <span>{quizResult.correct ? 'Correct! +50 XP Awarded' : 'Incorrect Answer'}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed mt-1">
                    {quiz.explanation}
                  </p>
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-2 border-t border-white/5 pt-3 mt-2">
                {!quizSubmitted ? (
                  <button
                    onClick={handleQuizSubmit}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-6 rounded-xl text-xs cursor-pointer"
                    disabled={!selectedOption}
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    onClick={() => setQuizModalOpen(false)}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-6 rounded-xl text-xs cursor-pointer"
                  >
                    Continue Syllabus
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Certificate View Overlay */}
      <AnimatePresence>
        {certificateLevel && (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 print:p-0 print:bg-white">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0f172a] rounded-2xl border-4 border-amber-500/50 p-8 w-full max-w-2xl relative shadow-2xl flex flex-col items-center text-center gap-6 print:border-0 print:bg-white print:text-black print:shadow-none"
            >
              <button 
                onClick={() => setCertificateLevel(null)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 print:hidden"
              >
                <X className="h-6 w-6" />
              </button>

              {/* Certificate Border Badge */}
              <div className="h-20 w-20 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center border-2 border-amber-500/30">
                <Award className="h-10 w-10 fill-amber-500/20" />
              </div>

              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-serif text-amber-500 tracking-wider">CERTIFICATE OF COMPLETION</h1>
                <p className="text-slate-400 font-serif text-sm tracking-wide mt-1">This is proudly presented to</p>
                <h2 className="text-2xl font-bold text-white tracking-widest uppercase mt-2 border-b-2 border-slate-700 pb-2 w-72 mx-auto">
                  {user?.username}
                </h2>
                <p className="text-slate-400 text-xs mt-3 leading-relaxed max-w-sm mx-auto">
                  for successfully passing the syllabus assessments and mastering the competencies of the
                </p>
                <h3 className="text-base font-bold text-blue-400 tracking-wider uppercase mt-1">
                  {certificateLevel} COURSE ON STOCKMENTOR
                </h3>
              </div>

              {/* Cert Meta */}
              <div className="flex justify-between items-center w-full border-t border-white/5 pt-6 text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                <div className="flex flex-col items-start gap-1">
                  <span>Issued Date</span>
                  <span className="font-semibold text-slate-400">{new Date().toLocaleDateString()}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-serif italic text-sm text-slate-400">StockMentor</span>
                  <span className="border-t border-slate-700 w-20 text-center mt-1">Platform Board</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span>Certificate ID</span>
                  <span className="font-semibold text-slate-400">SM-{certificateLevel.substring(0,3)}-{Math.floor(1000 + Math.random()*9000)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 print:hidden">
                <button
                  onClick={handlePrintCertificate}
                  className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-amber-500/10 hover:scale-[1.02]"
                >
                  <Download className="h-4 w-4" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setCertificateLevel(null)}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold py-2.5 px-6 rounded-xl text-xs transition-all cursor-pointer"
                >
                  Return to Syllabus
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
