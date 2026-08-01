import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BookMarked, 
  ChevronDown, 
  ChevronUp, 
  Loader2, 
  Sparkles,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const LearningJournal: React.FC = () => {
  const { apiFetch, user } = useAuth();
  
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  const fetchTradeHistory = async () => {
    try {
      const data = await apiFetch<any[]>('/api/trades/history');
      setTrades(data);
    } catch (e) {
      console.error('Error fetching trade history', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTradeHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const toggleExpand = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val);
  };

  const exportToCSV = () => {
    if (trades.length === 0) return;
    const headers = ['ID', 'Date', 'Symbol', 'Action', 'Quantity', 'Price', 'Entry Thesis', 'Exit Thesis', 'Actual Result', 'Lesson Learned'];
    const rows = trades.map(t => [
      t.id,
      new Date(t.timestamp).toLocaleDateString(),
      t.symbol,
      t.type,
      t.quantity,
      t.price,
      t.reason || '',
      t.expectedOutcome || '',
      t.actualOutcome || '',
      t.keyLessonLearned || ''
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `StockMentor_Journal_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const filteredTrades = trades.filter(t => 
    t.symbol.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (t.reason && t.reason.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Learning Journal</h1>
        <p className="text-xs text-slate-500">Review your past investment reasons, targets, results, and Coach feedback.</p>
      </div>

      {/* Main Journal Container */}
      <div className="glass-card p-6 flex flex-col gap-4">
        
        {/* Toolbar */}
        <div className="flex justify-between items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 w-72 focus-within:border-blue-500/50">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by stock symbol or reasoning..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="bg-transparent text-xs w-full focus:outline-none placeholder-slate-500 text-slate-200"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={exportToCSV}
              className="bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-600/20 text-[10px] font-semibold py-1.5 px-3 rounded-lg cursor-pointer"
              title="Export as CSV"
            >
              Export CSV
            </button>
            <button
              onClick={printPDF}
              className="bg-blue-600/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600/20 text-[10px] font-semibold py-1.5 px-3 rounded-lg cursor-pointer"
              title="Print Journal"
            >
              Print PDF
            </button>
            <BookMarked className="h-5 w-5 text-blue-400" />
          </div>
        </div>

        {/* Table / List */}
        <div className="flex flex-col gap-3 mt-2">
          {filteredTrades.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No journal logs found matching your filters.
            </div>
          ) : (
            filteredTrades.map((trade) => {
              const isExpanded = expandedId === trade.id;
              const isBuy = trade.type === 'BUY';
              
              return (
                <div 
                  key={trade.id} 
                  className={`border rounded-xl transition-all duration-200 overflow-hidden ${
                    isExpanded 
                      ? 'border-blue-500 bg-blue-500/5 shadow-md shadow-blue-500/5' 
                      : 'border-white/5 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {/* Header Row */}
                  <div 
                    onClick={() => toggleExpand(trade.id)}
                    className="p-4 flex flex-wrap justify-between items-center gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isBuy ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {trade.type}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{trade.symbol}</h4>
                        <p className="text-[9px] text-slate-500">{new Date(trade.timestamp).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right text-xs font-mono text-slate-400">
                        {trade.quantity} shares @ {formatCurrency(trade.price)}
                      </div>
                      <div className="text-slate-400">
                        {isExpanded ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-white/5 px-4 pb-4 pt-3 flex flex-col gap-4 text-xs"
                      >
                        {/* Buy journal variables */}
                        {isBuy ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500">Reason for Entry</span>
                              <p className="text-slate-300 leading-relaxed mt-1 font-medium bg-slate-950/20 p-3 rounded-lg border border-white/5">
                                "{trade.reason}"
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500">Expected Outcome</span>
                              <p className="text-slate-300 leading-relaxed mt-1 font-medium bg-slate-950/20 p-3 rounded-lg border border-white/5">
                                "{trade.expectedResult}"
                              </p>
                            </div>
                          </div>
                        ) : (
                          // Sell journal variables
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500">Transaction Status</span>
                              <p className="text-slate-300 leading-relaxed mt-1 font-medium bg-slate-950/20 p-3 rounded-lg border border-white/5">
                                "{trade.actualResult}"
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500">Lesson Learned</span>
                              <p className="text-slate-300 leading-relaxed mt-1 font-medium bg-slate-950/20 p-3 rounded-lg border border-white/5">
                                "{trade.lessonLearned}"
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Mentor Insight Coach Banner */}
                        {trade.mentorAnalysis && (
                          <div className="border border-blue-500/20 bg-blue-500/5 rounded-xl p-4 flex gap-3 relative overflow-hidden mt-1">
                            <div className="absolute right-4 top-4 text-blue-400/20">
                              <Sparkles className="h-6 w-6" />
                            </div>
                            <Sparkles className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                            <div className="flex flex-col gap-1">
                              <h5 className="text-xs font-bold text-blue-400">Mentor Coach Assessment</h5>
                              <p className="text-slate-300 leading-relaxed whitespace-pre-line mt-1">
                                {trade.mentorAnalysis}
                              </p>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
};
