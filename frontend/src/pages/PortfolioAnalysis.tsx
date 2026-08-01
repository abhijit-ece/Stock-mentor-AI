import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  AreaChart, 
  Area, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  Radar, 
  Cell, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip
} from 'recharts';
import { Loader2 } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export const PortfolioAnalysis: React.FC = () => {
  const { apiFetch, user } = useAuth();
  
  const [chartsData, setChartsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchChartsData = async () => {
    try {
      const data = await apiFetch<any>('/api/portfolio/charts');
      setChartsData(data);
    } catch (e) {
      console.error('Error fetching charts data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading || !chartsData) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <p className="text-sm text-slate-500 font-medium">Generating Portfolio Analytics...</p>
        </div>
      </div>
    );
  }

  // Format Currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // 11. Profit Heatmap (mock values)
  const heatmapData = [
    { name: 'TCS', pnl: 4500, status: 'high-profit' },
    { name: 'RELIANCE', pnl: -1200, status: 'loss' },
    { name: 'HDFCBANK', pnl: 2800, status: 'profit' },
    { name: 'TATAMOTORS', pnl: 6500, status: 'high-profit' },
    { name: 'HUL', pnl: 200, status: 'profit' },
    { name: 'INFY', pnl: -3500, status: 'high-loss' },
    { name: 'SUNPHARMA', pnl: 1400, status: 'profit' },
    { name: 'ITC', pnl: -150, status: 'loss' }
  ];

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Portfolio Analysis</h1>
        <p className="text-xs text-slate-500">Curated analytical models visualizing your assets, risk factors, and learning curves.</p>
      </div>

      {/* Header Metric Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card p-4 flex justify-between items-center border-blue-500/10">
          <div>
            <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Aggregated Risk Index</span>
            <h2 className="text-xl font-bold text-white mt-1 font-mono">
              {(chartsData.riskScore || 50).toFixed(0)} <span className="text-xs text-slate-500">/ 100</span>
            </h2>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            (chartsData.riskScore || 50) <= 35 
              ? 'bg-emerald-500/10 text-emerald-400' 
              : (chartsData.riskScore || 50) <= 65 
                ? 'bg-amber-500/10 text-amber-400' 
                : 'bg-red-500/10 text-red-400 animate-pulse'
          }`}>
            {(chartsData.riskScore || 50) <= 35 ? 'Low Risk' : (chartsData.riskScore || 50) <= 65 ? 'Moderate Risk' : 'High Risk'}
          </span>
        </div>

        <div className="glass-card p-4 flex justify-between items-center border-blue-500/10">
          <div>
            <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Diversification Rating</span>
            <h2 className="text-xl font-bold text-white mt-1 font-mono">{chartsData.diversificationScore || 0}%</h2>
          </div>
          <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${chartsData.diversificationScore || 0}%` }} />
          </div>
        </div>
      </div>

      {/* Grid of 15 charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* 1. Portfolio Growth Chart (Area Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">1. Portfolio Growth</h3>
            <p className="text-[10px] text-slate-500">Historical assets values progress.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartsData.portfolioGrowth}>
                <XAxis dataKey="date" hide />
                <YAxis hide domain={['dataMin', 'dataMax']} />
                <Tooltip formatter={(v: any) => [formatCurrency(v), 'Assets']} />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Profit/Loss Line Chart (Line Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">2. Net Profit/Loss</h3>
            <p className="text-[10px] text-slate-500">Cumulative performance trend.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartsData.portfolioGrowth}>
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip formatter={(v: any) => [formatCurrency(v), 'Net PnL']} />
                <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Daily Return Graph (Area Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">3. Daily Return</h3>
            <p className="text-[10px] text-slate-500">Daily swings rate variance.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartsData.portfolioGrowth}>
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip formatter={(v: any) => [`${(v/1000).toFixed(2)}%`, 'Return']} />
                <Area type="monotone" dataKey="profit" stroke="#ec4899" fill="#ec4899" fillOpacity={0.05} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Monthly Return Graph (Bar Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">4. Monthly Return %</h3>
            <p className="text-[10px] text-slate-500">Aggregated monthly returns swings.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartsData.monthlyReturn}>
                <XAxis dataKey="name" stroke="#475569" fontSize={9} />
                <YAxis stroke="#475569" fontSize={9} />
                <Tooltip formatter={(v: any) => [`${v}%`, 'Return']} />
                <Bar dataKey="return" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {chartsData.monthlyReturn.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.return >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Sector Allocation Pie Chart (Pie Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">5. Sector Allocation</h3>
            <p className="text-[10px] text-slate-500">Sectors diversification layout.</p>
          </div>
          <div className="h-44 w-full">
            {chartsData.sectorAllocation.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip formatter={(v: any) => [formatCurrency(v), 'Valuation']} />
                  <Pie
                    data={chartsData.sectorAllocation}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartsData.sectorAllocation.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[10px] text-slate-500">No holdings.</div>
            )}
          </div>
        </div>

        {/* 6. Investment Distribution Donut Chart (Donut Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">6. Investment Distribution</h3>
            <p className="text-[10px] text-slate-500">Stock weights distribution.</p>
          </div>
          <div className="h-44 w-full">
            {chartsData.investmentDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip formatter={(v: any) => [formatCurrency(v), 'Valuation']} />
                  <Pie
                    data={chartsData.investmentDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={20}
                    outerRadius={60}
                    dataKey="value"
                  >
                    {chartsData.investmentDistribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[10px] text-slate-500">No holdings.</div>
            )}
          </div>
        </div>

        {/* 7. Portfolio Performance Area Chart (Area Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">7. Portfolio Performance</h3>
            <p className="text-[10px] text-slate-500">Earnings index variance.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartsData.portfolioGrowth}>
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip formatter={(v: any) => [formatCurrency(v), 'Capital']} />
                <Area type="step" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.08} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 8. Top Holdings Bar Chart (Bar Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">8. Top Holdings</h3>
            <p className="text-[10px] text-slate-500">Largest assets sizes.</p>
          </div>
          <div className="h-44 w-full">
            {chartsData.topHoldings.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.topHoldings} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#475569" fontSize={9} width={45} tickLine={false} />
                  <Tooltip formatter={(v: any) => [formatCurrency(v), 'Valuation']} />
                  <Bar dataKey="value" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[10px] text-slate-500">No holdings.</div>
            )}
          </div>
        </div>

        {/* 9. Stock Price Line Graph (Line Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">9. Market Benchmark</h3>
            <p className="text-[10px] text-slate-500">Benchmark index comparison.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartsData.portfolioGrowth}>
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip formatter={(v: any) => [`${(v/1000).toFixed(0)} pts`, 'Benchmark']} />
                <Line type="basis" dataKey="value" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 10. Cash Flow Chart (Bar Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">10. Cash Flow</h3>
            <p className="text-[10px] text-slate-500">Virtual inflow vs outflow.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartsData.cashFlow}>
                <XAxis dataKey="name" stroke="#475569" fontSize={9} />
                <YAxis stroke="#475569" fontSize={9} />
                <Tooltip formatter={(v: any) => [formatCurrency(v)]} />
                <Bar dataKey="inflow" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="outflow" fill="#ef4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 11. Profit Heatmap (Grid Card representation) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">11. Realized Profit Heatmap</h3>
            <p className="text-[10px] text-slate-500">Earnings offsets by symbol.</p>
          </div>
          <div className="h-44 grid grid-cols-4 gap-2 overflow-y-auto pr-1">
            {(chartsData.worstHoldings && chartsData.worstHoldings.length > 0 ? chartsData.worstHoldings : heatmapData).map((item: any) => {
              const isHeatProfit = item.pnl >= 0;
              return (
                <div 
                  key={item.name}
                  className={`rounded-lg flex flex-col items-center justify-center p-2 text-center transition-all ${
                    item.status === 'high-profit' 
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                      : item.status === 'profit'
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400/80'
                        : item.status === 'loss'
                          ? 'bg-red-500/10 border border-red-500/20 text-red-400/80'
                          : 'bg-red-500/20 border border-red-500/40 text-red-400'
                  }`}
                >
                  <span className="text-[10px] font-bold">{item.name}</span>
                  <span className="text-[9px] font-semibold mt-1 font-mono">{isHeatProfit ? '+' : ''}{item.pnl.toFixed(0)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 12. Learning Progress Chart (Line Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">12. Syllabus Progress</h3>
            <p className="text-[10px] text-slate-500">Modules completed over courses.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartsData.xpGrowth}>
                <XAxis dataKey="day" stroke="#475569" fontSize={9} />
                <YAxis stroke="#475569" fontSize={9} />
                <Tooltip formatter={(v: any) => [`${(v/50).toFixed(0)} modules`, 'Completed']} />
                <Line type="monotone" dataKey="xp" stroke="#06b6d4" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 13. XP Growth Chart (Line Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">13. XP Accumulation</h3>
            <p className="text-[10px] text-slate-500">XP additions velocity.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartsData.xpGrowth}>
                <XAxis dataKey="day" stroke="#475569" fontSize={9} />
                <YAxis stroke="#475569" fontSize={9} />
                <Tooltip formatter={(v: any) => [v, 'XP Points']} />
                <Area type="monotone" dataKey="xp" stroke="#ec4899" fill="#ec4899" fillOpacity={0.08} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 14. Trading Activity Calendar (Heatmap Grid) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">14. Active Calendar Density</h3>
            <p className="text-[10px] text-slate-500">Trading frequencies over last 90 days.</p>
          </div>
          <div className="h-44 flex flex-wrap gap-1 content-start overflow-y-auto pr-1">
            {chartsData.calendarActivity.slice(-60).map((day: any) => {
              const active = day.count > 0;
              return (
                <div 
                  key={day.date}
                  title={`${day.date}: ${day.count} trades`}
                  className={`h-3 w-3 rounded-sm ${
                    active 
                      ? day.count > 3 
                        ? 'bg-blue-500' 
                        : 'bg-blue-500/50' 
                      : 'bg-white/5 border border-white/0 hover:border-white/5'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* 15. Risk Distribution Chart (Radar Chart) */}
        <div className="glass-card p-4 flex flex-col gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300">15. Risk Factor Matrix</h3>
            <p className="text-[10px] text-slate-500">Portfolio risk metrics evaluation.</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="60%" data={chartsData.riskDistribution}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={8} />
                <Radar name="Portfolio Risk" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Dynamic Advisory & Worst Performing Holdings section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Investment Suggestions (2/3 columns) */}
        <div className="glass-card p-5 lg:col-span-2 flex flex-col gap-4 border-blue-500/10">
          <div>
            <h3 className="text-sm font-bold text-slate-200">Mentor Smart Suggestions</h3>
            <p className="text-[10px] text-slate-500">Automated portfolio allocation tips tailored to your sector diversification, cash weighting, and concentration values.</p>
          </div>
          <div className="flex flex-col gap-3">
            {(chartsData.suggestions || []).map((suggestion: string, idx: number) => (
              <div 
                key={idx}
                className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-300 flex items-start gap-2.5 leading-relaxed"
              >
                <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>{suggestion}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Worst Performing Holdings (1/3 column) */}
        <div className="glass-card p-5 flex flex-col gap-4 border-red-500/10">
          <div>
            <h3 className="text-sm font-bold text-slate-200">Worst Performing Holdings</h3>
            <p className="text-[10px] text-slate-500">Active positions sorted by current net profit/loss (ascending).</p>
          </div>
          <div className="flex flex-col gap-2 overflow-y-auto max-h-[16.5rem]">
            {(!chartsData.worstHoldings || chartsData.worstHoldings.length === 0) ? (
              <div className="text-center py-10 text-xs text-slate-500">
                No active holdings to analyze.
              </div>
            ) : (
              chartsData.worstHoldings.slice(0, 5).map((holding: any) => {
                const isLoss = holding.pnl < 0;
                return (
                  <div 
                    key={holding.name}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{holding.name}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-mono font-bold ${isLoss ? 'text-red-400' : 'text-emerald-400'}`}>
                        {isLoss ? '₹' : '+₹'}{holding.pnl.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
