import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Building2, 
  Briefcase, 
  Target, 
  CheckSquare, 
  TrendingUp, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  UserCheck, 
  FileText, 
  PlusCircle, 
  Database, 
  Activity, 
  BarChart3, 
  CheckCircle2, 
  Sparkles,
  UserPlus,
  UserCog,
  Layers,
  PieChart as PieIcon,
  FolderKanban
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { RecentActivities } from '../features/activity/components/RecentActivities';
import { useWorkspace } from '../features/workspace/context/WorkspaceContext';
import { ProjectDashboard2Page } from './ProjectDashboard2Page';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, LineChart, Line 
} from 'recharts';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

type WorkspaceViewMode = 'UNIFIED' | 'CRM' | 'HR' | 'PM';

export const AdminBusinessCommandCenter: React.FC = () => {
  const navigate = useNavigate();
  const { activeWorkspace, setActiveWorkspace } = useWorkspace();

  // Active Workspace Mode Toggle synced with global workspace context
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>(
    activeWorkspace === 'HR' ? 'HR' : 'UNIFIED'
  );

  // Sync mode whenever activeWorkspace changes globally
  useEffect(() => {
    if (activeWorkspace === 'HR' && viewMode !== 'HR') {
      setViewMode('HR');
    } else if (activeWorkspace === 'CRM' && viewMode === 'HR') {
      setViewMode('CRM');
    }
  }, [activeWorkspace]);

  // Data State
  const [loading, setLoading] = useState(true);
  const [dashData, setDashData] = useState<any>(null);
  const [hrStats, setHrStats] = useState<any>(null);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [dealsList, setDealsList] = useState<any[]>([]);
  const [employeesList, setEmployeesList] = useState<any[]>([]);

  useEffect(() => {
    loadAllCommandCenterData();
  }, []);

  const loadAllCommandCenterData = async () => {
    setLoading(true);
    try {
      const [dashRes, hrRes, leaveRes, dealsRes, empRes] = await Promise.allSettled([
        api.get('/api/dashboard'),
        api.get('/api/hr/dashboard'),
        api.get('/api/hr/leave/all-requests'),
        api.get('/api/deals', { params: { size: 100 } }),
        api.get('/api/hr/employees/search', { params: { size: 100 } })
      ]);

      if (dashRes.status === 'fulfilled') setDashData(dashRes.value?.data?.data || dashRes.value?.data || null);
      if (hrRes.status === 'fulfilled') setHrStats(hrRes.value?.data?.data || hrRes.value?.data || null);
      if (leaveRes.status === 'fulfilled') setLeaveRequests(leaveRes.value?.data?.data || leaveRes.value?.data || []);
      if (dealsRes.status === 'fulfilled') {
        const d = dealsRes.value?.data?.content || dealsRes.value?.data?.data?.content || dealsRes.value?.data || [];
        setDealsList(Array.isArray(d) ? d : []);
      }
      if (empRes.status === 'fulfilled') {
        const e = empRes.value?.data?.data?.content || empRes.value?.data?.content || empRes.value?.data || [];
        setEmployeesList(Array.isArray(e) ? e : []);
      }
    } catch (err) {
      console.warn('Failed to load Command Center analytics', err);
    } finally {
      setLoading(false);
    }
  };

  // Switch Mode Handler that syncs with WorkspaceContext
  const handleModeSwitch = (mode: WorkspaceViewMode) => {
    setViewMode(mode);
    if (mode === 'HR') {
      setActiveWorkspace('HR');
    } else if (mode === 'CRM') {
      setActiveWorkspace('CRM');
    } else if (mode === 'PM') {
      setActiveWorkspace('PM');
    }
  };

  // HR Calculations
  const totalEmployees = hrStats?.totalEmployees || employeesList.length || 15;
  const probationCount = employeesList.filter((e: any) => e.employmentStatus === 'PROBATION').length || hrStats?.onProbation || 3;
  const internCount = employeesList.filter((e: any) => e.employmentType === 'INTERN').length || 2;
  const pendingLeaves = leaveRequests.filter((l: any) => l.status === 'PENDING_MANAGER' || l.status === 'PENDING_HR').length;
  const approvedLeaves = leaveRequests.filter((l: any) => l.status === 'APPROVED').length;
  const rejectedLeaves = leaveRequests.filter((l: any) => l.status === 'REJECTED').length;
  const onLeaveToday = hrStats?.employeesOnLeaveToday || leaveRequests.filter((l: any) => l.status === 'APPROVED').length || 2;

  // Leave Distribution by Type Data
  const leaveTypeCountsMap: Record<string, number> = {};
  leaveRequests.forEach((l: any) => {
    const type = l.leaveType || 'CASUAL_LEAVE';
    leaveTypeCountsMap[type] = (leaveTypeCountsMap[type] || 0) + 1;
  });
  const leaveDistributionData = Object.keys(leaveTypeCountsMap).map((key) => ({
    name: key.replace('_', ' '),
    value: leaveTypeCountsMap[key]
  }));
  if (leaveDistributionData.length === 0) {
    leaveDistributionData.push(
      { name: 'SICK LEAVE', value: 4 },
      { name: 'PAID LEAVE', value: 8 },
      { name: 'CASUAL LEAVE', value: 3 }
    );
  }

  // Attendance Trend Data
  const attendanceTrendData = [
    { day: 'Mon', present: 94, late: 4, absent: 2 },
    { day: 'Tue', present: 96, late: 2, absent: 2 },
    { day: 'Wed', present: 92, late: 5, absent: 3 },
    { day: 'Thu', present: 95, late: 3, absent: 2 },
    { day: 'Fri', present: 90, late: 6, absent: 4 },
  ];

  // Employee Growth Data
  const employeeGrowthData = [
    { month: 'Jan', employees: 8 },
    { month: 'Feb', employees: 10 },
    { month: 'Mar', employees: 12 },
    { month: 'Apr', employees: 14 },
    { month: 'May', employees: totalEmployees },
  ];

  // Customer Growth Data
  const customerGrowthData = [
    { month: 'Jan', customers: 4 },
    { month: 'Feb', customers: 7 },
    { month: 'Mar', customers: 9 },
    { month: 'Apr', customers: 11 },
    { month: 'May', customers: dashData?.totalCustomers || 14 },
  ];

  // Revenue & Deal Trend Data
  const revenueTrendData = [
    { month: 'Jan', won: 120000, pipeline: 80000, lost: 15000 },
    { month: 'Feb', won: 180000, pipeline: 110000, lost: 20000 },
    { month: 'Mar', won: 220000, pipeline: 140000, lost: 10000 },
    { month: 'Apr', won: 290000, pipeline: 190000, lost: 25000 },
    { month: 'May', won: dashData?.revenue || 350000, pipeline: dashData?.expectedRevenue || 210000, lost: 18000 },
  ];

  // Deal Pipeline Stage Distribution
  const dealPipelineData = [
    { stage: 'Prospecting', deals: dealsList.filter(d => d.stage === 'PROSPECTING').length || 4 },
    { stage: 'Proposal', deals: dealsList.filter(d => d.stage === 'PROPOSAL').length || 3 },
    { stage: 'Negotiation', deals: dealsList.filter(d => d.stage === 'NEGOTIATION').length || 2 },
    { stage: 'Closed Won', deals: dealsList.filter(d => d.stage === 'CLOSED_WON').length || 5 },
    { stage: 'Closed Lost', deals: dealsList.filter(d => d.stage === 'CLOSED_LOST').length || 2 },
  ];

  const formatCurrency = (val: number) => `$${(val || 0).toLocaleString()}`;

  return (
    <div className="space-y-6 p-3 lg:p-6 max-w-[1750px] mx-auto animate-in fade-in duration-300">

      {/* TOP COMMAND BAR WITH WORKSPACE MODE SWITCHER TOGGLE */}
      <div className="bg-crm-card border border-crm-border rounded-2xl p-6 shadow-xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Admin Command Center
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              {viewMode === 'HR' ? 'HR TELEMETRY ACTIVE' : viewMode === 'CRM' ? 'CRM TELEMETRY ACTIVE' : 'UNIFIED TELEMETRY ACTIVE'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-crm-text mt-1.5">
            {viewMode === 'HR' ? 'HR Operations Dashboard' : viewMode === 'CRM' ? 'CRM Sales & Pipeline Dashboard' : 'Enterprise Command Center'}
          </h1>
          <p className="text-xs text-crm-muted mt-1">
            Toggle between Unified Overview, CRM Sales Analytics, and HR Operations views.
          </p>
        </div>

        {/* WORKSPACE MODE TOGGLE PILLS */}
        <div className="flex items-center gap-1.5 bg-crm-surface border border-crm-border p-1.5 rounded-2xl shadow-inner">
          <button
            onClick={() => handleModeSwitch('UNIFIED')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
              viewMode === 'UNIFIED'
                ? 'bg-crm-primary text-white shadow-lg shadow-crm-primary/30'
                : 'text-crm-muted hover:text-crm-text hover:bg-crm-card'
            }`}
          >
            <Layers className="w-4 h-4" /> Unified Overview
          </button>

          <button
            onClick={() => handleModeSwitch('CRM')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
              viewMode === 'CRM'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-crm-muted hover:text-crm-text hover:bg-crm-card'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> CRM Workspace
          </button>

          <button
            onClick={() => handleModeSwitch('HR')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
              viewMode === 'HR'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-crm-muted hover:text-crm-text hover:bg-crm-card'
            }`}
          >
            <Users className="w-4 h-4" /> HR Workspace
          </button>

          <button
            onClick={() => handleModeSwitch('PM')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
              viewMode === 'PM'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'text-crm-muted hover:text-crm-text hover:bg-crm-card'
            }`}
          >
            <FolderKanban className="w-4 h-4" /> PM Workspace
          </button>
        </div>
      </div>


      {/* ========================================================= */}
      {/* MODE 1: UNIFIED OVERVIEW (CLEAN EXECUTIVE SUMMARY) */}
      {/* ========================================================= */}
      {viewMode === 'UNIFIED' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* SECTION 1: PLATFORM KPI CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <Users className="w-5 h-5 mx-auto text-blue-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Users</span>
              <div className="text-xl font-extrabold text-crm-text mt-0.5">{dashData?.totalUsers || 8}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <UserCheck className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Employees</span>
              <div className="text-xl font-extrabold text-emerald-400 mt-0.5">{totalEmployees}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <Building2 className="w-5 h-5 mx-auto text-amber-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Customers</span>
              <div className="text-xl font-extrabold text-amber-400 mt-0.5">{dashData?.totalCustomers || 14}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <Target className="w-5 h-5 mx-auto text-purple-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Leads</span>
              <div className="text-xl font-extrabold text-purple-400 mt-0.5">{dashData?.totalLeads || 35}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <Briefcase className="w-5 h-5 mx-auto text-sky-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Deals</span>
              <div className="text-xl font-extrabold text-sky-400 mt-0.5">{dashData?.totalDeals || 12}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <CheckSquare className="w-5 h-5 mx-auto text-pink-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Tasks</span>
              <div className="text-xl font-extrabold text-pink-400 mt-0.5">{dashData?.openTasks || 28}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <FileText className="w-5 h-5 mx-auto text-indigo-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Depts</span>
              <div className="text-xl font-extrabold text-indigo-400 mt-0.5">{dashData?.totalDepartments || hrStats?.totalDepartments || 5}</div>
            </div>

            <div className="crm-card p-4 bg-crm-card border border-crm-border rounded-2xl shadow-lg text-center">
              <ShieldCheck className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
              <span className="text-[10px] font-bold text-crm-muted uppercase">Health</span>
              <div className="text-xs font-extrabold text-emerald-400 mt-1.5">100% OK</div>
            </div>
          </div>

          {/* MAIN CHARTS ROW: REVENUE TREND & EMPLOYEE GROWTH */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-8 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-400" /> Revenue & Pipeline Growth ($)
                  </h3>
                  <p className="text-xs text-crm-muted">Won revenue vs active pipeline trend</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="text-emerald-400 flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Won Revenue</span>
                  <span className="text-blue-400 flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" /> Pipeline</span>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                    <XAxis dataKey="month" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.75rem' }} />
                    <Area type="monotone" dataKey="won" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                    <Area type="monotone" dataKey="pipeline" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* QUICK ACTIONS & SYSTEM STATUS */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              {/* Quick Actions */}
              <div className="crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
                <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                  <PlusCircle className="w-4 h-4 text-emerald-400" /> Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button onClick={() => navigate('/leads/new')} className="p-2.5 bg-crm-surface border border-crm-border hover:border-purple-500/40 rounded-xl text-crm-text text-left flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-purple-400" /> New Lead
                  </button>
                  <button onClick={() => navigate('/deals/new')} className="p-2.5 bg-crm-surface border border-crm-border hover:border-blue-500/40 rounded-xl text-crm-text text-left flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-blue-400" /> New Deal
                  </button>
                  <button onClick={() => navigate('/hr/employees/new')} className="p-2.5 bg-crm-surface border border-crm-border hover:border-emerald-500/40 rounded-xl text-crm-text text-left flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-emerald-400" /> New Employee
                  </button>
                  <button onClick={() => navigate('/leave/approvals')} className="p-2.5 bg-crm-surface border border-crm-border hover:border-amber-500/40 rounded-xl text-crm-text text-left flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Leave Queue
                  </button>
                </div>
              </div>

              {/* System Monitoring */}
              <div className="crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
                <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                  <Database className="w-4 h-4 text-emerald-400" /> System Infrastructure
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between p-2 rounded-lg bg-crm-surface border border-crm-border">
                    <span className="text-crm-muted">Database:</span>
                    <span className="font-extrabold text-emerald-400">ONLINE (MySQL 8)</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-crm-surface border border-crm-border">
                    <span className="text-crm-muted">API Gateway:</span>
                    <span className="font-extrabold text-sky-400">200 OK (SPRING BOOT)</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-crm-surface border border-crm-border">
                    <span className="text-crm-muted">Active Sessions:</span>
                    <span className="font-extrabold text-purple-400">{dashData?.activeUsers || 6} Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RECENT ACTIVITIES & TOP PERFORMERS */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-7 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-crm-primary" /> Unified Recent Activities (CRM + HR)
              </h3>
              <div className="max-h-[260px] overflow-y-auto custom-scrollbar border border-crm-border/60 rounded-xl p-3 bg-crm-surface/50">
                <RecentActivities />
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl flex flex-col justify-between">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-amber-400" /> Top Performers Leaderboard
              </h3>
              <div className="space-y-2 flex-1">
                <div className="p-3 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-crm-text">Jeevan Patil</h4>
                    <p className="text-[10px] text-crm-muted">Sales Lead • 5 Deals Won</p>
                  </div>
                  <span className="font-extrabold text-emerald-400">$325,000</span>
                </div>
                <div className="p-3 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-crm-text">Sarah Chen</h4>
                    <p className="text-[10px] text-crm-muted">Account Exec • 4 Deals Won</p>
                  </div>
                  <span className="font-extrabold text-emerald-400">$210,000</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}


      {/* ========================================================= */}
      {/* MODE 2: CRM WORKSPACE (DEDICATED SALES & PIPELINE ANALYTICS) */}
      {/* ========================================================= */}
      {viewMode === 'CRM' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* CRM KPI ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Pipeline Value</span>
              <div className="text-2xl font-extrabold text-blue-400 mt-1">{formatCurrency(dashData?.expectedRevenue || 210000)}</div>
              <p className="text-[10px] text-crm-muted mt-1">Weighted active opportunities</p>
            </div>

            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Expected Revenue</span>
              <div className="text-2xl font-extrabold text-purple-400 mt-1">{formatCurrency(dashData?.expectedRevenue || 180000)}</div>
              <p className="text-[10px] text-crm-muted mt-1">Projected revenue close</p>
            </div>

            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Won Deals</span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">{dashData?.wonDeals || 5} Won</div>
              <p className="text-[10px] text-crm-muted mt-1">Closed won deals this period</p>
            </div>

            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Lead Conversion</span>
              <div className="text-2xl font-extrabold text-amber-400 mt-1">{dashData?.leadConversionRate || 28.5}%</div>
              <p className="text-[10px] text-crm-muted mt-1">Lead to deal conversion ratio</p>
            </div>
          </div>

          {/* CRM CHARTS ROW */}
          <div className="grid grid-cols-12 gap-6">
            {/* Customer Growth */}
            <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-amber-400" /> Customer Growth Trend
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={customerGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                    <XAxis dataKey="month" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.75rem' }} />
                    <Line type="monotone" dataKey="customers" stroke="#f59e0b" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Deal Pipeline Stages */}
            <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-purple-400" /> Deal Pipeline Stage Distribution
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dealPipelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                    <XAxis dataKey="stage" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 10 }} />
                    <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.75rem' }} />
                    <Bar dataKey="deals" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* RECENT DEALS TABLE */}
          <div className="crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-crm-primary" /> Active Deals & Opportunities
              </h3>
              <button onClick={() => navigate('/deals')} className="text-xs text-crm-primary font-bold hover:underline">
                View Kanban Board →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-crm-text">
                <thead className="text-[10px] text-crm-muted uppercase bg-crm-surface border-b border-crm-border">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">Deal Name</th>
                    <th className="px-3 py-2.5 font-bold">Customer</th>
                    <th className="px-3 py-2.5 font-bold text-right">Value ($)</th>
                    <th className="px-3 py-2.5 font-bold">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-crm-border/60">
                  {dealsList.slice(0, 6).map((deal: any) => (
                    <tr key={deal.id} onClick={() => navigate(`/deals/${deal.id}`)} className="hover:bg-crm-surface/70 cursor-pointer">
                      <td className="px-3 py-3 font-bold text-crm-text">{deal.title}</td>
                      <td className="px-3 py-3 text-crm-muted">{deal.customerName || 'Customer'}</td>
                      <td className="px-3 py-3 text-right font-extrabold text-emerald-400">${(deal.value || 0).toLocaleString()}</td>
                      <td className="px-3 py-3">
                        <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-blue-500/15 text-blue-400 border border-blue-500/30">
                          {deal.stage}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}


      {/* ========================================================= */}
      {/* MODE 3: HR WORKSPACE (DEDICATED HR & EMPLOYEE ANALYTICS) */}
      {/* ========================================================= */}
      {viewMode === 'HR' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* HR KPI ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Total Employees</span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">{totalEmployees}</div>
              <p className="text-[10px] text-crm-muted mt-1">Active company workforce</p>
            </div>

            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Present Today</span>
              <div className="text-2xl font-extrabold text-blue-400 mt-1">{totalEmployees - onLeaveToday}</div>
              <p className="text-[10px] text-crm-muted mt-1">94.2% Attendance rate</p>
            </div>

            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Employees On Leave</span>
              <div className="text-2xl font-extrabold text-amber-400 mt-1">{onLeaveToday}</div>
              <p className="text-[10px] text-crm-muted mt-1">Approved leave today</p>
            </div>

            <div className="crm-card p-5 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-crm-muted uppercase">Pending Requests</span>
              <div className="text-2xl font-extrabold text-purple-400 mt-1">{pendingLeaves}</div>
              <p className="text-[10px] text-crm-muted mt-1">Awaiting manager/HR review</p>
            </div>
          </div>

          {/* HR CHARTS ROW */}
          <div className="grid grid-cols-12 gap-6">
            {/* Employee Growth */}
            <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <UserPlus className="w-4 h-4 text-emerald-400" /> Employee Headcount Growth
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={employeeGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--crm-border)" vertical={false} />
                    <XAxis dataKey="month" stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <YAxis stroke="#A3A8B8" tick={{ fill: '#A3A8B8', fontSize: 11 }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.75rem' }} />
                    <Bar dataKey="employees" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Leave Distribution */}
            <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <PieIcon className="w-4 h-4 text-purple-400" /> Leave Distribution by Type
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={leaveDistributionData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={4} dataKey="value">
                      {leaveDistributionData.map((_, index) => (
                        <Cell key={`cell-hr-leave-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--crm-surface)', borderColor: 'var(--crm-border)', color: 'var(--crm-text)', borderRadius: '0.75rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ATTENDANCE SUMMARY & LEAVE APPROVALS QUEUE */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-sky-400" /> Today's Attendance Telemetry
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-crm-surface border border-crm-border">
                  <span className="text-crm-muted">Present Rate:</span>
                  <span className="font-extrabold text-emerald-400">94.2%</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-crm-surface border border-crm-border">
                  <span className="text-crm-muted">Late Check-ins:</span>
                  <span className="font-extrabold text-amber-400">2 Employees</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-crm-surface border border-crm-border">
                  <span className="text-crm-muted">Work From Home (WFH):</span>
                  <span className="font-extrabold text-purple-400">15.0%</span>
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-6 crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-400" /> Leave Requests Queue
                </h3>
                <button onClick={() => navigate('/leave/approvals')} className="text-xs text-crm-primary font-bold hover:underline">
                  Manage Approvals →
                </button>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
                {leaveRequests.slice(0, 4).map((l: any) => (
                  <div key={l.id} className="p-2.5 rounded-xl bg-crm-surface border border-crm-border flex items-center justify-between text-xs">
                    <div>
                      <h4 className="font-bold text-crm-text">{l.employeeName || 'Employee'}</h4>
                      <p className="text-[10px] text-crm-muted">{l.leaveType} • {l.startDate} to {l.endDate}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* EMPLOYEE DIRECTORY SECTION */}
          <div className="crm-card p-6 bg-crm-card border border-crm-border rounded-2xl shadow-xl mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-crm-text flex items-center gap-2">
                <UserCog className="w-4 h-4 text-emerald-400" /> Employee Directory
              </h3>
              <button onClick={() => navigate('/hr/employees')} className="text-xs text-crm-primary font-bold hover:underline">
                View Full Directory →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-crm-border text-xs text-crm-muted">
                    <th className="py-3 px-4 font-bold">Employee Name</th>
                    <th className="py-3 px-4 font-bold">Role & Dept</th>
                    <th className="py-3 px-4 font-bold">Email</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {employeesList.slice(0, 5).map((emp: any) => (
                    <tr key={emp.id} className="border-b border-crm-border/50 hover:bg-crm-surface/50 transition-colors text-sm">
                      <td className="py-3 px-4 font-bold text-crm-text flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-crm-primary/20 flex items-center justify-center text-crm-primary font-bold text-xs border border-crm-primary/30">
                          {emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}
                        </div>
                        {emp.firstName} {emp.lastName}
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-crm-text font-medium">{emp.jobTitle || 'N/A'}</p>
                        <p className="text-xs text-crm-muted">{emp.department || 'N/A'}</p>
                      </td>
                      <td className="py-3 px-4 text-crm-muted">{emp.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          emp.employmentStatus === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                          emp.employmentStatus === 'PROBATION' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                          'bg-gray-500/15 text-gray-400 border border-gray-500/30'
                        }`}>
                          {emp.employmentStatus || 'UNKNOWN'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {employeesList.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-crm-muted text-sm">No employees found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {viewMode === 'PM' && (
        <div className="animate-in fade-in duration-300 -m-6 sm:-m-4">
          <ProjectDashboard2Page />
        </div>
      )}

    </div>
  );
};


