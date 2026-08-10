import React from 'react';
import { 
  Users, CheckSquare, Activity, 
  ArrowUpRight, AlertCircle, PlayCircle
} from 'lucide-react';
import { useAuth } from '../features/auth/context/AuthContext';
import clsx from 'clsx';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const TeamLeadDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  
  const metrics = [
    { label: 'Team Size', value: '8', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Active Sprints', value: '3', icon: PlayCircle, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { label: 'Pending Code Reviews', value: '14', icon: CheckSquare, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Team Velocity', value: '86%', icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-400/10', trend: '+5%' }
  ];

  const sprintData = [
    { name: 'Mon', completed: 4 },
    { name: 'Tue', completed: 7 },
    { name: 'Wed', completed: 5 },
    { name: 'Thu', completed: 8 },
    { name: 'Fri', completed: 12 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-crm-text">Team Lead Dashboard</h1>
          <p className="text-crm-text/60 mt-1">Welcome back, {currentUser?.firstName}. Here's your team's overview.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <div key={i} className="bg-crm-card border border-crm-border p-6 rounded-xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center justify-between mb-4">
              <div className={clsx("p-3 rounded-lg", m.bg)}>
                <m.icon className={clsx("w-6 h-6", m.color)} />
              </div>
              {m.trend && (
                <div className="flex items-center text-emerald-400 text-sm font-medium">
                  <ArrowUpRight className="w-4 h-4 mr-1" />
                  {m.trend}
                </div>
              )}
            </div>
            <h3 className="text-crm-text/60 text-sm font-medium">{m.label}</h3>
            <p className="text-3xl font-bold text-crm-text mt-1">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-crm-card border border-crm-border p-6 rounded-xl">
          <h2 className="text-lg font-bold text-crm-text mb-6">Sprint Velocity (Tasks Completed)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sprintData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff40" tick={{ fill: '#ffffff60' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff40" tick={{ fill: '#ffffff60' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e1e2d', borderColor: '#ffffff10', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-crm-card border border-crm-border p-6 rounded-xl">
          <h2 className="text-lg font-bold text-crm-text mb-6">Pending Approvals</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-crm-surface border border-crm-border hover:border-indigo-500/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-full bg-amber-500/10 text-amber-400">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-crm-text">Code Review: Core Auth Module</h4>
                    <p className="text-xs text-crm-text/60 mt-1">Requested by Alex · 2 hours ago</p>
                  </div>
                </div>
                <button className="px-4 py-2 text-sm font-medium bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors">
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
