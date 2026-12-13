import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Wrench,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  ArrowRight,
  MapPin,
  User,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { StatusBadge, PriorityBadge, OverdueBadge } from '../components/StatusBadge';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime, isTicketOverdue } from '../utils/formatters';

export default function AgentDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [search, setSearch] = useState('');

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (priorityFilter !== 'All') params.append('priority', priorityFilter);
      if (search.trim()) params.append('search', search.trim());

      const data = await apiRequest(`/tickets?${params.toString()}`);
      setTickets(data.tickets || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const inProgressCount = tickets.filter((t) =>
    ['Assigned', 'In Progress'].includes(t.status)
  ).length;
  const awaitingCount = tickets.filter((t) => t.status === 'Awaiting Info').length;
  const resolvedCount = tickets.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length;
  const overdueCount = tickets.filter((t) => isTicketOverdue(t)).length;

  return (
    <DashboardLayout
      title={`Support Workbench · ${user?.name}`}
      subtitle={`${user?.specialization || 'IT Support Specialist'} — Investigate assigned tickets, post notes & resolve issues.`}
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active Assigned
            <Wrench className="w-4 h-4 text-teal-600" />
          </div>
          <div className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {inProgressCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Assigned or In Progress</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            Awaiting Student Info
            <MessageSquare className="w-4 h-4 text-purple-600" />
          </div>
          <div className="font-display text-3xl font-extrabold text-purple-700 mt-2">
            {awaitingCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Waiting on reporter reply</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            SLA Overdue
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="font-display text-3xl font-extrabold text-red-600 mt-2">
            {overdueCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Needs urgent attention</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            Resolved History
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-3xl font-extrabold text-emerald-700 mt-2">
            {resolvedCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Resolved & closed tickets</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Active', 'Assigned', 'In Progress', 'Awaiting Info', 'Resolved', 'Closed'].map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assigned tickets..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm"
            />
          </div>
        </div>
      </div>

      {/* Ticket Queue */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          Loading assigned tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <Clock className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-display font-bold text-slate-900">No tickets match this filter</h3>
          <p className="text-sm text-slate-500">
            When the IT Administrator assigns tickets to you, they will appear right here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="block bg-white rounded-2xl border border-slate-200 hover:border-teal-400 hover:shadow-md p-5 transition-all group"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                      #{ticket.ticketNumber}
                    </span>
                    <StatusBadge status={ticket.status} />
                    <PriorityBadge priority={ticket.priority} />
                    {isTicketOverdue(ticket) && <OverdueBadge />}
                    <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/70">
                      {ticket.category}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {ticket.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-1">{ticket.description}</p>
                </div>

                <div className="flex sm:flex-col items-start sm:items-end justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    <span>
                      Reporter: {ticket.reporter?.name}{' '}
                      {ticket.reporter?.department ? `(${ticket.reporter.department})` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    {ticket.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {ticket.location}
                      </span>
                    )}
                    <span>{formatRelativeTime(ticket.createdAt)}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
