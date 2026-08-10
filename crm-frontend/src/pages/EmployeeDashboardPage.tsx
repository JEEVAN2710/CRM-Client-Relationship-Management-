import React from 'react';
import { 
  CheckSquare, Calendar, Award, 
  ArrowUpRight, ListTodo
} from 'lucide-react';
import { useAuth } from '../features/auth/context/AuthContext';
import clsx from 'clsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const EmployeeDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  
  const metrics = [
    { label: 'My Open Tasks', value: '5', icon: ListTodo, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { label: 'Completed (Sprint)', value: '12', icon: CheckSquare, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Leave Balance', value: '14.5', icon: Calendar, color: 'text-amber-400', bg: 'bg-amber-400/10', suffix: ' Days' },
    { label: 'Productivity Score', value: '94', icon: Award, color: 'text-violet-400', bg: 'bg-violet-400/10', trend: '+2' }
  ];

  const hoursData = [
    { name: 'Mon', hours: 7.5 },
    { name: 'Tue', hours: 8.2 },
    { name: 'Wed', hours: 7.8 },
    { name: 'Thu', hours: 8.0 },
    { name: 'Fri', hours: 6.5 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-crm-text">Software Engineer Dashboard</h1>
          <p className="text-crm-text/60 mt-1">Welcome back, {currentUser?.firstName}. Here is your task breakdown.</p>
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
            <p className="text-3xl font-bold text-crm-text mt-1">
              {m.value}<span className="text-lg text-crm-text/40">{m.suffix}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-crm-card border border-crm-border p-6 rounded-xl">
          <h2 className="text-lg font-bold text-crm-text mb-6">My Tasks (Active Sprint)</h2>
          <div className="space-y-3">
            {[
              { title: 'Implement Leave Management UI', status: 'In Progress', type: 'Feature' },
              { title: 'Fix Babel parser crash', status: 'Review', type: 'Bug' },
              { title: 'Write unit tests for Auth API', status: 'To Do', type: 'Task' },
            ].map((task, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-crm-surface border border-crm-border hover:border-indigo-500/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-full bg-indigo-500/10 text-indigo-400">
                    <ListTodo className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-crm-text">{task.title}</h4>
                    <p className="text-xs text-crm-text/60 mt-1">{task.type}</p>
                  </div>
                </div>
                <span className={clsx(
                  "px-3 py-1 text-xs font-medium rounded-full",
                  task.status === 'In Progress' ? "bg-amber-500/10 text-amber-400" :
                  task.status === 'Review' ? "bg-blue-500/10 text-blue-400" :
                  "bg-slate-500/10 text-slate-400"
                )}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-crm-card border border-crm-border p-6 rounded-xl">
          <h2 className="text-lg font-bold text-crm-text mb-6">Hours Logged This Week</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hoursData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff40" tick={{ fill: '#ffffff60' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff40" tick={{ fill: '#ffffff60' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#1e1e2d', borderColor: '#ffffff10', borderRadius: '8px' }}
                />
                <Bar dataKey="hours" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
