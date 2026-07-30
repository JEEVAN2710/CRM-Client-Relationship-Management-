import React, { useEffect, useState } from 'react';
import { reportApi } from '../api/reportApi';
import { DashboardData } from '../types';
import { ExportButton } from '../components/ExportButton';
import { StatCard } from '../components/StatCard';
import { SectionHeader } from '../components/SectionHeader';
import { RevenueTrendChart } from '../components/RevenueTrendChart';
import { DistributionPieChart } from '../components/DistributionPieChart';
import { BarDistributionChart } from '../components/BarDistributionChart';
import { LeaderboardTable } from '../components/LeaderboardTable';
import { 
  TrendingUp, TrendingDown, Users, Target, CheckCircle, XCircle, Briefcase, Activity, 
  DollarSign, Percent, UserCheck, Calendar
} from 'lucide-react';

export const ReportsDashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('this-month');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await reportApi.getDashboardData(dateRange);
        setData(response);
      } catch (error) {
        console.error('Failed to load dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [dateRange]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Reports & Analytics</h1>
          <p className="text-slate-400 mt-1">Comprehensive overview of your CRM performance</p>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none cursor-pointer"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last-7">Last 7 Days</option>
            <option value="this-month">This Month</option>
            <option value="last-month">Last Month</option>
            <option value="this-year">This Year</option>
          </select>
          <ExportButton data={data} />
        </div>
      </div>

      {/* 1. Sales Overview */}
      <section className="space-y-4">
        <SectionHeader title="Sales Overview" icon={TrendingUp} iconColor="text-blue-400" />
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard title="Total Revenue" value={data.salesOverview.totalRevenue} prefix="$" icon={DollarSign} iconColor="text-emerald-400" />
          <StatCard title="Pipeline Value" value={data.salesOverview.pipelineValue} prefix="$" icon={Target} iconColor="text-blue-400" />
          <StatCard title="Lost Revenue" value={data.salesOverview.lostRevenue || 0} prefix="$" icon={TrendingDown} iconColor="text-red-400" />
          <StatCard title="Win Rate" value={`${data.salesOverview.winRate}%`} icon={Percent} iconColor="text-amber-400" />
          <StatCard title="Deals Won" value={data.salesOverview.wonDeals} icon={CheckCircle} iconColor="text-emerald-400" />
          <StatCard title="Deals Lost" value={data.salesOverview.lostDeals} icon={XCircle} iconColor="text-red-400" />
        </div>
        
        {/* Revenue Trend Chart Component */}
        <RevenueTrendChart data={data.revenueTrend} title="Revenue Trend" />
      </section>

      {/* 2 & 3. Lead & Customer Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="space-y-4">
          <SectionHeader title="Lead Analytics" icon={Users} iconColor="text-emerald-400" />
          <div className="grid grid-cols-2 gap-4">
            <StatCard title="Total Leads" value={data.leadAnalytics.totalLeads} icon={Users} iconColor="text-emerald-400" />
            <StatCard title="Conversion Rate" value={`${data.leadAnalytics.conversionRate}%`} icon={TrendingUp} iconColor="text-emerald-400" />
          </div>
          <DistributionPieChart data={data.leadStatus} title="Lead Status Distribution" />
        </section>

        <section className="space-y-4">
          <SectionHeader title="Customer Analytics" icon={UserCheck} iconColor="text-amber-400" />
          <div className="grid grid-cols-2 gap-4">
            <StatCard title="Total Customers" value={data.customerAnalytics.totalCustomers} icon={UserCheck} iconColor="text-amber-400" />
            <StatCard title="Churn Rate" value={`${data.customerAnalytics.churnRate}%`} icon={TrendingUp} iconColor="text-amber-400" />
          </div>
          <BarDistributionChart data={data.dealsByStage} title="Deals by Stage" />
        </section>
      </div>

      {/* 4. Task Analytics */}
      <div className="grid grid-cols-1 gap-8">
        <section className="space-y-4">
          <SectionHeader title="Task Analytics" icon={CheckCircle} iconColor="text-pink-400" />
          <div className="grid grid-cols-2 gap-4">
            <StatCard title="Completed Tasks" value={data.taskAnalytics.completedTasks} icon={CheckCircle} iconColor="text-pink-400" />
            <StatCard title="Overdue Tasks" value={data.taskAnalytics.overdueTasks} icon={Calendar} iconColor="text-red-400" trend="+2%" />
          </div>
        </section>
      </div>

      {/* 5. Team Performance Leaderboard Component */}
      <section className="space-y-4">
        <SectionHeader title="Team Performance Leaderboard" icon={Target} iconColor="text-indigo-400" />
        <LeaderboardTable users={data.userPerformance} />
      </section>

    </div>
  );
};
