import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HelpCircle, 
  Check, 
  Loader2, 
  AlertCircle, 
  ArrowRight,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

export const DailyChallenge: React.FC = () => {
  const { apiFetch, user, refreshProfile } = useAuth();

  const [challenge, setChallenge] = useState<any>(null);
  const [selectedChoice, setSelectedChoice] = useState<'A' | 'B' | null>(null);
  const [rationale, setRationale] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  const fetchData = async () => {
    try {
      const activeChallenge = await apiFetch<any>('/api/challenges/active');
      setChallenge(activeChallenge);

      const allSubmissions = await apiFetch<any[]>('/api/challenges/submissions');

      // Check if already completed
      const completed = allSubmissions.find(s => s.challengeId === activeChallenge.id);
      if (completed) {
        setSubmissionResult({
          choice: completed.choice,
          explanation: activeChallenge.explanation,
          xpEarned: completed.xpEarned,
          completedBefore: true
        });
      }
    } catch (e: any) {
      console.error(e);
      setError('Failed to fetch the daily challenge. Check again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge || !selectedChoice || !rationale.trim()) {
      setError('Please choose an option and write down your reasoning.');
      return;
    }

    setSubmitLoading(true);
    setError(null);

    try {
      const result = await apiFetch<any>(`/api/challenges/submit/${challenge.id}`, {
        method: 'POST',
        body: JSON.stringify({
          choice: selectedChoice,
          rationale: rationale.trim()
        })
      });

      setSubmissionResult(result);
      
      // Trigger confetti blast!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      await refreshProfile();
    } catch (e: any) {
      setError(e.message || 'Submission failed.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Daily Challenge</h1>
        <p className="text-xs text-slate-500">Examine a financial market scenario, make an allocation choice, and earn XP.</p>
      </div>

      {challenge ? (
        <div className="flex flex-col gap-6">
          
          {/* Main Challenge Scenario Card */}
          <div className="glass-card p-6 border-blue-500/10 relative overflow-hidden">
            <div className="absolute right-4 top-4 text-blue-500/10">
              <HelpCircle className="h-16 w-16" />
            </div>
            
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Active Scenario</span>
            <span className="text-[10px] text-slate-500 float-right font-medium">Reward: {challenge.rewardXp} XP</span>
            
            <h3 className="text-sm font-bold text-white mt-2 leading-relaxed">
              {challenge.scenarioText}
            </h3>

            {challenge.budget && (
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 font-semibold bg-white/5 border border-white/5 w-fit px-3 py-1.5 rounded-xl">
                <span>Scenario Capital:</span>
                <span className="text-emerald-400 font-mono">₹{challenge.budget.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Submissions Section */}
          <AnimatePresence>
            {!submissionResult ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-card p-6"
              >
                <h4 className="text-xs font-bold text-slate-200 mb-4 uppercase tracking-wider">Choose Your Allocation</h4>
                
                {error && (
                  <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2 items-start">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Option A */}
                    <button
                      type="button"
                      onClick={() => setSelectedChoice('A')}
                      className={`p-4 rounded-xl border text-left text-xs transition-all flex gap-3 items-center ${
                        selectedChoice === 'A'
                          ? 'border-blue-500 bg-blue-500/10 text-blue-400 font-semibold shadow-md'
                          : 'border-white/5 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className={`h-6 w-6 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                        selectedChoice === 'A' ? 'bg-blue-500 text-white' : 'bg-slate-900 text-slate-400'
                      }`}>A</span>
                      <span>{challenge.optionA}</span>
                    </button>

                    {/* Option B */}
                    <button
                      type="button"
                      onClick={() => setSelectedChoice('B')}
                      className={`p-4 rounded-xl border text-left text-xs transition-all flex gap-3 items-center ${
                        selectedChoice === 'B'
                          ? 'border-blue-500 bg-blue-500/10 text-blue-400 font-semibold shadow-md'
                          : 'border-white/5 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className={`h-6 w-6 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                        selectedChoice === 'B' ? 'bg-blue-500 text-white' : 'bg-slate-900 text-slate-400'
                      }`}>B</span>
                      <span>{challenge.optionB}</span>
                    </button>

                  </div>

                  {/* Rationale Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Explain Your Reasoning</label>
                    <textarea
                      placeholder="Why did you choose this allocation? Explain using fundamental analysis or risk-management principles..."
                      value={rationale}
                      onChange={(e) => setRationale(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-24 resize-none leading-relaxed"
                      required
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all duration-300 shadow-lg shadow-blue-500/10 hover:scale-[1.01] cursor-pointer disabled:opacity-50"
                    disabled={submitLoading || !selectedChoice}
                  >
                    {submitLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Evaluating Rationale...
                      </>
                    ) : (
                      <>
                        Submit Solution
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden"
              >
                <div className="absolute right-4 top-4 text-emerald-400/20">
                  <Sparkles className="h-10 w-10 animate-pulse" />
                </div>
                <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-4 uppercase tracking-wider">
                  <Check className="h-4 w-4 stroke-2" />
                  Challenge Completed! {submissionResult.completedBefore ? '' : `+${submissionResult.xpEarned} XP`}
                </h4>

                <div className="flex flex-col gap-4">
                  <div className="text-xs text-slate-300 leading-relaxed border-b border-white/5 pb-4">
                    <span className="font-semibold text-slate-200">Your Chosen Path:</span> Option {submissionResult.choice}
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 mb-2">
                      <BookOpen className="h-4 w-4 text-blue-400" />
                      Mentor Coach Scenario Explanation
                    </h5>
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-slate-950/40 p-4 rounded-xl border border-white/5">
                      {submissionResult.explanation}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      ) : (
        <div className="glass-card p-8 text-center text-slate-500 text-xs py-16">
          No daily challenges available at this time. Check back later!
        </div>
      )}

    </div>
  );
};
