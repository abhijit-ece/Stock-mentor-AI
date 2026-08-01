import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, KeyRound, User as UserIcon, Loader2, Info } from 'lucide-react';
import { motion } from 'framer-motion';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError(null);
    setInfoMessage(null);

    try {
      await login(username.trim(), password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!username.trim()) {
      setError('Please enter your username first so we can find your account.');
      return;
    }
    setError(null);
    setInfoMessage(`A password recovery email has been sent to the registered address for "${username}". (Simulated)`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080c14] relative p-4 overflow-hidden">
      
      {/* Background glow highlights */}
      <div className="absolute top-1/4 left-1/4 h-80 w-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-card p-8 border border-white/5 relative z-10 shadow-2xl"
      >
        {/* Header Logo */}
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 glow-green">
            <TrendingUp className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-2">Welcome Back</h1>
          <p className="text-xs text-slate-500">Learn to invest using virtual money on StockMentor.</p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2 items-start">
            <span className="font-semibold">Error:</span>
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs flex gap-2 items-start">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400">Username</label>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus-within:border-blue-500/50 transition-all">
              <UserIcon className="h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-400">Password</label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-[10px] text-blue-400 hover:underline"
                disabled={loading}
              >
                Forgot Password?
              </button>
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus-within:border-blue-500/50 transition-all">
              <KeyRound className="h-4 w-4 text-slate-500" />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
                disabled={loading}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-4 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footnote */}
        <p className="text-xs text-center text-slate-500 mt-8">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-400 hover:underline font-medium">
            Create an Account
          </Link>
        </p>

      </motion.div>
    </div>
  );
};
