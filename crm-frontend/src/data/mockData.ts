import { CRMTask, CRMLead, CRMContact, CRMDeal, CRMMeeting, CRMCall, CRMCampaign } from '../types/crm.types';

export const mockTasks: CRMTask[] = [
  // { id: 't1', title: 'Prepare Q3 Sales Proposal', description: 'Draft comprehensive proposal for TechCorp enterprise deal', status: 'in-progress', priority: 'urgent', assignee: 'Alex Morgan', dueDate: '2026-07-26', tags: ['Sales', 'Enterprise'], progress: 65, createdAt: '2026-07-20' },
  // { id: 't2', title: 'Follow up on Mumbai lead', description: 'Call Priya Sharma regarding the SaaS subscription renewal', status: 'todo', priority: 'high', assignee: 'Jeevan Patil', dueDate: '2026-07-25', tags: ['Follow-up', 'Renewal'], progress: 0, createdAt: '2026-07-21' },
  // { id: 't3', title: 'Update CRM pipeline stages', description: 'Restructure deal pipeline to align with new sales process', status: 'review', priority: 'medium', assignee: 'Sarah Chen', dueDate: '2026-07-28', tags: ['Operations'], progress: 90, createdAt: '2026-07-19' },
  // { id: 't4', title: 'Onboarding documentation for Nexus Corp', description: 'Prepare all onboarding materials and welcome kit', status: 'done', priority: 'high', assignee: 'Marcus Webb', dueDate: '2026-07-24', tags: ['Onboarding', 'Documentation'], progress: 100, createdAt: '2026-07-18' },
  // { id: 't5', title: 'Quarterly revenue forecast review', description: 'Analyze Q3 numbers and update executive dashboard', status: 'todo', priority: 'low', assignee: 'Alex Morgan', dueDate: '2026-07-31', tags: ['Finance', 'Analytics'], progress: 0, createdAt: '2026-07-22' },
];

export const mockLeads: CRMLead[] = [
  // { id: 'l1', name: 'Priya Sharma', company: 'TechVision India', email: 'priya@techvision.in', phone: '+91 98765 43210', status: 'qualified', source: 'LinkedIn', value: 125000, assignee: 'Jeevan Patil', createdAt: '2026-07-18' },
  // { id: 'l2', name: 'David Park', company: 'Nexus Solutions', email: 'david@nexussol.com', phone: '+1 415 234 5678', status: 'contacted', source: 'Website', value: 85000, assignee: 'Alex Morgan', createdAt: '2026-07-19' },
  // { id: 'l3', name: 'Aisha Rahman', company: 'Gulf Enterprises', email: 'aisha@gulf-ent.ae', phone: '+971 50 123 4567', status: 'new', source: 'Referral', value: 210000, assignee: 'Sarah Chen', createdAt: '2026-07-20' },
  // { id: 'l4', name: 'Carlos Mendez', company: 'LatAm Digital', email: 'carlos@latamdigital.mx', phone: '+52 55 1234 5678', status: 'new', source: 'Cold Email', value: 45000, assignee: 'Marcus Webb', createdAt: '2026-07-21' },
  // { id: 'l5', name: 'Emma Johansson', company: 'Nordic Analytics', email: 'emma@nordic-analytics.se', phone: '+46 70 123 4567', status: 'lost', source: 'Conference', value: 67000, assignee: 'Alex Morgan', createdAt: '2026-07-15' },
];

export const mockContacts: CRMContact[] = [
  // { id: 'c1', name: 'Rajan Mehta', email: 'rajan@megacorp.in', phone: '+91 98887 76655', company: 'MegaCorp Industries', role: 'VP of Technology', avatar: 'RM', lastContact: '2026-07-23', tags: ['VIP', 'Enterprise'] },
  // { id: 'c2', name: 'Jennifer Liu', email: 'jennifer@cloudbase.io', phone: '+1 628 555 0192', company: 'CloudBase Systems', role: 'CEO', avatar: 'JL', lastContact: '2026-07-22', tags: ['Decision Maker'] },
  // { id: 'c3', name: 'Ibrahim Al-Rashid', email: 'ibrahim@arabtech.sa', phone: '+966 50 444 3333', company: 'ArabTech Solutions', role: 'Director', avatar: 'IA', lastContact: '2026-07-20', tags: ['Partner'] },
  // { id: 'c4', name: 'Yuki Tanaka', email: 'yuki@fujisoftware.jp', phone: '+81 80 1234 5678', company: 'Fuji Software Corp', role: 'Product Manager', avatar: 'YT', lastContact: '2026-07-19', tags: ['Technical'] },
  // { id: 'c5', name: 'Fatima Okonkwo', email: 'fatima@panafricatech.ng', phone: '+234 801 234 5678', company: 'PanAfrica Technologies', role: 'CTO', avatar: 'FO', lastContact: '2026-07-18', tags: ['VIP', 'Partner'] },
];

export const mockDeals: CRMDeal[] = [
  // { id: 'd1', title: 'TechVision Enterprise License', company: 'TechVision India', value: 125000, stage: 'negotiation', probability: 75, assignee: 'Jeevan Patil', closeDate: '2026-08-15', createdAt: '2026-07-10' },
  // { id: 'd2', title: 'Nexus Platform Subscription', company: 'Nexus Solutions', value: 85000, stage: 'proposal', probability: 55, assignee: 'Alex Morgan', closeDate: '2026-08-30', createdAt: '2026-07-12' },
  // { id: 'd3', title: 'Gulf Enterprises Annual Contract', company: 'Gulf Enterprises', value: 210000, stage: 'prospecting', probability: 30, assignee: 'Sarah Chen', closeDate: '2026-09-30', createdAt: '2026-07-15' },
  // { id: 'd4', title: 'MegaCorp Integration Services', company: 'MegaCorp Industries', value: 45000, stage: 'closed-won', probability: 100, assignee: 'Jeevan Patil', closeDate: '2026-07-20', createdAt: '2026-07-01' },
  // { id: 'd5', title: 'Nordic Analytics SaaS Deal', company: 'Nordic Analytics', value: 67000, stage: 'closed-lost', probability: 0, assignee: 'Alex Morgan', closeDate: '2026-07-22', createdAt: '2026-07-05' },
];

export const mockMeetings: CRMMeeting[] = [
  // { id: 'm1', title: 'TechVision Contract Review', participants: ['Jeevan Patil', 'Priya Sharma', 'Legal Team'], date: '2026-07-25', time: '10:00', duration: 60, location: 'Google Meet', status: 'upcoming' },
  // { id: 'm2', title: 'Q3 Sales Strategy Sync', participants: ['Alex Morgan', 'Sarah Chen', 'Marcus Webb'], date: '2026-07-25', time: '14:00', duration: 45, location: 'Conference Room A', status: 'upcoming' },
  // { id: 'm3', title: 'Nexus Demo Presentation', participants: ['Alex Morgan', 'David Park'], date: '2026-07-24', time: '11:00', duration: 90, location: 'Zoom', status: 'completed' },
  // { id: 'm4', title: 'Gulf Enterprises Discovery Call', participants: ['Sarah Chen', 'Aisha Rahman'], date: '2026-07-26', time: '15:00', duration: 30, location: 'Teams', status: 'upcoming' },
  // { id: 'm5', title: 'Product Roadmap Review', participants: ['All Hands'], date: '2026-07-28', time: '09:00', duration: 120, location: 'Main Hall', status: 'upcoming' },
];

export const mockCalls: CRMCall[] = [
  // { id: 'ca1', contact: 'Priya Sharma', company: 'TechVision India', duration: 1840, direction: 'outbound', outcome: 'answered', date: '2026-07-23 09:15', notes: 'Discussed contract terms. Positive about Q3 close.' },
  // { id: 'ca2', contact: 'David Park', company: 'Nexus Solutions', duration: 0, direction: 'outbound', outcome: 'no-answer', date: '2026-07-23 11:30', notes: 'No answer. Left voicemail. Follow up tomorrow.' },
  // { id: 'ca3', contact: 'Rajan Mehta', company: 'MegaCorp Industries', duration: 720, direction: 'inbound', outcome: 'answered', date: '2026-07-22 14:20', notes: 'Onboarding questions answered. Happy customer.' },
  // { id: 'ca4', contact: 'Jennifer Liu', company: 'CloudBase Systems', duration: 2400, direction: 'outbound', outcome: 'answered', date: '2026-07-22 16:00', notes: 'Long demo call. Very interested in enterprise plan.' },
  // { id: 'ca5', contact: 'Carlos Mendez', company: 'LatAm Digital', duration: 420, direction: 'inbound', outcome: 'voicemail', date: '2026-07-21 10:00', notes: 'Left voicemail about pricing query.' },
];

export const mockCampaigns: CRMCampaign[] = [
  // { id: 'cp1', name: 'Enterprise Q3 Outreach', type: 'email', status: 'active', budget: 15000, spent: 8400, leads: 42, conversions: 7, startDate: '2026-07-01', endDate: '2026-09-30' },
  // { id: 'cp2', name: 'LinkedIn Awareness Push', type: 'social', status: 'active', budget: 8000, spent: 3200, leads: 28, conversions: 4, startDate: '2026-07-15', endDate: '2026-08-15' },
  // { id: 'cp3', name: 'Google Ads SaaS Keywords', type: 'paid', status: 'paused', budget: 25000, spent: 12000, leads: 65, conversions: 11, startDate: '2026-06-01', endDate: '2026-07-31' },
  // { id: 'cp4', name: 'Thought Leadership Blog Series', type: 'content', status: 'active', budget: 5000, spent: 2100, leads: 18, conversions: 2, startDate: '2026-07-10', endDate: '2026-10-10' },
  // { id: 'cp5', name: 'APAC Email Nurture Sequence', type: 'email', status: 'completed', budget: 6000, spent: 5980, leads: 33, conversions: 9, startDate: '2026-05-01', endDate: '2026-06-30' },
];

export const revenueChartData = [
  // { month: 'Feb', revenue: 180000, target: 200000 },
  // { month: 'Mar', revenue: 220000, target: 210000 },
  // { month: 'Apr', revenue: 195000, target: 215000 },
  // { month: 'May', revenue: 265000, target: 230000 },
  // { month: 'Jun', revenue: 248000, target: 240000 },
  // { month: 'Jul', revenue: 312000, target: 260000 },
];

export const pipelineData = [
  // { stage: 'Prospecting', value: 420000, deals: 8 },
  // { stage: 'Proposal', value: 285000, deals: 5 },
  // { stage: 'Negotiation', value: 210000, deals: 3 },
  // { stage: 'Won', value: 165000, deals: 4 },
];
