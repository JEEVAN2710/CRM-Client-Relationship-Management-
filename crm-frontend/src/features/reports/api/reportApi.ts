import { api } from '../../../services/api';
import { DashboardData } from '../types';

const getDateRangeParams = (dateRange: string) => {
  const today = new Date();
  let startDate: Date;
  let endDate = new Date();
  
  // Clone today so we don't mutate it across cases
  const baseDate = new Date(today);
  
  switch (dateRange) {
    case 'today':
      startDate = new Date(baseDate.setHours(0, 0, 0, 0));
      break;
    case 'yesterday':
      startDate = new Date(baseDate);
      startDate.setDate(startDate.getDate() - 1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(baseDate);
      endDate.setDate(endDate.getDate() - 1);
      endDate.setHours(23, 59, 59, 999);
      break;
    case 'last-7':
      startDate = new Date(baseDate);
      startDate.setDate(startDate.getDate() - 7);
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'this-month':
      startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
      break;
    case 'last-month':
      startDate = new Date(baseDate.getFullYear(), baseDate.getMonth() - 1, 1);
      endDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 0);
      endDate.setHours(23, 59, 59, 999);
      break;
    case 'this-year':
      startDate = new Date(baseDate.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  }
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

export const reportApi = {
  getDashboardData: async (dateRange: string): Promise<DashboardData> => {
    try {
      const { startDate, endDate } = getDateRangeParams(dateRange);
      const params = { startDate, endDate };
      
      const [
        salesRes,
        leadsRes,
        customersRes,
        tasksRes,
        usersRes,
        activitiesRes,
        revenueTrendRes,
        pipelineRes,
        leadStatusRes
      ] = await Promise.all([
        api.get('/api/v1/reports/sales/summary', { params }),
        api.get('/api/v1/reports/leads/summary', { params }),
        api.get('/api/v1/reports/customers/summary', { params }),
        api.get('/api/v1/reports/tasks/summary', { params }),
        api.get('/api/v1/reports/users/performance', { params }),
        api.get('/api/v1/reports/activities/summary', { params }),
        api.get('/api/v1/reports/charts/revenue-trend', { params }),
        api.get('/api/v1/reports/charts/pipeline', { params }),
        api.get('/api/v1/reports/charts/lead-status', { params })
      ]);

      const sales = salesRes.data || {};
      const leads = leadsRes.data || {};
      const customers = customersRes.data || {};
      const tasks = tasksRes.data || {};
      const activities = activitiesRes.data || {};

      return {
        salesOverview: {
          totalRevenue: sales.totalRevenue || 0,
          pipelineValue: sales.pipelineValue || 0,
          winRate: sales.winRate || 0,
          expectedRevenue: sales.expectedRevenue || 0,
          openDeals: sales.openDeals || 0,
          wonDeals: sales.wonDeals || 0,
          lostDeals: sales.lostDeals || 0,
          lostRevenue: sales.lostRevenue || 0,
          avgDealSize: sales.averageDealSize || 0
        },
        leadAnalytics: {
          totalLeads: leads.totalLeads || 0,
          newLeads: leads.newLeads || 0,
          qualifiedLeads: leads.qualifiedLeads || 0,
          convertedLeads: leads.convertedLeads || 0,
          conversionRate: leads.conversionRate || 0
        },
        customerAnalytics: {
          totalCustomers: customers.totalCustomers || 0,
          activeCustomers: customers.activeCustomers || 0,
          churnRate: customers.churnRate || 0,
          customerLifetimeValue: customers.customerLifetimeValue || 0
        },
        taskAnalytics: {
          totalTasks: tasks.totalTasks || 0,
          completedTasks: tasks.completedTasks || 0,
          overdueTasks: tasks.overdueTasks || 0,
          completionRate: tasks.completionRate || 0
        },
        userPerformance: (usersRes.data || []).map((u: any) => ({
          userId: u.userId?.toString() || '',
          userName: u.userName || 'Unknown',
          dealsWon: u.closedDeals || 0,
          revenueGenerated: u.revenueGenerated || 0,
          tasksCompleted: u.completedTasks || 0,
          meetingsHeld: 0
        })),
        activityAnalytics: {
          emailsSent: activities.emailsSent || 0,
          callsMade: activities.callsMade || 0,
          meetingsScheduled: activities.meetingsScheduled || 0,
          documentsSent: activities.documentsSent || 0
        },
        revenueTrend: (revenueTrendRes.data || []).map((c: any) => ({ name: c.label || '', value: c.value || 0 })),
        dealsByStage: (pipelineRes.data || []).map((c: any) => ({ name: c.label || '', value: c.value || 0 })),
        leadStatus: (leadStatusRes.data || []).map((c: any) => ({ name: c.label || '', value: c.value || 0 }))
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },
};
