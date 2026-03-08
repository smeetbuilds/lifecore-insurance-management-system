import { toast } from 'sonner';

// HTML escape helper to prevent XSS in document.write exports
const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// CSV Export
export function exportToCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: { key: string; label: string }[],
  filename: string
) {
  if (!data.length) {
    toast.error('No data to export');
    return;
  }

  const header = columns.map(c => `"${c.label}"`).join(',');
  const rows = data.map(row =>
    columns.map(c => {
      const val = row[c.key];
      if (val == null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    }).join(',')
  );

  const csv = [header, ...rows].join('\n');
  downloadFile(csv, `${filename}.csv`, 'text/csv;charset=utf-8;');
  toast.success(`Exported ${data.length} records to CSV`);
}

// PDF Export (generates a styled HTML table and prints to PDF)
export function exportToPDF<T extends Record<string, unknown>>(
  data: T[],
  columns: { key: string; label: string }[],
  title: string,
  filename: string
) {
  if (!data.length) {
    toast.error('No data to export');
    return;
  }

  const headerRow = columns.map(c => `<th style="border:1px solid #ddd;padding:8px 12px;background:#1a1a2e;color:#fff;font-size:12px;text-align:left;">${esc(c.label)}</th>`).join('');
  const bodyRows = data.map((row, i) =>
    `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8f9fa'};">${columns.map(c => {
      let val = row[c.key];
      if (typeof val === 'number') val = val.toLocaleString();
      return `<td style="border:1px solid #ddd;padding:6px 12px;font-size:11px;">${esc(String(val ?? ''))}</td>`;
    }).join('')}</tr>`
  ).join('');

  const html = `<!DOCTYPE html><html><head><title>${esc(title)}</title><style>
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 32px; color: #1a1a2e; }
    .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; border-bottom:3px solid #1a1a2e; padding-bottom:16px; }
    .title { font-size:22px; font-weight:700; }
    .meta { font-size:11px; color:#666; text-align:right; }
    table { width:100%; border-collapse:collapse; margin-top:8px; }
    .footer { margin-top:24px; font-size:10px; color:#999; text-align:center; border-top:1px solid #ddd; padding-top:12px; }
  </style></head><body>
    <div class="header">
      <div class="title">${esc(title)}</div>
      <div class="meta">Generated: ${new Date().toLocaleDateString()}<br/>Records: ${data.length}</div>
    </div>
    <table><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table>
    <div class="footer">Insurance Management System — Confidential Report</div>
  </body></html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); }, 500);
    toast.success(`PDF report generated with ${data.length} records`);
  } else {
    toast.error('Please allow popups to generate PDF reports');
  }
}

// Excel/XLSX Export (generates a proper .xlsx-compatible TSV with BOM)
export function exportToExcel<T extends Record<string, unknown>>(
  data: T[],
  columns: { key: string; label: string }[],
  filename: string
) {
  if (!data.length) {
    toast.error('No data to export');
    return;
  }

  const header = columns.map(c => c.label).join('\t');
  const rows = data.map(row =>
    columns.map(c => {
      const val = row[c.key];
      if (val == null) return '';
      return String(val).replace(/\t/g, ' ');
    }).join('\t')
  );

  const tsv = '\ufeff' + [header, ...rows].join('\n');
  downloadFile(tsv, `${filename}.xls`, 'application/vnd.ms-excel;charset=utf-8;');
  toast.success(`Exported ${data.length} records to Excel`);
}

// Export chart/analytics data as a summary report PDF
export function exportChartToPDF(
  title: string,
  metrics: { label: string; value: string }[],
  filename: string,
  details?: string
) {
  const metricsHtml = metrics.map(m => 
    `<div style="flex:1;min-width:120px;padding:12px;background:#f8f9fa;border-radius:8px;text-align:center;">
      <div style="font-size:10px;color:#666;margin-bottom:4px;">${esc(m.label)}</div>
      <div style="font-size:18px;font-weight:700;color:#1a1a2e;">${esc(m.value)}</div>
    </div>`
  ).join('');

  const html = `<!DOCTYPE html><html><head><title>${esc(title)}</title><style>
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 32px; color: #1a1a2e; }
    .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; border-bottom:3px solid #1a1a2e; padding-bottom:16px; }
    .title { font-size:22px; font-weight:700; }
    .meta { font-size:11px; color:#666; text-align:right; }
    .metrics { display:flex; gap:12px; flex-wrap:wrap; margin:16px 0; }
    .details { margin-top:20px; padding:16px; background:#f8f9fa; border-radius:8px; font-size:13px; line-height:1.6; }
    .footer { margin-top:32px; font-size:10px; color:#999; text-align:center; border-top:1px solid #ddd; padding-top:12px; }
  </style></head><body>
    <div class="header">
      <div class="title">${esc(title)}</div>
      <div class="meta">Generated: ${new Date().toLocaleDateString()}<br/>Report Type: Analytics Summary</div>
    </div>
    <div class="metrics">${metricsHtml}</div>
    ${details ? `<div class="details">${esc(details)}</div>` : ''}
    <div class="footer">Insurance Management System — Confidential Report</div>
  </body></html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.print(); }, 500);
    toast.success('PDF report generated');
  } else {
    toast.error('Please allow popups to generate PDF reports');
  }
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Predefined column configs
export const policyColumns = [
  { key: 'policyNumber', label: 'Policy Number' },
  { key: 'customerName', label: 'Customer' },
  { key: 'productType', label: 'Product' },
  { key: 'status', label: 'Status' },
  { key: 'premiumAmount', label: 'Premium' },
  { key: 'coverageAmount', label: 'Coverage' },
  { key: 'issueDate', label: 'Issue Date' },
  { key: 'agent', label: 'Agent' },
];

export const claimColumns = [
  { key: 'claimNumber', label: 'Claim Number' },
  { key: 'policyNumber', label: 'Policy Number' },
  { key: 'claimantName', label: 'Claimant' },
  { key: 'claimType', label: 'Type' },
  { key: 'status', label: 'Status' },
  { key: 'claimAmount', label: 'Amount' },
  { key: 'dateSubmitted', label: 'Submitted' },
  { key: 'assignedTo', label: 'Assigned To' },
  { key: 'priority', label: 'Priority' },
];

export const ledgerColumns = [
  { key: 'date', label: 'Date' },
  { key: 'reference', label: 'Reference' },
  { key: 'description', label: 'Description' },
  { key: 'account', label: 'Account' },
  { key: 'debit', label: 'Debit' },
  { key: 'credit', label: 'Credit' },
  { key: 'balance', label: 'Balance' },
  { key: 'type', label: 'Type' },
];

export const customerExportColumns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'segment', label: 'Segment' },
  { key: 'status', label: 'Status' },
  { key: 'totalPolicies', label: 'Total Policies' },
  { key: 'totalPremium', label: 'Total Premium' },
  { key: 'lifetimeValue', label: 'Lifetime Value' },
  { key: 'location', label: 'Location' },
];

export const crmAnalyticsColumns = {
  customerGrowth: [
    { key: 'month', label: 'Month' },
    { key: 'customers', label: 'Customers' },
    { key: 'premium', label: 'Premium ($)' },
    { key: 'retention', label: 'Retention (%)' },
  ],
  agentPerformance: [
    { key: 'name', label: 'Agent' },
    { key: 'policies', label: 'Policies Sold' },
    { key: 'target', label: 'Target' },
    { key: 'commission', label: 'Commission ($)' },
  ],
};

export const settlementColumns = [
  { key: 'claimNumber', label: 'Claim Number' },
  { key: 'claimantName', label: 'Claimant' },
  { key: 'approvedAmount', label: 'Approved Amount' },
  { key: 'settlementAmount', label: 'Settlement Amount' },
  { key: 'status', label: 'Status' },
  { key: 'paymentMethod', label: 'Payment Method' },
  { key: 'approvedDate', label: 'Approved Date' },
  { key: 'paymentDate', label: 'Payment Date' },
];

export const fraudColumns = [
  { key: 'claimNumber', label: 'Claim Number' },
  { key: 'claimantName', label: 'Claimant' },
  { key: 'riskScore', label: 'Risk Score' },
  { key: 'fraudType', label: 'Fraud Type' },
  { key: 'status', label: 'Status' },
  { key: 'detectedDate', label: 'Detected Date' },
  { key: 'claimAmount', label: 'Claim Amount' },
];

export const underwritingColumns = [
  { key: 'applicationNumber', label: 'Application #' },
  { key: 'applicantName', label: 'Applicant' },
  { key: 'productType', label: 'Product' },
  { key: 'sumAssured', label: 'Sum Assured' },
  { key: 'status', label: 'Status' },
  { key: 'riskScore', label: 'Risk Score' },
  { key: 'submittedDate', label: 'Submitted' },
  { key: 'underwriter', label: 'Underwriter' },
];

export const accountingColumns = [
  { key: 'account', label: 'Account' },
  { key: 'category', label: 'Category' },
  { key: 'currentBalance', label: 'Current Balance' },
  { key: 'previousBalance', label: 'Previous Balance' },
  { key: 'change', label: 'Change (%)' },
];

export const agentColumns = [
  { key: 'name', label: 'Agent Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'region', label: 'Region' },
  { key: 'tier', label: 'Tier' },
  { key: 'totalPolicies', label: 'Policies' },
  { key: 'totalPremium', label: 'Total Premium' },
  { key: 'commissionEarned', label: 'Commission' },
  { key: 'status', label: 'Status' },
];

export const premiumCollectionColumns = [
  { key: 'month', label: 'Month' },
  { key: 'collected', label: 'Collected' },
  { key: 'due', label: 'Due' },
  { key: 'rate', label: 'Collection Rate (%)' },
];

export const cashFlowColumns = [
  { key: 'month', label: 'Month' },
  { key: 'inflow', label: 'Inflow' },
  { key: 'outflow', label: 'Outflow' },
  { key: 'net', label: 'Net Cash Flow' },
];

export const reconciliationColumns = [
  { key: 'account', label: 'Account' },
  { key: 'bankBalance', label: 'Bank Balance' },
  { key: 'bookBalance', label: 'Book Balance' },
  { key: 'difference', label: 'Difference' },
  { key: 'status', label: 'Status' },
  { key: 'lastReconciled', label: 'Last Reconciled' },
];

export const regulatoryReportColumns = [
  { key: 'reportName', label: 'Report Name' },
  { key: 'reportType', label: 'Type' },
  { key: 'regulator', label: 'Regulator' },
  { key: 'frequency', label: 'Frequency' },
  { key: 'dueDate', label: 'Due Date' },
  { key: 'status', label: 'Status' },
  { key: 'completionPct', label: 'Completion (%)' },
  { key: 'priority', label: 'Priority' },
];

export const agentCollectionColumns = [
  { key: 'agent', label: 'Agent' },
  { key: 'collected', label: 'Collected' },
  { key: 'target', label: 'Target' },
  { key: 'pct', label: 'Achievement (%)' },
  { key: 'policies', label: 'Policies' },
];

export const submissionTrendColumns = [
  { key: 'month', label: 'Month' },
  { key: 'onTime', label: 'On Time' },
  { key: 'late', label: 'Late' },
  { key: 'missed', label: 'Missed' },
  { key: 'rate', label: 'On-Time Rate (%)' },
];
