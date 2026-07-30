import React, { useState, useEffect, useRef } from 'react';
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
  ChevronRight 
} from 'lucide-react';
import { api } from '../services/api';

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
  const pathName = location.pathname.substring(1) || 'Dashboard';
  const displayTitle = title || pathName;

  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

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
        // Fetch Tasks, Contacts, Deals, and Leads in parallel
        const [tasksRes, contactsRes, dealsRes, leadsRes] = await Promise.allSettled([
          api.get('/api/tasks', { params: { size: 20 } }),
          api.get('/api/contacts', { params: { size: 20 } }),
          api.get('/api/deals', { params: { size: 20 } }),
          api.get('/api/leads', { params: { size: 20 } })
        ]);

        // Process Tasks
        if (tasksRes.status === 'fulfilled' && tasksRes.value?.data?.data?.content) {
          const tasks = tasksRes.value.data.data.content;
          tasks.forEach((t: any) => {
            const titleMatch = t.title?.toLowerCase().includes(query);
            const codeMatch = t.taskCode?.toLowerCase().includes(query);
            const descMatch = t.description?.toLowerCase().includes(query);
            if (titleMatch || codeMatch || descMatch) {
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

        // Process Contacts
        if (contactsRes.status === 'fulfilled' && contactsRes.value?.data?.data?.content) {
          const contacts = contactsRes.value.data.data.content;
          contacts.forEach((c: any) => {
            const name = `${c.firstName || ''} ${c.lastName || ''}`.trim();
            const nameMatch = name.toLowerCase().includes(query);
            const emailMatch = c.email?.toLowerCase().includes(query);
            const companyMatch = c.companyName?.toLowerCase().includes(query);
            if (nameMatch || emailMatch || companyMatch) {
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

        // Process Deals
        if (dealsRes.status === 'fulfilled') {
          const dealsData = dealsRes.value?.data?.content || dealsRes.value?.data?.data?.content || [];
          dealsData.forEach((d: any) => {
            const titleMatch = d.title?.toLowerCase().includes(query);
            const companyMatch = d.company?.toLowerCase().includes(query);
            const stageMatch = d.stage?.toLowerCase().includes(query);
            if (titleMatch || companyMatch || stageMatch) {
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

        // Process Leads
        if (leadsRes.status === 'fulfilled') {
          const leadsData = leadsRes.value?.data?.content || leadsRes.value?.data?.data?.content || [];
          leadsData.forEach((l: any) => {
            const name = `${l.firstName || ''} ${l.lastName || ''}`.trim();
            const nameMatch = name.toLowerCase().includes(query);
            const companyMatch = l.company?.toLowerCase().includes(query);
            const emailMatch = l.email?.toLowerCase().includes(query);
            if (nameMatch || companyMatch || emailMatch) {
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0].link);
    } else {
      const query = searchTerm.toLowerCase();
      if (query.includes('contact')) navigate('/contacts');
      else if (query.includes('task')) navigate('/tasks');
      else if (query.includes('deal')) navigate('/deals');
      else if (query.includes('lead')) navigate('/leads');
    }
  };

  const getIcon = (type: SearchResultItem['type']) => {
    switch (type) {
      case 'task':
        return <CheckSquare className="w-4 h-4 text-blue-400" />;
      case 'contact':
        return <Users2 className="w-4 h-4 text-emerald-400" />;
      case 'deal':
        return <Handshake className="w-4 h-4 text-amber-400" />;
      case 'lead':
        return <Target className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <header className="h-16 flex-shrink-0 backdrop-blur-md bg-[#1B1D24]/80 border-b border-crm-border flex items-center justify-between px-6 z-30 sticky top-0">
      <div className="flex items-center gap-4 flex-1">
        <h1 className="text-xl font-semibold capitalize text-white">{displayTitle}</h1>
      </div>

      <div className="flex-1 max-w-md mx-4 relative" ref={containerRef}>
        <form onSubmit={handleSearchSubmit} className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-crm-muted group-focus-within:text-crm-primary transition-colors" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => searchTerm.trim() && setIsOpen(true)}
            placeholder="Search tasks, contacts, deals, leads..." 
            className="w-full bg-crm-bg border border-crm-border rounded-lg pl-10 pr-9 py-2 text-sm text-white placeholder:text-crm-muted focus:outline-none focus:border-crm-primary focus:ring-1 focus:ring-crm-primary transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setIsOpen(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-crm-muted hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Dynamic Global Search Dropdown Overlay */}
        {isOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-crm-card border border-crm-border rounded-xl shadow-2xl overflow-hidden z-50 max-h-96 flex flex-col">
            <div className="px-4 py-2 border-b border-crm-border/60 bg-crm-surface/50 text-xs font-semibold text-crm-muted uppercase tracking-wider flex items-center justify-between">
              <span>Search Results</span>
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-crm-primary" />}
            </div>

            <div className="overflow-y-auto custom-scrollbar flex-1 divide-y divide-crm-border/40">
              {loading && results.length === 0 ? (
                <div className="p-6 text-center text-sm text-crm-muted flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-crm-primary" />
                  Searching CRM records...
                </div>
              ) : results.length > 0 ? (
                results.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item.link)}
                    className="p-3 hover:bg-crm-surface/80 cursor-pointer transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="p-2 rounded-lg bg-crm-surface border border-crm-border/60 group-hover:border-crm-primary/40 transition-colors">
                        {getIcon(item.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-white group-hover:text-crm-primary transition-colors truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-crm-muted truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-3">
                      {item.badge && (
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-crm-surface border border-crm-border text-crm-muted">
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-crm-muted group-hover:text-white transition-colors" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-sm text-crm-muted">
                  No matching tasks, contacts, deals, or leads found for "<span className="text-white font-medium">{searchTerm}</span>".
                </div>
              )}
            </div>

            <div className="p-2 border-t border-crm-border/60 bg-crm-surface/30 text-xs text-crm-muted text-center">
              Press <kbd className="px-1.5 py-0.5 rounded bg-crm-surface border border-crm-border text-white text-[10px]">Enter</kbd> to open top match
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 flex-1 justify-end">
        <button 
          onClick={() => navigate('/settings')}
          className="p-2 text-crm-muted hover:text-white rounded-lg hover:bg-crm-card transition-colors cursor-pointer"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
