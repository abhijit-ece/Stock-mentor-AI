import React, { useState } from 'react';
import { Calculator, HelpCircle } from 'lucide-react';

export const ProfitCalculator: React.FC = () => {
  const [buyPrice, setBuyPrice] = useState<number>(100);
  const [sellPrice, setSellPrice] = useState<number>(110);
  const [quantity, setQuantity] = useState<number>(100);
  const [brokeragePct, setBrokeragePct] = useState<number>(0.05); // 0.05% default
  const [taxPct, setTaxPct] = useState<number>(0.1); // 0.1% STT/Taxes default

  // Math Calculations
  const rawBuyCost = buyPrice * quantity;
  const rawSellRevenue = sellPrice * quantity;

  const totalBrokerage = (rawBuyCost + rawSellRevenue) * (brokeragePct / 100);
  const totalTax = (rawBuyCost + rawSellRevenue) * (taxPct / 100);
  const totalCharges = totalBrokerage + totalTax;

  const totalBuyCost = rawBuyCost + (rawBuyCost * ((brokeragePct + taxPct) / 100));
  const totalSellRevenue = rawSellRevenue - (rawSellRevenue * ((brokeragePct + taxPct) / 100));

  const netProfitLoss = totalSellRevenue - totalBuyCost;
  const isProfit = netProfitLoss >= 0;
  
  const roi = totalBuyCost > 0 ? (netProfitLoss / totalBuyCost) * 100 : 0;
  const pctGainLoss = buyPrice > 0 ? ((sellPrice - buyPrice) / buyPrice) * 100 : 0;

  // Break-even formula: BuyCost + charges = SellRevenue
  // breakEvenPrice * Qty - charges = totalBuyCost
  // breakEvenPrice = (totalBuyCost) / (Qty * (1 - chargesPct))
  const chargesRate = (brokeragePct + taxPct) / 100;
  const breakEvenPrice = quantity > 0 
    ? (rawBuyCost * (1 + chargesRate)) / (quantity * (1 - chargesRate)) 
    : buyPrice;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Profit & ROI Calculator</h1>
        <p className="text-xs text-slate-500">Calculate transaction brokerage fees, regulatory taxes, break-even thresholds, and net yields.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: Inputs Panel */}
        <div className="glass-card p-6 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Calculator className="h-4.5 w-4.5 text-blue-400" />
            Calculator Variables
          </h3>

          <div className="flex flex-col gap-4 mt-2">
            
            {/* Buy Price */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Buy Price (per share)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={buyPrice}
                onChange={(e) => setBuyPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500/50 text-white font-mono"
              />
            </div>

            {/* Sell Price */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Sell Price (per share)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={sellPrice}
                onChange={(e) => setSellPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500/50 text-white font-mono"
              />
            </div>

            {/* Quantity Selector Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400">Quantity (Shares)</label>
                <span className="text-xs font-bold text-slate-200 font-mono">{quantity}</span>
              </div>
              <input
                type="range"
                min="1"
                max="5000"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full accent-blue-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
              />
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
              {/* Brokerage Pct */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Brokerage fee %</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={brokeragePct}
                  onChange={(e) => setBrokeragePct(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                />
              </div>

              {/* Tax Pct */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Regulatory Taxes %</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 text-white font-mono"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Yield Output Panel */}
        <div className="glass-card p-6 flex flex-col gap-6">
          <h3 className="text-sm font-bold text-slate-200">Financial Yield Overview</h3>

          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white/5 border border-white/5 text-center relative overflow-hidden">
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Net Profit / Loss Yield</span>
            <h2 className={`text-3xl font-extrabold mt-2 font-mono ${isProfit ? 'text-emerald-400 glow-green' : 'text-red-400'}`}>
              {isProfit ? '+' : ''}{formatCurrency(netProfitLoss)}
            </h2>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded mt-2 ${
              isProfit ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              ROI: {isProfit ? '+' : ''}{roi.toFixed(2)}%
            </span>
          </div>

          <div className="flex flex-col gap-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Purchase Cost:</span>
              <span className="font-mono text-slate-300">{formatCurrency(totalBuyCost)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Sales Value:</span>
              <span className="font-mono text-slate-300">{formatCurrency(totalSellRevenue)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-3">
              <span className="text-slate-400">Calculated Fees & Taxes:</span>
              <span className="font-mono text-slate-300 text-red-400/80">{formatCurrency(totalCharges)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Gross Price Gain/Loss %:</span>
              <span className={`font-mono font-semibold ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                {isProfit ? '+' : ''}{pctGainLoss.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-3">
              <span className="text-slate-400 flex items-center gap-1">
                Break-even Price
                <span className="cursor-help" title="Price required to exit trade with ₹0 loss after all taxes and brokerage."><HelpCircle className="h-3.5 w-3.5 text-slate-500" /></span>
              </span>
              <span className="font-mono font-bold text-blue-400">{formatCurrency(breakEvenPrice)}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
