import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Ticket as TicketIcon,
  Users,
  AlertTriangle,
  Clock,
  CheckCircle2,
  UserPlus,
  Search,
  Inbox,
  ArrowUpRight,
  Shield,
  Wrench,
  UserCheck,
  X,
  Activity,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { StatusBadge, PriorityBadge, OverdueBadge } from '../components/StatusBadge';
import { apiRequest } from '../api/client';
import { formatRelativeTime, isTicketOverdue } from '../utils/formatters';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ticket Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);
  const [search, setSearch] = useState('');

  // Create User Modal
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'agent',
    specialization: 'Network Engineer',
    department: 'IT Support',
  });
  const [userFormError, setUserFormError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (priorityFilter !== 'All') params.append('priority', priorityFilter);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      if (onlyOverdue) params.append('overdue', 'true');
      if (onlyUnassigned) params.append('unassigned', 'true');
      if (search.trim()) params.append('search', search.trim());

      const [statsRes, ticketsRes, agentsRes, usersRes, catRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest(`/tickets?${params.toString()}`),
        apiRequest('/admin/agents'),
        apiRequest('/admin/users'),
        apiRequest('/categories'),
      ]);

      setStats(statsRes);
      setTickets(ticketsRes.tickets || []);
      setAgents(agentsRes.agents || []);
      setUsers(usersRes.users || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter, onlyOverdue, onlyUnassigned, search]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleQuickAssign = async (ticketId, agentId) => {
    if (!agentId) return;
    try {
      await apiRequest(`/tickets/${ticketId}/assign`, {
        method: 'PATCH',
        body: { agentId },
      });
      await fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleQuickPriority = async (ticketId, priority) => {
    try {
      await apiRequest(`/tickets/${ticketId}/priority`, {
        method: 'PATCH',
        body: { priority },
      });
      await fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleUserStatus = async (userId, currentActive) => {
    try {
      await apiRequest(`/admin/users/${userId}`, {
        method: 'PATCH',
        body: { isActive: !currentActive },
      });
      await fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserFormError('');
    try {
      await apiRequest('/admin/users', {
        method: 'POST',
        body: newUser,
      });
      setCreateUserOpen(false);
      setNewUser({
        name: '',
        email: '',
        password: '',
        role: 'agent',
        specialization: 'Network Engineer',
        department: 'IT Support',
      });
      await fetchAll();
    } catch (err) {
      setUserFormError(err.message || 'Failed to create user');
    }
  };

  const summary = stats?.summary || {};

  return (
    <DashboardLayout
      title="IT Admin Command Center"
      subtitle="Monitor campus ticket volume, assign specialists, track SLA compliance & manage accounts."
      actions={
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'tickets', label: 'All Tickets', icon: TicketIcon },
            { id: 'users', label: 'Users & Agents', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      }
    >
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Total Tickets</div>
              <div className="font-display text-2xl font-extrabold text-slate-900 mt-1.5">
                {summary.totalTickets ?? 0}
              </div>
              <div className="text-xs text-slate-400 mt-1">All time campus log</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Unresolved</div>
              <div className="font-display text-2xl font-extrabold text-amber-600 mt-1.5">
                {summary.unresolvedCount ?? 0}
              </div>
              <div className="text-xs text-slate-400 mt-1">Open + Active queue</div>
            </div>

            <button
              onClick={() => {
                setOnlyOverdue(true);
                setOnlyUnassigned(false);
                setActiveTab('tickets');
              }}
              className="bg-red-50/70 hover:bg-red-50 rounded-2xl border border-red-200 p-4 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-red-700 uppercase">
                Overdue SLA
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
              <div className="font-display text-2xl font-extrabold text-red-700 mt-1.5">
                {summary.overdueCount ?? 0}
              </div>
              <div className="text-xs text-red-600 mt-1">Click to inspect →</div>
            </button>

            <button
              onClick={() => {
                setOnlyUnassigned(true);
                setOnlyOverdue(false);
                setActiveTab('tickets');
              }}
              className="bg-sky-50/70 hover:bg-sky-50 rounded-2xl border border-sky-200 p-4 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-sky-700 uppercase">
                Unassigned
                <Inbox className="w-3.5 h-3.5" />
              </div>
              <div className="font-display text-2xl font-extrabold text-sky-700 mt-1.5">
                {summary.unassignedCount ?? 0}
              </div>
              <div className="text-xs text-sky-600 mt-1">Needs routing →</div>
            </button>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                Avg Fix Time
                <Clock className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <div className="font-display text-2xl font-extrabold text-slate-900 mt-1.5">
                {summary.avgResolutionHours ?? 0}h
              </div>
              <div className="text-xs text-slate-400 mt-1">Mean time to resolve</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                Resolution Rate
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="font-display text-2xl font-extrabold text-emerald-700 mt-1.5">
                {summary.resolutionRate ?? 0}%
              </div>
              <div className="text-xs text-slate-400 mt-1">Resolved & closed</div>
            </div>
          </div>

          {/* Middle Analytics Row */}
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Category Breakdown */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="font-display font-bold text-slate-900 mb-4">
                Tickets by IT Category
              </h3>
              <div className="space-y-3.5">
                {(stats?.categoryBreakdown || []).map((cat) => {
                  const pct = summary.totalTickets
                    ? Math.round((cat.count / summary.totalTickets) * 100)
                    : 0;
                  return (
                    <div key={cat._id}>
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>{cat._id}</span>
                        <span>
                          {cat.count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Agent Workload */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-slate-900">
                  Support Agent Workload
                </h3>
                <button
                  onClick={() => setActiveTab('users')}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Manage Team →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
                      <th className="pb-2.5">Support Agent</th>
                      <th className="pb-2.5">Specialization</th>
                      <th className="pb-2.5 text-center">Active Queue</th>
                      <th className="pb-2.5 text-center">Resolved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(stats?.agentWorkload || []).map((ag) => (
                      <tr key={ag._id}>
                        <td className="py-3 font-semibold text-slate-900">{ag.name}</td>
                        <td className="py-3 text-xs text-slate-600">{ag.specialization}</td>
                        <td className="py-3 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            {ag.activeAssigned}
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {ag.resolvedByAgent}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Live Organization Activity Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <h3 className="font-display font-bold text-slate-900">
                  Recent Campus Ticket Activity
                </h3>
              </div>
              <button
                onClick={() => setActiveTab('tickets')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                View All Tickets →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {(stats?.recentActivities || []).map((act) => (
                <div
                  key={act._id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      #{act.ticketId?.ticketNumber || '—'}
                    </span>
                    <span className="text-slate-700">{act.description}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{formatRelativeTime(act.createdAt)}</span>
                    {act.ticketId?._id && (
                      <Link
                        to={`/tickets/${act.ticketId._id}`}
                        className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-0.5"
                      >
                        Open <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ALL TICKETS TAB */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  'All',
                  'Active',
                  'Open',
                  'Assigned',
                  'In Progress',
                  'Awaiting Info',
                  'Resolved',
                  'Closed',
                ].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      statusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search #, title, location..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
              >
                <option value="All">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyOverdue}
                  onChange={(e) => setOnlyOverdue(e.target.checked)}
                  className="rounded text-red-600"
                />
                Overdue SLA Only
              </label>

              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyUnassigned}
                  onChange={(e) => setOnlyUnassigned(e.target.checked)}
                  className="rounded text-blue-600"
                />
                Unassigned Only
              </label>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading tickets...</div>
            ) : tickets.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No tickets match the current filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Ticket</th>
                      <th className="px-4 py-3">Reporter</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Assign / Reassign Agent</th>
                      <th className="px-4 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tickets.map((t) => (
                      <tr key={t._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 max-w-xs">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              #{t.ticketNumber}
                            </span>
                            <span className="text-xs text-slate-500">{t.category}</span>
                            {isTicketOverdue(t) && <OverdueBadge />}
                          </div>
                          <Link
                            to={`/tickets/${t._id}`}
                            className="font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                          >
                            {t.title}
                          </Link>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {formatRelativeTime(t.createdAt)}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div className="font-semibold text-slate-800">{t.reporter?.name}</div>
                          <div className="text-slate-400">{t.reporter?.department}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={t.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={t.priority}
                            onChange={(e) => handleQuickPriority(t._id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white cursor-pointer"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={t.assignedAgent?._id || ''}
                            onChange={(e) => handleQuickAssign(t._id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white max-w-[200px] cursor-pointer"
                          >
                            <option value="">-- Unassigned --</option>
                            {agents.map((ag) => (
                              <option key={ag._id} value={ag._id}>
                                {ag.name} ({ag.specialization})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Link
                            to={`/tickets/${t._id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                          >
                            Open
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* USERS & AGENTS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Campus Users & IT Support Agents
              </h2>
              <p className="text-xs text-slate-500">
                Add support specialists, manage roles, or deactivate accounts.
              </p>
            </div>
            <button
              onClick={() => setCreateUserOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Add Support Agent / User
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Department / Specialization</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const RoleIcon =
                      u.role === 'admin' ? Shield : u.role === 'agent' ? Wrench : UserCheck;
                    return (
                      <tr key={u._id}>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                              style={{ backgroundColor: u.avatarColor || '#2563eb' }}
                            >
                              {u.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">{u.name}</div>
                              <div className="text-xs text-slate-400">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 capitalize">
                            <RoleIcon className="w-3 h-3" />
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          <div>{u.department || '—'}</div>
                          {u.specialization && (
                            <div className="text-teal-700 font-semibold">{u.specialization}</div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              u.isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => handleToggleUserStatus(u._id, u.isActive)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {createUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Create User / Support Agent
              </h3>
              <button
                onClick={() => setCreateUserOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {userFormError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {userFormError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newUser.name}
                    onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Karan Mehta"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role *</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                  >
                    <option value="agent">Support Agent</option>
                    <option value="admin">IT Admin</option>
                    <option value="user">Student / User</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                  placeholder="karan.it@university.edu"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={newUser.specialization}
                    onChange={(e) => setNewUser((p) => ({ ...p, specialization: e.target.value }))}
                    placeholder="Network Engineer"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newUser.department}
                    onChange={(e) => setNewUser((p) => ({ ...p, department: e.target.value }))}
                    placeholder="IT Support"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Temporary Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUser.password}
                  onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateUserOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
