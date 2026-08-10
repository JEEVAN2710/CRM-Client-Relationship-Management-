import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, File } from 'lucide-react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DashboardData } from '../types';

interface ExportButtonProps {
  data: DashboardData;
}

export const ExportButton: React.FC<ExportButtonProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);

  const flattenData = () => {
    // A simplified flattened structure for export
    return [
      { Category: 'Sales', Metric: 'Total Revenue', Value: data.salesOverview.totalRevenue },
      { Category: 'Sales', Metric: 'Pipeline Value', Value: data.salesOverview.pipelineValue },
      { Category: 'Sales', Metric: 'Win Rate (%)', Value: data.salesOverview.winRate },
      { Category: 'Sales', Metric: 'Expected Revenue', Value: data.salesOverview.expectedRevenue },
      { Category: 'Leads', Metric: 'Total Leads', Value: data.leadAnalytics.totalLeads },
      { Category: 'Leads', Metric: 'Conversion Rate (%)', Value: data.leadAnalytics.conversionRate },
      { Category: 'Customers', Metric: 'Total Customers', Value: data.customerAnalytics.totalCustomers },
      { Category: 'Customers', Metric: 'Churn Rate (%)', Value: data.customerAnalytics.churnRate },
      { Category: 'Tasks', Metric: 'Completion Rate (%)', Value: data.taskAnalytics.completionRate },
    ];
  };

  const handleExportCSV = () => {
    const flatData = flattenData();
    const csv = Papa.unparse(flatData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'reports_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsOpen(false);
  };

  const handleExportExcel = () => {
    const flatData = flattenData();
    const worksheet = XLSX.utils.json_to_sheet(flatData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports');
    XLSX.writeFile(workbook, 'reports_export.xlsx');
    setIsOpen(false);
  };

  const handleExportPDF = () => {
    const flatData = flattenData();
    const doc = new jsPDF();
    
    doc.text('CRM Reports Dashboard Export', 14, 15);
    
    autoTable(doc, {
      startY: 20,
      head: [['Category', 'Metric', 'Value']],
      body: flatData.map(row => [row.Category, row.Metric, row.Value.toString()]),
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [15, 23, 42] }
    });
    
    doc.save('reports_export.pdf');
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left">
      <div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex justify-center w-full rounded-md border border-crm-border shadow-sm px-4 py-2 bg-crm-surface text-sm font-medium text-crm-text hover:bg-crm-border focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 transition-colors"
        >
          <Download className="mr-2 -ml-1 h-5 w-5" aria-hidden="true" />
          Export
        </button>
      </div>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-crm-surface ring-1 ring-black ring-opacity-5 divide-y divide-slate-700 z-10 border border-crm-border">
          <div className="py-1" role="menu" aria-orientation="vertical">
            <button
              onClick={handleExportPDF}
              className="group flex items-center w-full px-4 py-2 text-sm text-crm-text hover:bg-crm-border hover:text-crm-text"
              role="menuitem"
            >
              <FileText className="mr-3 h-5 w-5 text-crm-muted group-hover:text-crm-text" aria-hidden="true" />
              Export as PDF
            </button>
            <button
              onClick={handleExportExcel}
              className="group flex items-center w-full px-4 py-2 text-sm text-crm-text hover:bg-crm-border hover:text-crm-text"
              role="menuitem"
            >
              <FileSpreadsheet className="mr-3 h-5 w-5 text-crm-muted group-hover:text-crm-text" aria-hidden="true" />
              Export as Excel
            </button>
            <button
              onClick={handleExportCSV}
              className="group flex items-center w-full px-4 py-2 text-sm text-crm-text hover:bg-crm-border hover:text-crm-text"
              role="menuitem"
            >
              <File className="mr-3 h-5 w-5 text-crm-muted group-hover:text-crm-text" aria-hidden="true" />
              Export as CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
