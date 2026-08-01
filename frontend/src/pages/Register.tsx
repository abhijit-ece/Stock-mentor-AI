import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, KeyRound, User as UserIcon, Mail, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const STARTING_AVATARS = [
  { id: 'avatar_1', color: 'bg-emerald-500/20 text-emerald-400', label: 'Bull' },
  { id: 'avatar_2', color: 'bg-red-500/20 text-red-400', label: 'Bear' },
  { id: 'avatar_3', color: 'bg-amber-500/20 text-amber-400', label: 'Gold' },
  { id: 'avatar_4', color: 'bg-indigo-500/20 text-indigo-400', label: 'Risk' },
];

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('avatar_1');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await register(username.trim(), email.trim(), password, selectedAvatar);
      // Automatically redirect to login after successful signup
      navigate('/login');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try a different username/email.');
    } finally {
      setLoading(false);
    }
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
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 glow-green">
            <TrendingUp className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-2">Get Started</h1>
          <p className="text-xs text-slate-500">Create an account to receive ₹100,000 virtual cash.</p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2 items-start">
            <span className="font-semibold">Error:</span>
            <span>{error}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400">Username</label>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus-within:border-blue-500/50 transition-all">
              <UserIcon className="h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Pick a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400">Email Address</label>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus-within:border-blue-500/50 transition-all">
              <Mail className="h-4 w-4 text-slate-500" />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400">Password</label>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus-within:border-blue-500/50 transition-all">
              <KeyRound className="h-4 w-4 text-slate-500" />
              <input
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Avatar Selector during signup */}
          <div className="flex flex-col gap-2 mt-2">
            <label className="text-xs font-semibold text-slate-400">Choose Starting Persona</label>
            <div className="flex justify-between gap-2">
              {STARTING_AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-xl border text-center transition-all ${
                    selectedAvatar === av.id 
                      ? 'border-blue-500 bg-blue-500/10' 
                      : 'border-white/5 bg-white/5 hover:bg-white/10'
                  }`}
                  disabled={loading}
                >
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${av.color}`}>
                    {(username || 'SM').substring(0,2).toUpperCase()}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">{av.label}</span>
                </button>
              ))}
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
                Registering...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Footnote */}
        <p className="text-xs text-center text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-400 hover:underline font-medium">
            Sign In
          </Link>
        </p>

      </motion.div>
    </div>
  );
};
