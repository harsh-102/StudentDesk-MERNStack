import { AlertTriangle } from 'lucide-react';

const STATUS_STYLES = {
  Open: 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-500/10',
  Assigned: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500/10',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10',
  'Awaiting Info': 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-500/10',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10',
  Closed: 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-500/10',
  Reopened: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10',
};

const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
  Medium: 'bg-blue-50 text-blue-700 border-blue-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Critical: 'bg-red-50 text-red-700 border-red-200',
};

const PRIORITY_DOTS = {
  Low: 'bg-slate-400',
  Medium: 'bg-blue-500',
  High: 'bg-orange-500',
  Critical: 'bg-red-600',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Open;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  const dot = PRIORITY_DOTS[priority] || PRIORITY_DOTS.Medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {priority}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
      <AlertTriangle className="w-3 h-3" />
      Overdue
    </span>
  );
}
