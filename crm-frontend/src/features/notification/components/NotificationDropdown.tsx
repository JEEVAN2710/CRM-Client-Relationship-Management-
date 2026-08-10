import React, { useState, useEffect } from 'react';
import { Bell, Check, Loader2 } from 'lucide-react';
import { api } from '../../../services/api';
import { Notification, NotificationState } from '../types/notification.types';
import { motion, AnimatePresence } from 'framer-motion';

export const NotificationDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState<NotificationState>({
    notifications: [],
    unreadCount: 0,
    loading: true,
    error: null,
  });

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/api/notifications?page=0&size=10').catch(() => null);
      const content = response?.data?.content || response?.data?.data?.content || [];
      const unreadResponse = await api.get('/api/notifications/unread-count').catch(() => null);
      const unreadCount = typeof unreadResponse?.data === 'number' ? unreadResponse.data : (unreadResponse?.data?.data || 0);
      
      setState({
        notifications: content,
        unreadCount: unreadCount,
        loading: false,
        error: null,
      });
    } catch (error) {
      console.warn('Failed to fetch notifications', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Poll every minute
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setState(prev => ({
        ...prev,
        notifications: prev.notifications.map(n => n.id === id ? { ...n, isRead: true } : n),
        unreadCount: Math.max(0, prev.unreadCount - 1)
      }));
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/api/notifications/read-all');
      setState(prev => ({
        ...prev,
        notifications: prev.notifications.map(n => ({ ...n, isRead: true })),
        unreadCount: 0
      }));
    } catch (error) {
      console.error('Failed to mark all as read', error);
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-1.5 text-crm-muted hover:text-crm-text rounded-xl hover:bg-crm-card border border-transparent hover:border-crm-border transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {state.unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-crm-text text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-crm-bg shadow-sm shadow-red-500/50">
            {state.unreadCount > 99 ? '99+' : state.unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 bg-crm-card border border-crm-border rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col"
          >
            <div className="p-3 border-b border-crm-border flex items-center justify-between bg-crm-surface/50">
              <h3 className="text-sm font-bold text-crm-text flex items-center gap-2">
                Notifications
                {state.unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-crm-primary/20 text-crm-primary text-[10px]">
                    {state.unreadCount} new
                  </span>
                )}
              </h3>
              <div className="flex gap-2">
                <button onClick={markAllAsRead} className="text-[10px] font-semibold text-crm-primary hover:text-crm-text transition-colors" title="Mark all read">
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto custom-scrollbar">
              {state.loading ? (
                <div className="p-6 flex justify-center text-crm-muted">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              ) : state.notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-crm-muted flex flex-col items-center gap-2">
                  <Bell className="w-6 h-6 opacity-20" />
                  <p>You're all caught up!</p>
                </div>
              ) : (
                <div className="divide-y divide-crm-border/40">
                  {state.notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      onClick={() => {
                        if (!notification.isRead) markAsRead(notification.id);
                      }}
                      className={`p-3 hover:bg-crm-surface cursor-pointer transition-colors ${!notification.isRead ? 'bg-crm-primary/5' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!notification.isRead ? 'bg-crm-primary shadow-[0_0_5px_rgba(139,92,246,0.5)]' : 'bg-transparent'}`} />
                        <div>
                          <p className="text-xs font-bold text-crm-text mb-0.5">{notification.title}</p>
                          <p className="text-[11px] text-crm-muted leading-snug">{notification.message}</p>
                          <p className="text-[9px] text-crm-border font-medium mt-1 uppercase tracking-wide">
                            {new Date(notification.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-2 border-t border-crm-border bg-crm-surface/50 text-center">
              <button className="text-[10px] font-bold text-crm-muted hover:text-crm-text transition-colors">
                View All Notifications
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
