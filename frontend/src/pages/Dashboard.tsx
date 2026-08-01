import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Award, 
  Flame, 
  Briefcase, 
  ArrowUpRight, 
  ChevronRight, 
  Loader2, 
  Star,
  Activity
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

export const Dashboard: React.FC = () => {
  const { apiFetch, user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<any>(null);
  const [gainersLosers, setGainersLosers] = useState<any>(null);
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const summaryData = await apiFetch<any>('/api/portfolio/summary');
      setSummary(summaryData);

      const glData = await apiFetch<any>('/api/stocks/gainers-losers');
      setGainersLosers(glData);

      const wlData = await apiFetch<any[]>('/api/stocks/watchlist');
      setWatchlist(wlData);

      const actData = await apiFetch<any[]>('/api/portfolio/dashboard/activity');
      setRecentActivity(actData);

      const charts = await apiFetch<any>('/api/portfolio/charts');
      setChartData(charts.portfolioGrowth || []);

      const achData = await apiFetch<any[]>('/api/portfolio/achievements');
      setAchievements(achData);
    } catch (e) {
      console.error('Error fetching dashboard data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <p className="text-sm text-slate-500 font-medium">Loading Dashboard Workspace...</p>
        </div>
      </div>
    );
  }

  // Formatting currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  };

  const isProfit = summary?.todaysProfitLoss >= 0;
  const isOverallProfit = summary?.overallReturnPct >= 0;

  return (
    <div className="flex flex-col gap-6">
      
      {/* 1. Header Hero Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard Workspace</h1>
          <p className="text-xs text-slate-500">Welcome, {user?.username}. Analyze your portfolio and learning streak metrics.</p>
        </div>
        
        {/* Call to action */}
        <div className="flex gap-3">
          <Link
            to="/trading"
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-md shadow-blue-500/10 hover:scale-[1.02] transition-all cursor-pointer"
          >
            Virtual Trading Desk
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            to="/learning"
            className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold hover:scale-[1.02] transition-all cursor-pointer"
          >
            Start Lessons
          </Link>
        </div>
      </motion.div>

      {/* 2. Top Summary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Portfolio Value */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-5 relative overflow-hidden"
        >
          <div className="absolute right-4 top-4 bg-blue-500/10 text-blue-400 p-2.5 rounded-xl border border-blue-500/15">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-xs font-semibold text-slate-400">Total Portfolio Value</span>
          <h2 className="text-2xl font-bold text-white mt-2 font-mono">
            {formatCurrency(summary?.portfolioValue)}
          </h2>
          <div className="flex items-center gap-1.5 mt-2">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
              isOverallProfit ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              {isOverallProfit ? '+' : ''}{summary?.overallReturnPct.toFixed(2)}% Overall
            </span>
          </div>
        </motion.div>

        {/* Virtual Cash */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5 relative overflow-hidden"
        >
          <div className="absolute right-4 top-4 bg-emerald-500/10 text-emerald-400 p-2.5 rounded-xl border border-emerald-500/15">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-xs font-semibold text-slate-400">Virtual Cash Balance</span>
          <h2 className="text-2xl font-bold text-white mt-2 font-mono">
            {formatCurrency(summary?.virtualCash)}
          </h2>
          <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-2 font-medium">
            <span>Locked in stocks: {formatCurrency(summary?.totalInvestments)}</span>
          </div>
        </motion.div>

        {/* Today's Profit/Loss */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-5 relative overflow-hidden"
        >
          <div className={`absolute right-4 top-4 p-2.5 rounded-xl border ${
            isProfit 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15' 
              : 'bg-red-500/10 text-red-400 border-red-500/15'
          }`}>
            {isProfit ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
          </div>
          <span className="text-xs font-semibold text-slate-400">Today's Profit / Loss</span>
          <h2 className={`text-2xl font-bold mt-2 font-mono ${isProfit ? 'text-emerald-400 glow-green' : 'text-red-400'}`}>
            {isProfit ? '+' : ''}{formatCurrency(summary?.todaysProfitLoss)}
          </h2>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">Based on previous close indices.</p>
        </motion.div>

        {/* User Learning Metrics */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5 relative overflow-hidden"
        >
          <div className="absolute right-4 top-4 bg-amber-500/10 text-amber-500 p-2.5 rounded-xl border border-amber-500/15 animate-bounce">
            <Flame className="h-5 w-5 fill-amber-500" />
          </div>
          <span className="text-xs font-semibold text-slate-400">Investment Score</span>
          <h2 className="text-2xl font-bold text-white mt-2 font-mono">
            {summary?.investmentScore} <span className="text-xs text-slate-500">/ 100</span>
          </h2>
          <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-2 font-semibold">
            <span className="flex items-center gap-0.5 text-amber-400">🔥 {summary?.learningStreak} Day Streak</span>
            <span className="flex items-center gap-0.5 text-blue-400">⚡ {summary?.xp} XP</span>
          </div>
        </motion.div>

      </div>

      {/* 3. Growth Chart & Stock Watchlist Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Growth Area Chart (2/3 columns) */}
        <div className="glass-card p-5 lg:col-span-2 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Portfolio Growth Timeline</h3>
              <p className="text-[10px] text-slate-500">Historical performance trends over the last 30 days.</p>
            </div>
            <Link to="/analysis" className="text-xs text-blue-400 hover:underline flex items-center gap-0.5">
              Detailed Charts
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="date" 
                    stroke="#475569" 
                    fontSize={10}
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    domain={['dataMin - 1000', 'dataMax + 1000']}
                    tickFormatter={(v) => `₹${v/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0d1423', 
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#f1f5f9'
                    }}
                    formatter={(v: any) => [formatCurrency(v), 'Valuation']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#growthGrad)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                No growth data available.
              </div>
            )}
          </div>
        </div>

        {/* Watchlist Sidebar (1/3 column) */}
        <div className="glass-card p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-200">My Watchlist</h3>
              <p className="text-[10px] text-slate-500">Tracked stocks and price alerts.</p>
            </div>
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[16.5rem]">
            {watchlist.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-slate-500">
                <Star className="h-8 w-8 opacity-20" />
                <p className="text-xs">Your watchlist is empty.</p>
                <Link to="/trading" className="text-xs text-blue-400 hover:underline">
                  Search Stocks
                </Link>
              </div>
            ) : (
              watchlist.map((stock) => {
                const isWLProfit = stock.changePct >= 0;
                return (
                  <div 
                    key={stock.symbol} 
                    onClick={() => navigate(`/trading?search=${stock.symbol}`)}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all border border-white/0 hover:border-white/5"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{stock.symbol}</p>
                      <p className="text-[10px] text-slate-500 truncate w-32">{stock.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-200">{formatCurrency(stock.price)}</p>
                      <span className={`text-[10px] font-semibold ${isWLProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isWLProfit ? '▲' : '▼'} {Math.abs(stock.changePct).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* 4. Top Gainers/Losers & Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Gainers & Losers Tab Pane (2/3 columns) */}
        <div className="glass-card p-5 lg:col-span-2 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Market Movers</h3>
              <p className="text-[10px] text-slate-500">Simulated price changes based on daily indices.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Top Gainers */}
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                Top Gainers
              </h4>
              <div className="flex flex-col gap-2">
                {gainersLosers?.gainers?.map((stock: any) => (
                  <div 
                    key={stock.symbol}
                    onClick={() => navigate(`/trading?search=${stock.symbol}`)}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10 hover:border-emerald-500/30 transition-all cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-200">{stock.symbol}</p>
                      <span className="text-[9px] text-slate-500">{stock.sector}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-200">{formatCurrency(stock.price)}</p>
                      <span className="text-[10px] text-emerald-400 font-semibold">+{(stock.changePct).toFixed(2)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Losers */}
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-semibold text-red-400 flex items-center gap-1">
                <TrendingDown className="h-4 w-4" />
                Top Losers
              </h4>
              <div className="flex flex-col gap-2">
                {gainersLosers?.losers?.map((stock: any) => (
                  <div 
                    key={stock.symbol}
                    onClick={() => navigate(`/trading?search=${stock.symbol}`)}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-red-500/5 border border-red-500/10 hover:border-red-500/30 transition-all cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-200">{stock.symbol}</p>
                      <span className="text-[9px] text-slate-500">{stock.sector}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-200">{formatCurrency(stock.price)}</p>
                      <span className="text-[10px] text-red-400 font-semibold">{(stock.changePct).toFixed(2)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Recent Activity (1/3 column) */}
        <div className="glass-card p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Recent Activity</h3>
              <p className="text-[10px] text-slate-500">Your latest platform actions.</p>
            </div>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[16.5rem]">
            {recentActivity.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500">
                No recent trades or quiz actions.
              </div>
            ) : (
              recentActivity.map((act) => {
                const isBuy = act.type === 'BUY';
                return (
                  <div key={act.id} className="p-3 rounded-xl bg-white/5 border border-white/0 flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isBuy ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {act.type}
                      </span>
                      <span className="text-[9px] text-slate-500">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs mt-1">
                      <span className="font-semibold text-slate-300">{act.symbol}</span>
                      <span className="font-mono text-slate-400">
                        {act.quantity} shares @ {formatCurrency(act.price)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* 5. Achievements Showcase Section */}
      <div className="glass-card p-5 flex flex-col gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-200">Achievements & Badges Showcase</h3>
          <p className="text-[10px] text-slate-500">Master virtual trading techniques to unlock medals and bonus XP rewards.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-2">
          {achievements.map((badge) => {
            const unlocked = badge.unlocked;
            return (
              <div 
                key={badge.key}
                className={`p-4 rounded-2xl border text-center flex flex-col items-center gap-2.5 transition-all relative ${
                  unlocked 
                    ? 'bg-blue-600/5 border-blue-500/20 shadow-md shadow-blue-500/5 hover:scale-[1.02]' 
                    : 'bg-white/0 border-white/5 opacity-50'
                }`}
              >
                {/* Medal Icon Badge */}
                <div className={`h-12 w-12 rounded-full flex items-center justify-center border font-bold text-sm relative ${
                  unlocked 
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 border-amber-300 glow-amber' 
                    : 'bg-slate-800 text-slate-500 border-slate-700'
                }`}>
                  <Award className="h-6 w-6" />
                  {unlocked && (
                    <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border border-slate-950 text-[8px] font-bold">✓</span>
                  )}
                </div>

                <div>
                  <h4 className={`text-xs font-bold ${unlocked ? 'text-slate-100' : 'text-slate-500'}`}>{badge.name}</h4>
                  <p className="text-[9px] text-slate-500 mt-1 leading-normal line-clamp-2 h-7">{badge.description}</p>
                </div>

                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                  unlocked ? 'bg-blue-500/10 text-blue-400' : 'bg-slate-800 text-slate-600'
                }`}>
                  +{badge.xpReward} XP
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
