import React from 'react';
import { UserPerformance } from '../types';

export interface LeaderboardTableProps {
  users: UserPerformance[];
}

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ users }) => (
  <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-sm overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-slate-300">
        <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
          <tr>
            <th scope="col" className="px-6 py-4 font-medium">Team Member</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Deals Won</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Revenue Generated</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Tasks Completed</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Meetings Held</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700/50">
          {users.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                No performance data recorded for this period
              </td>
            </tr>
          ) : (
            users.map((user, idx) => (
              <tr key={user.userId || idx} className="hover:bg-slate-700/30 transition-colors">
                <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  {user.userName}
                </td>
                <td className="px-6 py-4 text-right font-medium text-emerald-400">{user.dealsWon}</td>
                <td className="px-6 py-4 text-right">${user.revenueGenerated.toLocaleString()}</td>
                <td className="px-6 py-4 text-right">{user.tasksCompleted}</td>
                <td className="px-6 py-4 text-right">{user.meetingsHeld}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
