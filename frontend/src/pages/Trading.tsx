import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Star, 
  Loader2, 
  Check, 
  AlertCircle, 
  BookMarked,
  Sparkles
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export const Trading: React.FC = () => {
  const { apiFetch, user, refreshProfile } = useAuth();
  const location = useLocation();

  // Search Ticker
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';

  const [stocks, setStocks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [holdings, setHoldings] = useState<any[]>([]);
  const [watchlist, setWatchlist] = useState<any[]>([]);
  
  // Trading Form
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState('');
  const [expectedResult, setExpectedResult] = useState('');
  
  // States
  const [loading, setLoading] = useState(true);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mentorInsights, setMentorInsights] = useState<string | null>(null);

  // Chart Data
  const [priceHistory, setPriceHistory] = useState<any[]>([]);

  const fetchInitialData = async () => {
    try {
      const allStocks = await apiFetch<any[]>('/api/stocks');
      setStocks(allStocks);

      // Select initial stock
      const searchTarget = searchQuery.trim().toUpperCase();
      let matchedStock = allStocks.find(s => s.symbol === searchTarget);
      if (!matchedStock && allStocks.length > 0) {
        matchedStock = allStocks[0];
      }
      setSelectedStock(matchedStock);

      const userHoldings = await apiFetch<any[]>('/api/portfolio/holdings');
      setHoldings(userHoldings);

      const wlData = await apiFetch<any[]>('/api/stocks/watchlist');
      setWatchlist(wlData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update chart when selected stock changes
  useEffect(() => {
    if (selectedStock) {
      // Generate mock historical price chart for the stock based on current price
      const price = selectedStock.price;
      const history = [];
      const today = new Date();
      for (let i = 15; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        // waves based on index
        const wave = 0.03 * Math.sin(i / 2.0) + 0.01 * Math.cos(i / 5.0);
        history.push({
          date: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
          price: +(price * (1.0 - wave)).toFixed(2)
        });
      }
      setPriceHistory(history);
      setMessage(null);
      setMentorInsights(null);
    }
  }, [selectedStock]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      const matches = await apiFetch<any[]>(`/api/stocks/search?q=${searchQuery}`);
      if (matches.length > 0) {
        setSelectedStock(matches[0]);
      } else {
        setMessage({ type: 'error', text: `No stocks match search query "${searchQuery}"` });
      }
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message });
    }
  };

  const handleToggleWatchlist = async () => {
    if (!selectedStock) return;
    try {
      const data = await apiFetch<any>(`/api/stocks/watchlist/toggle/${selectedStock.symbol}`, { method: 'POST' });
      // Refresh watchlist
      const wlData = await apiFetch<any[]>('/api/stocks/watchlist');
      setWatchlist(wlData);
      setMessage({ type: 'success', text: data.message });
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message });
    }
  };

  const executeTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStock) return;
    if (quantity <= 0) {
      setMessage({ type: 'error', text: 'Quantity must be greater than zero.' });
      return;
    }
    if (!reason.trim() || !expectedResult.trim()) {
      setMessage({ type: 'error', text: 'Learning Journal inputs (Reason & Expected Outcome / Lesson Learned) are required for educational trades.' });
      return;
    }

    setTradeLoading(true);
    setMessage(null);
    setMentorInsights(null);

    try {
      const trade = await apiFetch<any>('/api/trades/execute', {
        method: 'POST',
        body: JSON.stringify({
          symbol: selectedStock.symbol,
          quantity,
          type: tradeType,
          reason: reason.trim(),
          expectedResult: expectedResult.trim()
        })
      });

      setMessage({ type: 'success', text: `${tradeType} trade completed successfully!` });
      setMentorInsights(trade.mentorAnalysis);

      // Reset form
      setQuantity(1);
      setReason('');
      setExpectedResult('');

      // Refresh positions & user profile
      const userHoldings = await apiFetch<any[]>('/api/portfolio/holdings');
      setHoldings(userHoldings);
      await refreshProfile();
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setTradeLoading(false);
    }
  };

  const isWatchlisted = watchlist.some(w => w.symbol === selectedStock?.symbol);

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT & MID COLUMNS (Stock Details & Active Positions) */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        
        {/* Search & Stock Ticker Summary */}
        <div className="glass-card p-5 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <form onSubmit={handleSearch} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 w-full md:w-80 focus-within:border-blue-500/50">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search stock symbol (e.g. TCS)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs w-full focus:outline-none placeholder-slate-500 text-slate-200"
              />
            </form>
            
            {/* Quick list toggles */}
            <div className="flex gap-2 overflow-x-auto py-1">
              {stocks.slice(0, 5).map(s => (
                <button
                  key={s.symbol}
                  onClick={() => {
                    setSelectedStock(s);
                    setSearchQuery(s.symbol);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                    selectedStock?.symbol === s.symbol
                      ? 'bg-blue-600/10 border-blue-500/30 text-blue-400'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {s.symbol}
                </button>
              ))}
            </div>
          </div>

          {selectedStock && (
            <div className="border-t border-white/5 pt-4 flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white">{selectedStock.symbol}</h2>
                  <button 
                    onClick={handleToggleWatchlist} 
                    className="p-1 rounded text-slate-500 hover:text-amber-400 transition-colors"
                  >
                    <Star className={`h-5 w-5 ${isWatchlisted ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
                <p className="text-xs text-slate-500">{selectedStock.name} • {selectedStock.sector}</p>
              </div>

              <div className="text-right">
                <span className="text-2xl font-bold text-white font-mono">{formatCurrency(selectedStock.price)}</span>
                <div className="flex justify-end gap-1.5 items-center mt-1">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    selectedStock.price >= selectedStock.prevPrice 
                      ? 'bg-emerald-500/10 text-emerald-400' 
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    {selectedStock.price >= selectedStock.prevPrice ? '▲' : '▼'}{' '}
                    {Math.abs(((selectedStock.price - selectedStock.prevPrice) / selectedStock.prevPrice) * 100).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Price Chart */}
        {selectedStock && (
          <div className="glass-card p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200">Interactive Technical Ticker</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={priceHistory}>
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} domain={['dataMin - 50', 'dataMax + 50']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '11px', color: '#f1f5f9' }}
                    formatter={(v: any) => [formatCurrency(v), 'Price']}
                  />
                  <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* User Active Holdings/Positions */}
        <div className="glass-card p-5 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-200">Active Portfolio Positions</h3>
          <div className="overflow-x-auto">
            {holdings.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                You have no active stock investments. Start buying using your virtual cash.
              </div>
            ) : (
              <table className="w-full text-left text-xs leading-normal">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="py-3 px-2">Ticker</th>
                    <th className="py-3 px-2">Quantity</th>
                    <th className="py-3 px-2">Avg Buy</th>
                    <th className="py-3 px-2">Current</th>
                    <th className="py-3 px-2">Invested</th>
                    <th className="py-3 px-2 text-right">Profit / Loss</th>
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((h) => {
                    const investedCost = h.avgBuyPrice * h.quantity;
                    const isHoldProfit = h.profitLoss >= 0;
                    return (
                      <tr 
                        key={h.symbol} 
                        onClick={() => {
                          const s = stocks.find(st => st.symbol === h.symbol);
                          if (s) setSelectedStock(s);
                        }}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-2 font-bold text-white">{h.symbol}</td>
                        <td className="py-3 px-2 text-slate-300 font-mono">{h.quantity}</td>
                        <td className="py-3 px-2 text-slate-300 font-mono">{formatCurrency(h.avgBuyPrice)}</td>
                        <td className="py-3 px-2 text-slate-300 font-mono">{formatCurrency(h.currentPrice)}</td>
                        <td className="py-3 px-2 text-slate-300 font-mono">{formatCurrency(investedCost)}</td>
                        <td className={`py-3 px-2 text-right font-mono font-semibold ${isHoldProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isHoldProfit ? '+' : ''}{formatCurrency(h.profitLoss)} ({h.profitLossPct.toFixed(2)}%)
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

      {/* RIGHT COLUMN (Virtual Order Panel & Mentor Insights) */}
      <div className="flex flex-col gap-6">
        
        {/* Order Executing Form */}
        {selectedStock && (
          <div className="glass-card p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200">Execution Panel</h3>
            
            {/* BUY / SELL Switch */}
            <div className="grid grid-cols-2 bg-slate-900 border border-white/5 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setTradeType('BUY')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  tradeType === 'BUY' 
                    ? 'bg-blue-600 text-white shadow-md' 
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
                    ? 'bg-amber-600 text-white shadow-md' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                SELL
              </button>
            </div>

            <form onSubmit={executeTrade} className="flex flex-col gap-4">
              {/* Cash Available */}
              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <span>Account Balance:</span>
                <span className="font-semibold text-slate-400 font-mono">
                  {formatCurrency(user?.virtualCash || 0)}
                </span>
              </div>

              {/* Quantity */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Order Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500/50 text-white font-mono"
                  required
                />
              </div>

              {/* Educational Inputs (For both BUY and SELL) */}
              <div className="flex flex-col gap-3 border-t border-white/5 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-400">
                  <BookMarked className="h-4 w-4" />
                  <span>Learning Journal Log</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-slate-500">
                    {tradeType === 'BUY' ? 'Reason for entry?' : 'Reason for exit (Actual Outcome)?'}
                  </label>
                  <textarea
                    placeholder={tradeType === 'BUY' ? 'Why do you want to invest in this stock?' : 'Why did you choose to exit this position?'}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-16 resize-none leading-relaxed"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-slate-500">
                    {tradeType === 'BUY' ? 'What is your expected outcome?' : 'What is the key lesson learned?'}
                  </label>
                  <textarea
                    placeholder={tradeType === 'BUY' ? 'What is your price target or stop loss criteria?' : 'What does this trade teach you about market timing, research, or risk?'}
                    value={expectedResult}
                    onChange={(e) => setExpectedResult(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white h-16 resize-none leading-relaxed"
                    required
                  />
                </div>
              </div>

              {/* Summary calculations */}
              <div className="border-t border-white/5 pt-3 flex justify-between items-center text-xs">
                <span className="text-slate-500">Total Estimation:</span>
                <span className="font-bold text-white font-mono">
                  {formatCurrency((selectedStock.price * quantity))}
                </span>
              </div>

              {/* Alert Feedback Messages */}
              {message && (
                <div className={`p-3 rounded-xl border text-xs flex gap-2 items-start ${
                  message.type === 'success' 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {message.type === 'success' ? <Check className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                  <span>{message.text}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className={`py-3 rounded-xl text-xs font-bold text-white hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex justify-center items-center gap-2 ${
                  tradeType === 'BUY' 
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 shadow-md shadow-blue-500/10' 
                    : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 shadow-md shadow-amber-500/10'
                }`}
                disabled={tradeLoading}
              >
                {tradeLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Executing Order...
                  </>
                ) : (
                  `PLACE ${tradeType} ORDER`
                )}
              </button>
            </form>
          </div>
        )}

        {/* Mentor Coach Insights View */}
        <AnimatePresence>
          {mentorInsights && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="glass-card p-5 border-blue-500/25 bg-blue-500/5 relative overflow-hidden"
            >
              <div className="absolute right-4 top-4 text-blue-400/30">
                <Sparkles className="h-8 w-8 animate-pulse" />
              </div>
              <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5 mb-3">
                <Sparkles className="h-4 w-4 shrink-0" />
                Mentor Coach Feedback
              </h4>
              <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                {mentorInsights}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
};
