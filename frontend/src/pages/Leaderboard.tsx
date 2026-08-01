import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Trophy } from 'lucide-react';

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();

  // Mock list of global leaderboard competitors
  const seedCompetitors = [
    { rank: 1, username: 'Amit Sharma', xp: 8450, returnPct: 24.5, avatar: 'avatar_1', isSelf: false },
    { rank: 2, username: 'Neha Patel', xp: 7200, returnPct: 18.2, avatar: 'avatar_3', isSelf: false },
    { rank: 3, username: 'Vikram Singh', xp: 6900, returnPct: 15.4, avatar: 'avatar_2', isSelf: false },
    { rank: 4, username: 'Priya Iyer', xp: 5800, returnPct: 12.8, avatar: 'avatar_5', isSelf: false },
    { rank: 5, username: 'Rajesh Kumar', xp: 4750, returnPct: 9.1, avatar: 'avatar_4', isSelf: false },
  ];

  // Dynamically insert active user into the leaderboard
  const activeUserXp = user ? user.xp : 0;
  
  // Calculate approximate return pct from user data
  // Standardized returns, can mock as a multiplier of XP for visual alignment
  const activeUserReturnPct = user ? (activeUserXp / 500) + 1.2 : 0.0;

  const userCompetitor = {
    rank: 6, // default
    username: user ? user.username : 'You',
    xp: activeUserXp,
    returnPct: activeUserReturnPct,
    avatar: user ? user.avatar : 'avatar_1',
    isSelf: true
  };

  // Merge, sort by XP, and recalculate ranks
  const mergedLeaderboard = [...seedCompetitors, userCompetitor]
    .sort((a, b) => b.xp - a.xp)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Global Leaderboard</h1>
          <p className="text-xs text-slate-500">Compete with learners worldwide. Standings are ranked by XP accumulation.</p>
        </div>
        <Trophy className="h-8 w-8 text-amber-500 fill-amber-500/20" />
      </div>

      {/* Top 3 podium display */}
      <div className="grid grid-cols-3 gap-4 items-end mt-4 max-w-md mx-auto w-full">
        
        {/* Podium 2 */}
        {mergedLeaderboard[1] && (
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold">{mergedLeaderboard[1].username}</span>
            <div className="w-full h-24 glass-card bg-slate-900 border-white/5 flex flex-col justify-center items-center relative overflow-hidden pt-4">
              <span className="text-sm font-bold text-slate-400 font-mono">2nd</span>
              <span className="text-[10px] text-slate-500 font-medium font-mono mt-1">{mergedLeaderboard[1].xp} XP</span>
            </div>
          </div>
        )}

        {/* Podium 1 */}
        {mergedLeaderboard[0] && (
          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] text-amber-400 font-bold">{mergedLeaderboard[0].username}</span>
            <div className="w-full h-32 glass-card bg-amber-500/5 border-amber-500/20 flex flex-col justify-center items-center relative overflow-hidden pt-4 shadow-xl shadow-amber-500/5">
              <Trophy className="h-6 w-6 text-amber-400 fill-amber-400/20 animate-bounce" />
              <span className="text-base font-bold text-amber-400 font-mono mt-1">1st</span>
              <span className="text-[10px] text-slate-400 font-medium font-mono mt-1">{mergedLeaderboard[0].xp} XP</span>
            </div>
          </div>
        )}

        {/* Podium 3 */}
        {mergedLeaderboard[2] && (
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold">{mergedLeaderboard[2].username}</span>
            <div className="w-full h-20 glass-card bg-slate-900 border-white/5 flex flex-col justify-center items-center relative overflow-hidden pt-4">
              <span className="text-xs font-bold text-slate-400 font-mono">3rd</span>
              <span className="text-[10px] text-slate-500 font-medium font-mono mt-1">{mergedLeaderboard[2].xp} XP</span>
            </div>
          </div>
        )}

      </div>

      {/* Leaderboard Table List */}
      <div className="glass-card p-6 flex flex-col gap-4 mt-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs leading-normal">
            <thead>
              <tr className="border-b border-white/5 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-3 w-16">Rank</th>
                <th className="py-3 px-3">Competitor</th>
                <th className="py-3 px-3">Level</th>
                <th className="py-3 px-3">XP Score</th>
                <th className="py-3 px-3 text-right">Returns %</th>
              </tr>
            </thead>
            <tbody>
              {mergedLeaderboard.map((comp) => {
                const rankColor = 
                  comp.rank === 1 
                    ? 'text-amber-400 font-bold' 
                    : comp.rank === 2 
                      ? 'text-slate-300 font-bold' 
                      : comp.rank === 3 
                        ? 'text-amber-600 font-bold' 
                        : 'text-slate-500';
                
                const level = Math.floor(comp.xp / 1000) + 1;
                
                return (
                  <tr 
                    key={comp.username} 
                    className={`border-b border-white/5 last:border-0 transition-colors ${
                      comp.isSelf 
                        ? 'bg-blue-600/10 hover:bg-blue-600/15 border-blue-500/20' 
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-mono font-bold">
                      <span className={rankColor}>#{comp.rank}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-slate-800 text-[10px] flex items-center justify-center font-bold text-slate-400">
                          {comp.username.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-200">
                          {comp.username} {comp.isSelf && <span className="text-[9px] text-blue-400 font-bold ml-1">(YOU)</span>}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-400 font-medium font-mono">Lvl {level}</td>
                    <td className="py-3.5 px-3 text-slate-200 font-bold font-mono">{comp.xp.toLocaleString()}</td>
                    <td className="py-3.5 px-3 text-right text-emerald-400 font-bold font-mono">+{comp.returnPct.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
