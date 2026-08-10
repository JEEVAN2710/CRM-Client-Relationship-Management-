import React, { useEffect, useState } from 'react';
import { reportApi } from '../api/reportApi';
import { api } from '../../../services/api';
import { DashboardData } from '../types';
import { ExportButton } from '../components/ExportButton';
import { StatCard } from '../components/StatCard';
import { SectionHeader } from '../components/SectionHeader';
import { RevenueTrendChart } from '../components/RevenueTrendChart';
import { DistributionPieChart } from '../components/DistributionPieChart';
import { BarDistributionChart } from '../components/BarDistributionChart';
import { LeaderboardTable } from '../components/LeaderboardTable';
import { 
  TrendingUp, TrendingDown, Users, Target, CheckCircle, XCircle, 
  DollarSign, Percent, UserCheck, Calendar, Activity, RefreshCw,
  Award, Briefcase, Mail, Phone, Video, FileText, Layers, BarChart2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ReportsDashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('this-month');

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await reportApi.getDashboardData(dateRange);
      
      // Override backend simulated data with exact live calculations matching Dashboard
      try {
        const [dealsRes, dashRes] = await Promise.allSettled([
          api.get('/api/deals', { params: { size: 100 } }).catch(() => ({ data: { content: [] } })),
          api.get('/api/dashboard').catch(() => ({ data: { data: null } }))
        ]);
        
        let dealsList: any[] = [];
        if (dealsRes.status === 'fulfilled') {
          dealsList = dealsRes.value?.data?.content || dealsRes.value?.data?.data?.content || [];
        }
        
        const bd = dashRes.status === 'fulfilled' ? dashRes.value?.data?.data : null;

        if (dealsList.length > 0) {
          // Dynamic Revenue Trend
          const months = [];
          const date = new Date();
          date.setMonth(date.getMonth() - 5);
          for (let i = 0; i < 6; i++) {
            const m = date.getMonth();
            const y = date.getFullYear();
            let won = 0;
            dealsList.forEach(deal => {
              const dStr = deal.actualCloseDate || deal.closeDate || deal.createdAt;
              if (!dStr) return;
              const d = new Date(dStr);
              if (d.getMonth() === m && d.getFullYear() === y && deal.stage === 'CLOSED_WON') {
                won += (Number(deal.value) || 0);
              }
            });
            months.push({ name: date.toLocaleString('default', { month: 'short' }), value: won });
            date.setMonth(date.getMonth() + 1);
          }
          response.revenueTrend = months;

          // Deals by Stage
          const stages: Record<string, number> = {};
          dealsList.forEach(deal => {
            const s = deal.stage || 'UNKNOWN';
            stages[s] = (stages[s] || 0) + (Number(deal.value) || 0);
          });
          response.dealsByStage = Object.entries(stages).map(([name, value]) => ({ name, value }));
        }

        if (bd) {
          // Lead Status
          response.leadStatus = [
            { name: 'New', value: bd.newLeads || 0 },
            { name: 'Qualified', value: bd.qualifiedLeads || 0 },
            { name: 'Converted', value: bd.convertedLeads || 0 },
            { name: 'Lost', value: bd.lostLeads || 0 },
          ].filter(d => d.value > 0);
          
          if (response.leadStatus.length === 0) response.leadStatus.push({ name: 'No Data', value: 1 });
        }
      } catch (e) {
        console.warn('Failed to override live data', e);
      }

      setData(response);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    const handleDateRangeChange = (e: any) => {
      if (e.detail) setDateRange(e.detail);
    };
    const handleRefresh = () => {
      loadData();
    };

    window.addEventListener('dashboardDateRangeChange', handleDateRangeChange);
    window.addEventListener('refreshDashboard', handleRefresh);

    return () => {
      window.removeEventListener('dashboardDateRangeChange', handleDateRangeChange);
      window.removeEventListener('refreshDashboard', handleRefresh);
    };
  }, [dateRange]);

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[500px] gap-3 text-crm-muted">
        <RefreshCw className="animate-spin w-8 h-8 text-crm-primary" />
        <p className="text-sm font-semibold">Generating Executive CRM Reports & Analytics...</p>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Executive Overview', icon: BarChart2 },
    { id: 'sales', label: 'Sales & Funnel', icon: TrendingUp },
    { id: 'team', label: 'Team Leaderboard', icon: Award },
    { id: 'activity', label: 'Activities & Tasks', icon: Activity },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 pb-16 relative">
      {/* Background Ambient Layers */}
      <div className="fixed inset-0 pointer-events-none z-[-1] bg-crm-bg">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      <div className="space-y-8">
        {/* Sales Overview Stat Cards */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <SectionHeader title="Sales Telemetry Summary" icon={TrendingUp} iconColor="text-emerald-400" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard title="Total Revenue" value={data.salesOverview.totalRevenue} prefix="$" icon={DollarSign} iconColor="text-emerald-400" />
            <StatCard title="Pipeline Value" value={data.salesOverview.pipelineValue} prefix="$" icon={Target} iconColor="text-blue-400" />
            <StatCard title="Expected Value" value={data.salesOverview.expectedRevenue} prefix="$" icon={TrendingUp} iconColor="text-indigo-400" />
            <StatCard title="Win Rate" value={`${data.salesOverview.winRate}%`} icon={Percent} iconColor="text-amber-400" />
            <StatCard title="Deals Won" value={data.salesOverview.wonDeals} icon={CheckCircle} iconColor="text-emerald-400" />
            <StatCard title="Deals Lost" value={data.salesOverview.lostDeals} icon={XCircle} iconColor="text-red-400" />
          </div>
        </motion.section>

        {/* Revenue Trend & Pipeline Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-crm-surface/60 backdrop-blur-md p-5 border border-crm-border rounded-2xl shadow-xl">
            <RevenueTrendChart data={data.revenueTrend} title="Monthly Revenue Trajectory" />
          </div>
          <div className="bg-crm-surface/60 backdrop-blur-md p-5 border border-crm-border rounded-2xl shadow-xl">
            <BarDistributionChart data={data.dealsByStage} title="Pipeline Distribution by Stage ($)" />
          </div>
        </div>

        {/* Lead & Customer Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-crm-surface/60 backdrop-blur-md p-5 border border-crm-border rounded-2xl shadow-xl space-y-4">
            <SectionHeader title="Lead Conversion Analysis" icon={Users} iconColor="text-emerald-400" />
            <div className="grid grid-cols-3 gap-3">
              <StatCard title="Total Leads" value={data.leadAnalytics.totalLeads} icon={Users} iconColor="text-emerald-400" />
              <StatCard title="Converted Leads" value={data.leadAnalytics.convertedLeads} icon={CheckCircle} iconColor="text-emerald-400" />
              <StatCard title="Conversion Rate" value={`${data.leadAnalytics.conversionRate}%`} icon={Percent} iconColor="text-emerald-400" />
            </div>
            <DistributionPieChart data={data.leadStatus} title="Lead Status Distribution" />
          </div>

          <div className="bg-crm-surface/60 backdrop-blur-md p-5 border border-crm-border rounded-2xl shadow-xl space-y-4">
            <SectionHeader title="Account & Customer Health" icon={UserCheck} iconColor="text-amber-400" />
            <div className="grid grid-cols-3 gap-3">
              <StatCard title="Active Customers" value={data.customerAnalytics.activeCustomers} icon={UserCheck} iconColor="text-amber-400" />
              <StatCard title="Churn Rate" value={`${data.customerAnalytics.churnRate}%`} icon={TrendingDown} iconColor="text-red-400" />
              <StatCard title="Customer LTV" value={data.customerAnalytics.customerLifetimeValue} prefix="$" icon={DollarSign} iconColor="text-amber-400" />
            </div>
            <LeaderboardTable users={data.userPerformance.slice(0, 3)} />
          </div>
        </div>

        {/* Team Activity & Productivity */}
        <div className="space-y-4">
          <SectionHeader title="Team Activity & Productivity" icon={Activity} iconColor="text-blue-400" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Emails Sent" value={data.activityAnalytics.emailsSent} icon={Mail} iconColor="text-blue-400" />
            <StatCard title="Calls Logged" value={data.activityAnalytics.callsMade} icon={Phone} iconColor="text-emerald-400" />
            <StatCard title="Meetings Held" value={data.activityAnalytics.meetingsScheduled} icon={Video} iconColor="text-purple-400" />
            <StatCard title="Documents Shared" value={data.activityAnalytics.documentsSent} icon={FileText} iconColor="text-amber-400" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-crm-surface/60 backdrop-blur-md p-6 border border-crm-border rounded-2xl shadow-xl space-y-4">
              <h3 className="text-sm font-extrabold text-crm-text">Task Completion Status</h3>
              <div className="grid grid-cols-2 gap-4">
                <StatCard title="Completed Tasks" value={data.taskAnalytics.completedTasks} icon={CheckCircle} iconColor="text-emerald-400" />
                <StatCard title="Overdue Tasks" value={data.taskAnalytics.overdueTasks} icon={XCircle} iconColor="text-red-400" />
              </div>
            </div>

            <div className="bg-crm-surface/60 backdrop-blur-md p-6 border border-crm-border rounded-2xl shadow-xl flex flex-col justify-center gap-3">
              <h3 className="text-sm font-extrabold text-crm-text">Task Efficiency Rate</h3>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-black text-emerald-400">{data.taskAnalytics.completionRate}%</div>
                <div className="text-xs text-crm-muted">
                  <p className="font-bold text-crm-text">High Productivity Score</p>
                  <p>{data.taskAnalytics.completedTasks} of {data.taskAnalytics.totalTasks} total tasks completed on schedule.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
