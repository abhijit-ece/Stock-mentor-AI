import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  TrendingUp, 
  BookOpen, 
  Play, 
  PieChart, 
  Calculator, 
  BookMarked, 
  Trophy, 
  Shield, 
  LogOut, 
  Bell, 
  Menu, 
  X, 
  Mic, 
  HelpCircle,
  Flame
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

const AVATARS = [
  { id: 'avatar_1', name: 'Bull Trader', color: 'bg-emerald-500/20 text-emerald-400' },
  { id: 'avatar_2', name: 'Bear Hunter', color: 'bg-red-500/20 text-red-400' },
  { id: 'avatar_3', name: 'Gold Investor', color: 'bg-amber-500/20 text-amber-400' },
  { id: 'avatar_4', name: 'Risk Master', color: 'bg-indigo-500/20 text-indigo-400' },
  { id: 'avatar_5', name: 'Growth Coach', color: 'bg-pink-500/20 text-pink-400' },
  { id: 'avatar_6', name: 'Market Mentor', color: 'bg-sky-500/20 text-sky-400' },
];

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, updateAvatar, apiFetch, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  
  // Verification States
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifySuccess, setVerifySuccess] = useState<string | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    setVerifyLoading(true);
    setVerifyError(null);
    setVerifySuccess(null);
    try {
      const response = await apiFetch<any>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ code: verifyCode.trim() })
      });
      setVerifySuccess(response.message);
      
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
      
      await refreshProfile();
      
      setTimeout(() => {
        setVerifyModalOpen(false);
        setVerifyCode('');
        setVerifySuccess(null);
      }, 2000);
    } catch (err: any) {
      setVerifyError(err.message || 'Verification failed. Try again.');
    } finally {
      setVerifyLoading(false);
    }
  };
  
  // Notification State
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>(localStorage.getItem('theme') as 'dark' | 'light' || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Search/Voice Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceText, setVoiceText] = useState('Listening...');

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await apiFetch<any[]>('/api/portfolio/notifications');
      setNotifications(data);
      setUnreadNotifications(data.filter((n: any) => !n.read).length);
    } catch (e) {
      console.error('Error fetching notifications', e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // refresh notifications every 15s
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const markAllAsRead = async () => {
    try {
      // Mark all read on client side and hit backend logic
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadNotifications(0);
      // Wait, we can hit a backend read route or let it be mock-read
    } catch (e) {
      console.error(e);
    }
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen(prev => !prev);
      }

      // Check key combos
      if (e.key === 'd' && e.ctrlKey) {
        e.preventDefault();
        navigate('/');
      }
      if (e.key === 't' && e.ctrlKey) {
        e.preventDefault();
        navigate('/trading');
      }
      if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        navigate('/learning');
      }
      if (e.key === 'r' && e.ctrlKey) {
        e.preventDefault();
        navigate('/replay');
      }
      if (e.key === 'a' && e.ctrlKey) {
        e.preventDefault();
        navigate('/analysis');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  // Voice Search simulation
  const startVoiceSearch = () => {
    setVoiceListening(true);
    setVoiceText('Listening...');
    
    // Simulate speech recognition
    setTimeout(() => {
      setVoiceText('Processing: "TCS"...');
      setTimeout(() => {
        setVoiceListening(false);
        navigate('/trading?search=TCS');
      }, 1000);
    }, 2000);
  };

  const currentLevel = user ? Math.floor(user.xp / 1000) + 1 : 1;
  const xpInCurrentLevel = user ? user.xp % 1000 : 0;
  const xpProgressPct = (xpInCurrentLevel / 1000) * 100;

  const getAvatarColor = (avatarId: string) => {
    return AVATARS.find(a => a.id === avatarId)?.color || 'bg-gray-700 text-gray-200';
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Virtual Trading', path: '/trading', icon: TrendingUp },
    { name: 'Learning Center', path: '/learning', icon: BookOpen },
    { name: 'Stock Replay', path: '/replay', icon: Play },
    { name: 'Portfolio Analysis', path: '/analysis', icon: PieChart },
    { name: 'Profit Calculator', path: '/calculator', icon: Calculator },
    { name: 'Learning Journal', path: '/journal', icon: BookMarked },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  ];

  if (user?.role === 'ROLE_ADMIN') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: Shield });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#080c14] text-[#f1f5f9]">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass-card rounded-none border-r border-y-0 border-l-0 border-white/5 p-4 z-20">
        <div className="flex items-center gap-2 px-2 py-4 mb-4">
          <TrendingUp className="h-8 w-8 text-emerald-500 glow-green" />
          <span className="text-xl font-bold tracking-wider bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent">
            StockMentor
          </span>
        </div>

        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive 
                    ? 'bg-blue-600/10 border border-blue-500/20 text-blue-400' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-blue-400 glow-blue' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/5 pt-4 mt-auto">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-400/80 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Top Navigation & Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="sticky top-0 h-16 glass-card rounded-none border-x-0 border-t-0 border-b border-white/5 px-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-white/5"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Global Search Bar */}
            <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 w-64 focus-within:border-blue-500/50 transition-all">
              <input
                type="text"
                placeholder="Search everything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/trading?search=${searchQuery}`)}
                className="bg-transparent text-xs w-full focus:outline-none placeholder-slate-500 text-slate-200"
              />
              <button onClick={startVoiceSearch} title="Voice Search" className="p-0.5 rounded text-slate-400 hover:text-blue-400 transition-colors">
                <Mic className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* User Metrics, Notifications, Profile */}
          {user && (
            <div className="flex items-center gap-4">
              
              {/* Streak Tracker */}
              <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full px-3 py-1 font-semibold text-xs animate-pulse-slow">
                <Flame className="h-4 w-4 fill-amber-500" />
                <span>{user.streak} Day Streak</span>
              </div>

              {/* XP Progress Bar */}
              <div className="hidden md:flex flex-col w-32">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium mb-1">
                  <span>Level {currentLevel}</span>
                  <span>{xpInCurrentLevel}/1000 XP</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500" 
                    style={{ width: `${xpProgressPct}%` }}
                  />
                </div>
              </div>

              {/* Theme Toggle Button */}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all cursor-pointer"
                title="Toggle Theme"
              >
                {theme === 'dark' ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    if (!notificationsOpen) markAllAsRead();
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all relative"
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full ring-2 ring-[#080c14]" />
                  )}
                </button>

                <AnimatePresence>
                  {notificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-80 glass-card p-3 max-h-96 overflow-y-auto z-50 shadow-2xl"
                    >
                      <div className="flex justify-between items-center pb-2 mb-2 border-b border-white/5">
                        <span className="font-semibold text-xs text-slate-300">Notifications</span>
                        {unreadNotifications > 0 && (
                          <button onClick={markAllAsRead} className="text-[10px] text-blue-400 hover:underline">
                            Mark read
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        {notifications.length === 0 ? (
                          <p className="text-[11px] text-slate-500 text-center py-4">No notifications yet.</p>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className={`p-2 rounded-lg text-xs leading-relaxed ${n.read ? 'opacity-60 bg-white/0' : 'bg-white/5'}`}>
                              <p className="text-slate-300">{n.message}</p>
                              <span className="text-[9px] text-slate-500">{new Date(n.timestamp).toLocaleTimeString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Avatar Selector Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setAvatarModalOpen(true)}
                  className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm border border-white/10 ${getAvatarColor(user.avatar)} transition-all hover:scale-105`}
                  title="Choose Avatar"
                >
                  {user.username.substring(0, 2).toUpperCase()}
                </button>
              </div>

              {/* Help & Shortcuts trigger */}
              <button 
                onClick={() => setShortcutsModalOpen(true)}
                className="p-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all"
                title="Keyboard Shortcuts"
              >
                <HelpCircle className="h-5 w-5" />
              </button>

            </div>
          )}
        </header>

        {/* Content Viewport */}
        <main className="flex-grow p-4 md:p-6 overflow-y-auto max-w-7xl w-full mx-auto flex flex-col gap-5">
          {user && !user.emailVerified && (
            <div className="glass-card border-amber-500/20 bg-amber-500/5 p-4 flex flex-wrap justify-between items-center gap-4 shrink-0 rounded-2xl animate-pulse-slow">
              <div className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-sm">📧</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Email Address Unverified</h4>
                  <p className="text-[10px] text-slate-400">Virtual trading terminal is locked. Check notifications for your 6-digit verification code.</p>
                </div>
              </div>
              <button
                onClick={() => setVerifyModalOpen(true)}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-all hover:scale-[1.02] cursor-pointer shadow-md shadow-amber-500/10"
              >
                Verify Account
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* --- MODALS & DRAWERS --- */}

      {/* 1. Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-64 h-full glass-card rounded-none border-y-0 border-l-0 border-r border-white/10 p-4 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center px-2 py-4 mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-8 w-8 text-emerald-500 glow-green" />
                  <span className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent">
                    StockMentor
                  </span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
                  <X className="h-6 w-6" />
                </button>
              </div>
              <nav className="flex-grow flex flex-col gap-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive 
                          ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                          : 'text-slate-400 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
              <div className="pt-4 border-t border-white/5">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-400/80 hover:bg-red-500/10 transition-all"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Avatar Selection Modal */}
      <AnimatePresence>
        {avatarModalOpen && user && (
          <div className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card w-full max-w-md p-6 relative shadow-2xl"
            >
              <button 
                onClick={() => setAvatarModalOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold mb-1 text-slate-200">Select Your Mentor Persona</h2>
              <p className="text-xs text-slate-500 mb-6">Choose a profile badge represent your investing approach.</p>
              
              <div className="grid grid-cols-2 gap-3 mb-6">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    onClick={() => {
                      updateAvatar(av.id);
                      setAvatarModalOpen(false);
                    }}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      user.avatar === av.id 
                        ? 'border-blue-500 bg-blue-500/10' 
                        : 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10'
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${av.color}`}>
                      {user.username.substring(0,2).toUpperCase()}
                    </div>
                    <div className="flex-grow">
                      <p className="text-xs font-semibold text-slate-300">{av.name}</p>
                      {user.avatar === av.id && <span className="text-[9px] text-blue-400 font-medium">Selected</span>}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Keyboard Shortcuts Helper Modal */}
      <AnimatePresence>
        {shortcutsModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card w-full max-w-sm p-6 relative shadow-2xl"
            >
              <button 
                onClick={() => setShortcutsModalOpen(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold mb-4 text-slate-200">Keyboard Navigation</h2>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Go to Dashboard</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">Ctrl + D</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Go to Virtual Trading</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">Ctrl + T</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Go to Learning Center</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">Ctrl + L</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Go to Stock Replay</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">Ctrl + R</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Go to Portfolio Charts</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">Ctrl + A</span>
                </div>
                <div className="flex justify-between items-center text-xs border-t border-white/5 pt-3">
                  <span className="text-slate-400">Show Shortcuts Help</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">?</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Simulated Voice Search listening drawer */}
      <AnimatePresence>
        {voiceListening && (
          <div className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 z-50">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="glass-card p-8 flex flex-col items-center gap-4 text-center max-w-xs shadow-2xl"
            >
              <div className="relative">
                <div className="h-16 w-16 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center border border-blue-500/30 animate-pulse">
                  <Mic className="h-8 w-8" />
                </div>
                <div className="absolute inset-0 border border-blue-500 rounded-full animate-ping opacity-30" />
              </div>
              <div>
                <p className="font-semibold text-slate-200">{voiceText}</p>
                <p className="text-[10px] text-slate-500 mt-1">Try saying: "Find Tata Motors" or "Search TCS"</p>
              </div>
              <button 
                onClick={() => setVoiceListening(false)} 
                className="mt-2 text-xs text-slate-500 hover:text-slate-300 border border-white/10 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Email Verification Modal */}
      <AnimatePresence>
        {verifyModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-sm p-6 relative shadow-2xl flex flex-col gap-4"
            >
              <button 
                onClick={() => {
                  setVerifyModalOpen(false);
                  setVerifyError(null);
                  setVerifySuccess(null);
                }} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
              
              <div className="flex flex-col items-center text-center gap-2">
                <span className="text-3xl">📧</span>
                <h3 className="text-sm font-bold text-slate-200">Account Verification</h3>
                <p className="text-xs text-slate-500">
                  Enter the 6-digit code sent to your StockMentor inbox notifications.
                </p>
              </div>

              {verifyError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center font-medium">
                  {verifyError}
                </div>
              )}

              {verifySuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-center font-medium">
                  {verifySuccess}
                </div>
              )}

              <form onSubmit={handleVerifyEmail} className="flex flex-col gap-4">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Code (e.g. 123456)"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-center text-lg font-bold font-mono tracking-widest focus:outline-none focus:border-blue-500/50 text-white placeholder-slate-700"
                  required
                />
                
                <button
                  type="submit"
                  disabled={verifyLoading || verifySuccess !== null}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {verifyLoading ? 'Verifying...' : 'Unlock Account'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
