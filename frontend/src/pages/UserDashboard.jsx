import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Ticket as TicketIcon,
  Clock,
  CheckCircle2,
  MessageSquareWarning,
  ArrowRight,
  UserCheck,
  MapPin,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import NewTicketModal from '../components/NewTicketModal';
import { StatusBadge, PriorityBadge, OverdueBadge } from '../components/StatusBadge';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime, isTicketOverdue } from '../utils/formatters';

export default function UserDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const [ticketsRes, catRes] = await Promise.all([
        apiRequest(`/tickets?${params.toString()}`),
        apiRequest('/categories'),
      ]);
      setTickets(ticketsRes.tickets || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeCount = tickets.filter((t) =>
    ['Open', 'Assigned', 'In Progress', 'Reopened'].includes(t.status)
  ).length;
  const awaitingInfoCount = tickets.filter((t) => t.status === 'Awaiting Info').length;
  const resolvedCount = tickets.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length;

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name}`}
      subtitle="Submit IT complaints, monitor live progress, and confirm resolved issues."
      actions={
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          Raise New Ticket
        </button>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            Total Tickets
            <TicketIcon className="w-4 h-4 text-blue-600" />
          </div>
          <div className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {tickets.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">All issues submitted by you</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            In Progress
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {activeCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Being triaged or investigated</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            Needs Your Reply
            <MessageSquareWarning className="w-4 h-4 text-purple-600" />
          </div>
          <div className="font-display text-3xl font-extrabold text-purple-700 mt-2">
            {awaitingInfoCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Agent requested extra info</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            Resolved / Closed
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-3xl font-extrabold text-emerald-700 mt-2">
            {resolvedCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">Fixed or confirmed closed</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Open', 'In Progress', 'Awaiting Info', 'Resolved', 'Closed'].map((tab) => (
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
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticket # or title..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm"
          />
        </div>
      </div>

      {/* Ticket List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          Loading your support tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <TicketIcon className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-slate-900">No tickets found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Need help with campus Wi-Fi, email, computer labs, or LMS? Submit a ticket and our IT
            team will track it right away.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Your First Ticket
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="block bg-white rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-md p-5 transition-all group"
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
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {ticket.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-1">{ticket.description}</p>
                </div>

                <div className="flex sm:flex-col items-start sm:items-end justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                    <span>
                      {ticket.assignedAgent
                        ? `${ticket.assignedAgent.name} (${
                            ticket.assignedAgent.specialization || 'Agent'
                          })`
                        : 'Awaiting Admin Assignment'}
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
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <NewTicketModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        onCreated={(newTicket) => setTickets((prev) => [newTicket, ...prev])}
      />
    </DashboardLayout>
  );
}
