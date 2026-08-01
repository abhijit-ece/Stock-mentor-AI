import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Play, 
  Calendar, 
  Briefcase, 
  ArrowRight, 
  ChevronRight, 
  Loader2, 
  Newspaper, 
  AlertCircle,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const StockReplay: React.FC = () => {
  const { apiFetch, user } = useAuth();

  const [activeSession, setActiveSession] = useState<any>(null);
  const [startDateStr, setStartDateStr] = useState('2020-01-01');
  const [loading, setLoading] = useState(true);
  
  // Replay Trade Forms
  const [selectedSymbol, setSelectedSymbol] = useState<string>('TCS');
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState('');

  // States
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [priceHistory, setPriceHistory] = useState<any[]>([]);

  const fetchActiveSession = async () => {
    try {
      const data = await apiFetch<any>('/api/replay/active');
      setActiveSession(data);
      if (data) {
        const hist = await apiFetch<any[]>(`/api/replay/history/${selectedSymbol}`);
        setPriceHistory(hist);
      }
    } catch {
      // 404 means no active session, which is fine
      setActiveSession(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Load history when stock symbol or replay date changes
  useEffect(() => {
    if (activeSession && selectedSymbol) {
      const fetchHistory = async () => {
        try {
          const hist = await apiFetch<any[]>(`/api/replay/history/${selectedSymbol}`);
          setPriceHistory(hist);
        } catch (e) {
          console.error('Failed to fetch replay history', e);
        }
      };
      fetchHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSymbol, activeSession?.currentDate]);

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await apiFetch('/api/replay/start', {
        method: 'POST',
        body: JSON.stringify({ startDate: startDateStr })
      });
      await fetchActiveSession();
    } catch (e: any) {
      setError(e.message || 'Failed to start session.');
      setLoading(false);
    }
  };

  const handleAdvanceDay = async () => {
    setActionLoading(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch('/api/replay/advance', { method: 'POST' });
      await fetchActiveSession();
      setMessage('Timeline advanced 1 business day.');
    } catch (e: any) {
      setError(e.message || 'Failed to advance day.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReplayOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }
    setActionLoading(true);
    setError(null);
    setMessage(null);

    try {
      await apiFetch('/api/replay/trade', {
        method: 'POST',
        body: JSON.stringify({
          symbol: selectedSymbol,
          quantity,
          type: tradeType,
          reason: reason.trim() || 'Simulated Replay Trade'
        })
      });

      setMessage(`${tradeType} order executed in replay workspace.`);
      setQuantity(1);
      setReason('');
      await fetchActiveSession();
    } catch (e: any) {
      setError(e.message || 'Trade failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val);
  };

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
        <h1 className="text-2xl font-bold text-white">Stock Replay Workspace</h1>
        <p className="text-xs text-slate-500">Pick a historical date, receive virtual cash, and trade with day-specific stock prices and news.</p>
      </div>

      <AnimatePresence mode="wait">
        {!activeSession ? (
          
          // SETUP STATE
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="glass-card p-6 max-w-md mx-auto w-full"
          >
            <div className="flex flex-col items-center gap-3 mb-6 text-center">
              <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 glow-blue">
                <Play className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-white">Initiate Simulation</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Start a historical sandbox session. Choose a calendar month in the year 2020 to begin.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2 items-start">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleStartSession} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Choose Starting Date</label>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <input
                    type="date"
                    min="2020-01-01"
                    max="2020-12-01"
                    value={startDateStr}
                    onChange={(e) => setStartDateStr(e.target.value)}
                    className="bg-transparent text-sm w-full focus:outline-none text-slate-200"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all duration-300 shadow-lg shadow-blue-500/10 hover:scale-[1.01] cursor-pointer"
              >
                Launch Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </motion.div>

        ) : (
          
          // ACTIVE REPLAY WORKSPACE
          <motion.div
            key="workspace"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            
            {/* LEFT & MID COLUMNS (Workspace details & controls) */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Workspace Header Toolbar */}
              <div className="glass-card p-5 flex flex-wrap justify-between items-center gap-4 border-blue-500/15">
                <div>
                  <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Active Simulation Workspace</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="h-5 w-5 text-blue-400" />
                    <h2 className="text-lg font-bold text-white">
                      {new Date(activeSession.currentDate).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAdvanceDay}
                    className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-semibold py-2.5 px-6 rounded-xl text-xs shadow-md shadow-emerald-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Advance Next Day
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Tickers Board */}
              <div className="glass-card p-5 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-200">Simulated Stocks Exchange</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {activeSession.stocks.map((s: any) => {
                    const isGainer = s.price >= s.prevPrice;
                    const changePct = ((s.price - s.prevPrice) / s.prevPrice) * 100;
                    const isSelected = selectedSymbol === s.symbol;
                    
                    return (
                      <div
                        key={s.symbol}
                        onClick={() => setSelectedSymbol(s.symbol)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-blue-500 bg-blue-500/10' 
                            : 'border-white/5 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <p className="text-xs font-bold text-white">{s.symbol}</p>
                        <p className="text-sm font-bold text-slate-200 mt-1 font-mono">{formatCurrency(s.price)}</p>
                        <span className={`text-[9px] font-semibold flex items-center gap-0.5 mt-1 ${
                          isGainer ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                          {isGainer ? '▲' : '▼'} {Math.abs(changePct).toFixed(1)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Technical Chart */}
              {activeSession && priceHistory.length > 0 && (
                <div className="glass-card p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-slate-200">Replay Price Chart ({selectedSymbol})</h3>
                    <span className="text-[10px] text-slate-500 font-medium">15-Day Timeline (Bounded)</span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={priceHistory}>
                        <XAxis dataKey="date" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} domain={['dataMin - 50', 'dataMax + 50']} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '10px', color: '#f1f5f9' }}
                          formatter={(v: any) => [formatCurrency(v), 'Price']}
                        />
                        <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* News Terminal */}
              <div className="glass-card p-5 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute right-4 top-4 text-blue-400/10">
                  <Newspaper className="h-12 w-12" />
                </div>
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-blue-400" />
                  Historical News Feed
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-white/5">
                  "{activeSession.news}"
                </p>
              </div>

              {/* Replay Holdings Table */}
              <div className="glass-card p-5 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-200">Replay Position Holdings</h3>
                <div className="overflow-x-auto">
                  {activeSession.holdings.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No holdings in this simulation. Purchase shares using the Replay Panel.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs leading-normal">
                      <thead>
                        <tr className="border-b border-white/5 text-slate-500 font-semibold uppercase">
                          <th className="py-2.5 px-2">Stock</th>
                          <th className="py-2.5 px-2">Quantity</th>
                          <th className="py-2.5 px-2">Avg Buy</th>
                          <th className="py-2.5 px-2">Current</th>
                          <th className="py-2.5 px-2 text-right">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeSession.holdings.map((h: any) => {
                          const stockData = activeSession.stocks.find((s: any) => s.symbol === h.symbol);
                          const currentPrice = stockData ? stockData.price : h.avgBuyPrice;
                          return (
                            <tr key={h.symbol} className="border-b border-white/5">
                              <td className="py-2.5 px-2 font-bold text-white">{h.symbol}</td>
                              <td className="py-2.5 px-2 text-slate-300 font-mono">{h.quantity}</td>
                              <td className="py-2.5 px-2 text-slate-300 font-mono">{formatCurrency(h.avgBuyPrice)}</td>
                              <td className="py-2.5 px-2 text-slate-300 font-mono">{formatCurrency(currentPrice)}</td>
                              <td className="py-2.5 px-2 text-right text-slate-200 font-bold font-mono">
                                {formatCurrency(currentPrice * h.quantity)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN (Replay values & order submission) */}
            <div className="flex flex-col gap-6">
              
              {/* Valuation Dashboard */}
              <div className="glass-card p-5 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute right-4 top-4 text-emerald-500/10">
                  <Briefcase className="h-10 w-10" />
                </div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase">Valuation Summary</span>
                
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Total Portfolio Value:</span>
                    <span className="font-bold text-white font-mono">{formatCurrency(activeSession.portfolioValue)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Replay Cash Available:</span>
                    <span className="font-bold text-emerald-400 font-mono">{formatCurrency(activeSession.cash)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Replay Holdings Value:</span>
                    <span className="font-bold text-blue-400 font-mono">{formatCurrency(activeSession.holdingsValue)}</span>
                  </div>
                </div>
              </div>

              {/* Replay Order Execution Panel */}
              <div className="glass-card p-5 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-200">Replay Order Desk ({selectedSymbol})</h3>

                {/* BUY/SELL Toggle */}
                <div className="grid grid-cols-2 bg-slate-900 border border-white/5 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setTradeType('BUY')}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      tradeType === 'BUY' 
                        ? 'bg-blue-600 text-white' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    BUY
                  </button>
                  <button
                    type="button"
                    onClick={() => setTradeType('SELL')}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      tradeType === 'SELL' 
                        ? 'bg-amber-600 text-white' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    SELL
                  </button>
                </div>

                <form onSubmit={handleReplayOrder} className="flex flex-col gap-4">
                  {/* Quantity */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Replay Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500/50 text-white font-mono"
                      required
                    />
                  </div>

                  {/* Rationale Journal input */}
                  {tradeType === 'BUY' && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400">Replay Rationale</label>
                      <textarea
                        placeholder="Why execute this transaction with only this day's information?"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-16 resize-none"
                      />
                    </div>
                  )}

                  {/* Status Alerts */}
                  {error && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2 items-start">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {message && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex gap-2 items-start">
                      <Check className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{message}</span>
                    </div>
                  )}

                  {/* Place Order */}
                  <button
                    type="submit"
                    className={`py-3 rounded-xl text-xs font-bold text-white hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex justify-center items-center gap-2 ${
                      tradeType === 'BUY' 
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 shadow-md shadow-blue-500/10' 
                        : 'bg-gradient-to-r from-amber-500 to-amber-600 shadow-md shadow-amber-500/10'
                    }`}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      `EXECUTE ${tradeType} ORDER`
                    )}
                  </button>
                </form>
              </div>

              {/* End Simulation Button */}
              <button
                onClick={() => {
                  if (window.confirm("Are you sure you want to exit this replay session? Your active simulation state will be lost.")) {
                    setActiveSession(null);
                  }
                }}
                className="w-full text-center py-2.5 rounded-xl border border-red-500/20 text-red-400/80 hover:bg-red-500/10 hover:text-red-400 text-xs transition-all cursor-pointer"
              >
                Terminate Active Simulation
              </button>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
