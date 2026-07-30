import React, { useState, useEffect, useRef, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Settings, 
  X, 
  CheckSquare, 
  Target, 
  Users2, 
  Handshake, 
  Loader2,
  ChevronRight,
  ShieldCheck,
  Clock,
  RefreshCw
} from 'lucide-react';
import { api } from '../services/api';
import { AuthContext } from '../features/auth/context/AuthContext';
import clsx from 'clsx';

interface TopbarProps {
  title?: string;
}

interface SearchResultItem {
  id: number | string;
  type: 'task' | 'contact' | 'deal' | 'lead';
  title: string;
  subtitle: string;
  badge?: string;
  link: string;
}

export const Topbar: React.FC<TopbarProps> = ({ title }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const currentUser = auth?.currentUser;
  const role = currentUser?.role || 'ADMIN';

  const pathName = location.pathname.substring(1) || 'Dashboard';
  const displayTitle = title || pathName;
  const isDashboard = location.pathname === '/' || location.pathname === '/dashboard';

  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Clock state for topbar
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dateRange, setDateRange] = useState('this-month');
  const [department, setDepartment] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced dynamic search across CRM entities
  useEffect(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsOpen(true);
    setLoading(true);

    const timer = setTimeout(async () => {
      const searchItems: SearchResultItem[] = [];

      try {
        const [tasksRes, contactsRes, dealsRes, leadsRes] = await Promise.allSettled([
          api.get('/api/tasks', { params: { size: 20 } }),
          api.get('/api/contacts', { params: { size: 20 } }),
          api.get('/api/deals', { params: { size: 20 } }),
          api.get('/api/leads', { params: { size: 20 } })
        ]);

        if (tasksRes.status === 'fulfilled' && tasksRes.value?.data?.data?.content) {
          tasksRes.value.data.data.content.forEach((t: any) => {
            if (t.title?.toLowerCase().includes(query) || t.taskCode?.toLowerCase().includes(query)) {
              searchItems.push({
                id: `task-${t.id}`,
                type: 'task',
                title: t.title || 'Untitled Task',
                subtitle: `Task ${t.taskCode || ''} • Status: ${t.status || 'Pending'}`,
                badge: t.priority || 'Task',
                link: '/tasks'
              });
            }
          });
        }

        if (contactsRes.status === 'fulfilled' && contactsRes.value?.data?.data?.content) {
          contactsRes.value.data.data.content.forEach((c: any) => {
            const name = `${c.firstName || ''} ${c.lastName || ''}`.trim();
            if (name.toLowerCase().includes(query) || c.email?.toLowerCase().includes(query)) {
              searchItems.push({
                id: `contact-${c.id}`,
                type: 'contact',
                title: name || c.email || 'Contact',
                subtitle: `${c.companyName || 'No Company'} • ${c.email || ''}`,
                badge: c.designation || 'Contact',
                link: `/contacts/${c.id}`
              });
            }
          });
        }

        if (dealsRes.status === 'fulfilled') {
          const dealsData = dealsRes.value?.data?.content || dealsRes.value?.data?.data?.content || [];
          dealsData.forEach((d: any) => {
            if (d.title?.toLowerCase().includes(query) || d.company?.toLowerCase().includes(query)) {
              searchItems.push({
                id: `deal-${d.id}`,
                type: 'deal',
                title: d.title || 'Untitled Deal',
                subtitle: `${d.company || ''} • Value: $${(d.value || 0).toLocaleString()}`,
                badge: d.stage || 'Deal',
                link: `/deals/${d.id}`
              });
            }
          });
        }

        if (leadsRes.status === 'fulfilled') {
          const leadsData = leadsRes.value?.data?.content || leadsRes.value?.data?.data?.content || [];
          leadsData.forEach((l: any) => {
            const name = `${l.firstName || ''} ${l.lastName || ''}`.trim();
            if (name.toLowerCase().includes(query) || l.company?.toLowerCase().includes(query)) {
              searchItems.push({
                id: `lead-${l.id}`,
                type: 'lead',
                title: name || l.company || 'Lead',
                subtitle: `${l.company || ''} • ${l.email || ''}`,
                badge: l.status || 'Lead',
                link: `/leads/${l.id}`
              });
            }
          });
        }
      } catch (err) {
        console.error('Global search error:', err);
      } finally {
        setResults(searchItems);
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSelect = (link: string) => {
    setIsOpen(false);
    setSearchTerm('');
    navigate(link);
  };

  const getIcon = (type: SearchResultItem['type']) => {
    switch (type) {
      case 'task': return <CheckSquare className="w-4 h-4 text-blue-400" />;
      case 'contact': return <Users2 className="w-4 h-4 text-emerald-400" />;
      case 'deal': return <Handshake className="w-4 h-4 text-amber-400" />;
      case 'lead': return <Target className="w-4 h-4 text-purple-400" />;
    }
  };

  const handleRefreshClick = () => {
    setRefreshing(true);
    window.dispatchEvent(new Event('refreshDashboard'));
    setTimeout(() => setRefreshing(false), 800);
  };

  return (
    <header className="h-16 flex-shrink-0 backdrop-blur-md bg-[#1B1D24]/90 border-b border-crm-border flex items-center justify-between px-6 z-30 sticky top-0 shadow-md">
      
      {/* Left: Title + Role Card next to Dashboard */}
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-extrabold capitalize text-white tracking-tight">{displayTitle}</h1>
        
        {/* Admin Role Badge inline next to header */}
        <span className={clsx(
          "px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border flex items-center gap-1 shadow-sm",
          role === 'ADMIN' && "bg-purple-500/15 border-purple-500/30 text-purple-400",
          role === 'MANAGER' && "bg-blue-500/15 border-blue-500/30 text-blue-400",
          role === 'SALES' && "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
          role === 'SUPPORT' && "bg-amber-500/15 border-amber-500/30 text-amber-400"
        )}>
          <ShieldCheck className="w-3 h-3 text-purple-400" />
          {role} SCOPE
        </span>
      </div>

      {/* Center: Search input */}
      <div className="flex-1 max-w-sm mx-4 relative" ref={containerRef}>
        <form onSubmit={(e) => { e.preventDefault(); if (results.length > 0) handleSelect(results[0].link); }} className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-crm-muted group-focus-within:text-crm-primary transition-colors" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => searchTerm.trim() && setIsOpen(true)}
            placeholder="Search CRM records..." 
            className="w-full bg-crm-bg border border-crm-border rounded-xl pl-9 pr-8 py-1.5 text-xs text-white placeholder:text-crm-muted focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => { setSearchTerm(''); setIsOpen(false); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-crm-muted hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Dynamic Search Dropdown */}
        {isOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-crm-card border border-crm-border rounded-xl shadow-2xl overflow-hidden z-50 max-h-96 flex flex-col">
            <div className="px-4 py-2 border-b border-crm-border/60 bg-crm-surface/50 text-xs font-semibold text-crm-muted uppercase tracking-wider flex items-center justify-between">
              <span>Search Results</span>
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-crm-primary" />}
            </div>

            <div className="overflow-y-auto custom-scrollbar flex-1 divide-y divide-crm-border/40">
              {loading && results.length === 0 ? (
                <div className="p-6 text-center text-xs text-crm-muted flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-crm-primary" />
                  Searching records...
                </div>
              ) : results.length > 0 ? (
                results.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item.link)}
                    className="p-2.5 hover:bg-crm-surface/80 cursor-pointer transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="p-1.5 rounded-lg bg-crm-surface border border-crm-border/60">
                        {getIcon(item.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-white group-hover:text-crm-primary truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-crm-muted truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="w-3.5 h-3.5 text-crm-muted group-hover:text-white" />
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-crm-muted">
                  No matching records for "{searchTerm}".
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Controls: Filters, Time & Settings */}
      <div className="flex items-center gap-2.5">
        {/* Live Ticking Clock */}
        <div className="hidden xl:flex items-center gap-1.5 text-xs font-mono text-slate-300 bg-crm-surface px-3 py-1.5 rounded-xl border border-crm-border">
          <Clock className="w-3.5 h-3.5 text-crm-primary animate-pulse" />
          <span>{currentTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
          <span className="text-crm-border">|</span>
          <span className="text-crm-primary font-bold">{currentTime.toLocaleTimeString()}</span>
        </div>

        {/* Filters shown on Dashboard page */}
        {isDashboard && (
          <>
            <select
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value);
                window.dispatchEvent(new CustomEvent('dashboardDateRangeChange', { detail: e.target.value }));
              }}
              className="bg-crm-surface border border-crm-border text-white text-xs font-semibold rounded-xl px-2.5 py-1.5 outline-none focus:border-crm-primary cursor-pointer shadow-sm"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="this-month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="this-year">This Year</option>
            </select>

            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                window.dispatchEvent(new CustomEvent('dashboardDepartmentChange', { detail: e.target.value }));
              }}
              className="hidden md:block bg-crm-surface border border-crm-border text-white text-xs font-semibold rounded-xl px-2.5 py-1.5 outline-none focus:border-crm-primary cursor-pointer shadow-sm"
            >
              <option value="all">All Depts</option>
              <option value="salesteam">Sales</option>
              <option value="supportteam">Support</option>
            </select>

            <button
              onClick={handleRefreshClick}
              disabled={refreshing}
              className="p-1.5 bg-crm-surface border border-crm-border text-crm-muted hover:text-white rounded-xl hover:border-crm-primary transition-all cursor-pointer shadow-sm"
              title="Refresh Dashboard"
            >
              <RefreshCw className={clsx("w-3.5 h-3.5", refreshing && "animate-spin text-crm-primary")} />
            </button>
          </>
        )}

        <button 
          onClick={() => navigate('/settings')}
          className="p-1.5 text-crm-muted hover:text-white rounded-xl hover:bg-crm-card border border-transparent hover:border-crm-border transition-colors cursor-pointer"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
