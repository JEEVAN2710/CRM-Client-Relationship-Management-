import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, PieChart } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const reports = [
    { id: 'r1', title: 'Sales Performance', description: 'Monthly revenue, deal velocity, and team performance metrics', icon: TrendingUp },
    { id: 'r2', title: 'Lead Conversion', description: 'Analyze lead sources, conversion rates, and drop-offs', icon: PieChart },
    { id: 'r3', title: 'Campaign ROI', description: 'Marketing spend effectiveness and customer acquisition cost', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Reports</h1>
        <p className="text-crm-muted text-sm">Generate and view detailed CRM reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report, i) => {
          const Icon = report.icon;
          return (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.1 }}
              className="crm-card p-6 flex flex-col"
            >
              <div className="w-12 h-12 rounded-lg bg-crm-primary/10 text-crm-primary flex items-center justify-center mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{report.title}</h3>
              <p className="text-sm text-crm-muted mb-6 flex-1">{report.description}</p>
              <div className="h-24 bg-crm-surface rounded-lg mb-6 border border-crm-border flex items-end p-2 gap-1 opacity-50">
                <div className="flex-1 bg-crm-primary/40 rounded-t h-[40%]"></div>
                <div className="flex-1 bg-crm-primary/60 rounded-t h-[60%]"></div>
                <div className="flex-1 bg-crm-primary/80 rounded-t h-[30%]"></div>
                <div className="flex-1 bg-crm-primary rounded-t h-[90%]"></div>
                <div className="flex-1 bg-crm-primary/70 rounded-t h-[70%]"></div>
              </div>
              <button className="w-full py-2 bg-crm-surface border border-crm-border rounded-lg text-sm font-medium text-white hover:bg-crm-primary hover:border-crm-primary transition-colors">
                View Report
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
