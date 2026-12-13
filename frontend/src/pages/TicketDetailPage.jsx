import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Laptop,
  Calendar,
  Clock,
  Paperclip,
  Send,
  Lock,
  CheckCircle2,
  RotateCcw,
  UserCheck,
  AlertCircle,
  FileText,
  History,
  Upload,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { StatusBadge, PriorityBadge, OverdueBadge } from '../components/StatusBadge';
import { apiRequest, resolveAssetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatFileSize, isTicketOverdue } from '../utils/formatters';

export default function TicketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Comment composer
  const [message, setMessage] = useState('');
  const [commentType, setCommentType] = useState('public');
  const [markResolvedWithComment, setMarkResolvedWithComment] = useState(false);
  const [postingComment, setPostingComment] = useState(false);

  // Admin & Agent controls
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [resolutionText, setResolutionText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/tickets/${id}`);
      setTicket(data.ticket);
      setComments(data.comments || []);
      setActivities(data.activities || []);
      setSelectedAgentId(data.ticket.assignedAgent?._id || '');
      setResolutionText(data.ticket.resolutionSummary || '');

      if (user?.role === 'admin') {
        const agRes = await apiRequest('/admin/agents');
        setAgents(agRes.agents || []);
      }
    } catch (err) {
      setError(err.message || 'Could not load ticket');
    } finally {
      setLoading(false);
    }
  }, [id, user?.role]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const handleAssign = async (agentId) => {
    if (!agentId) return;
    setActionLoading(true);
    try {
      await apiRequest(`/tickets/${id}/assign`, {
        method: 'PATCH',
        body: { agentId },
      });
      await loadTicket();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePriorityChange = async (priority) => {
    setActionLoading(true);
    try {
      await apiRequest(`/tickets/${id}/priority`, {
        method: 'PATCH',
        body: { priority },
      });
      await loadTicket();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (status, summary = '') => {
    setActionLoading(true);
    try {
      await apiRequest(`/tickets/${id}/status`, {
        method: 'PATCH',
        body: {
          status,
          resolutionSummary: summary || undefined,
        },
      });
      await loadTicket();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setPostingComment(true);
    try {
      await apiRequest(`/tickets/${id}/comments`, {
        method: 'POST',
        body: {
          message,
          commentType: user?.role === 'user' ? 'public' : commentType,
          markStatus:
            user?.role !== 'user' && markResolvedWithComment ? 'Resolved' : undefined,
        },
      });
      setMessage('');
      setMarkResolvedWithComment(false);
      setCommentType('public');
      await loadTicket();
    } catch (err) {
      alert(err.message);
    } finally {
      setPostingComment(false);
    }
  };

  const handleExtraUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const formData = new FormData();
    files.forEach((f) => formData.append('attachments', f));
    try {
      await apiRequest(`/tickets/${id}/attachments`, {
        method: 'POST',
        body: formData,
      });
      await loadTicket();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Loading Ticket...">
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Fetching ticket details and activity timeline...
        </div>
      </DashboardLayout>
    );
  }

  if (error || !ticket) {
    return (
      <DashboardLayout title="Ticket Unavailable">
        <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
          <p className="text-sm text-red-700 font-semibold">{error || 'Ticket not found'}</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const overdue = isTicketOverdue(ticket);

  return (
    <DashboardLayout
      title={`Ticket #${ticket.ticketNumber}`}
      subtitle={ticket.title}
      actions={
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Queue
        </Link>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Description, Attachments & Comments */}
        <div className="lg:col-span-8 space-y-6">
          {/* Ticket Overview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                #{ticket.ticketNumber}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              {overdue && <OverdueBadge />}
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {ticket.category}
              </span>
            </div>

            <h2 className="font-display text-xl font-extrabold text-slate-900">{ticket.title}</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {ticket.description}
            </p>

            {ticket.resolutionSummary && ['Resolved', 'Closed'].includes(ticket.status) && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="w-4 h-4" />
                  Resolution Summary
                </div>
                <p className="text-sm text-emerald-900">{ticket.resolutionSummary}</p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-5 text-xs text-slate-500">
              {ticket.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ticket.location}</span>
                </div>
              )}
              {ticket.deviceInfo && (
                <div className="flex items-center gap-1.5">
                  <Laptop className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ticket.deviceInfo}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Submitted {formatDateTime(ticket.createdAt)}</span>
              </div>
            </div>

            {/* Attachments */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Attachments ({ticket.attachments?.length || 0})
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Add File
                  <input
                    type="file"
                    multiple
                    accept="image/*,.pdf,.txt,.doc,.docx"
                    onChange={handleExtraUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {ticket.attachments?.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {ticket.attachments.map((att) => (
                    <a
                      key={att._id || att.filename}
                      href={resolveAssetUrl(att.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 bg-slate-50 text-xs"
                    >
                      <Paperclip className="w-4 h-4 text-blue-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-800 truncate">
                          {att.originalName}
                        </div>
                        <div className="text-slate-400">{formatFileSize(att.size)}</div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No files attached yet.</p>
              )}
            </div>
          </div>

          {/* Comments Thread */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h3 className="font-display text-base font-bold text-slate-900">
              Communication & Troubleshooting Notes ({comments.length})
            </h3>

            {comments.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                No comments yet. Start the conversation below.
              </p>
            ) : (
              <div className="space-y-4">
                {comments.map((c) => {
                  const isInternal = c.commentType === 'internal_note';
                  const isInfoReq = c.commentType === 'info_request';
                  const isRes = c.commentType === 'resolution';
                  return (
                    <div
                      key={c._id}
                      className={`rounded-2xl p-4 border ${
                        isInternal
                          ? 'bg-amber-50/70 border-amber-200'
                          : isInfoReq
                          ? 'bg-purple-50/70 border-purple-200'
                          : isRes
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-slate-50 border-slate-200/80'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: c.author?.avatarColor || '#2563eb' }}
                          >
                            {c.author?.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <span className="text-sm font-bold text-slate-900">
                              {c.author?.name}
                            </span>
                            <span className="ml-2 text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              {c.author?.specialization || c.authorRole}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isInternal && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                              <Lock className="w-3 h-3" />
                              Internal IT Note
                            </span>
                          )}
                          {isInfoReq && (
                            <span className="text-[11px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">
                              Requested Info
                            </span>
                          )}
                          {isRes && (
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                              Resolution Note
                            </span>
                          )}
                          <span className="text-xs text-slate-400">
                            {formatDateTime(c.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                        {c.message}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Comment Composer */}
            <form onSubmit={handleCommentSubmit} className="pt-4 border-t border-slate-100 space-y-3">
              {user?.role !== 'user' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'public', label: 'Public Reply' },
                      { id: 'info_request', label: 'Request Additional Info' },
                      { id: 'internal_note', label: 'Internal Note (Staff Only)' },
                      { id: 'resolution', label: 'Resolution Note' },
                    ].map((opt) => (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => setCommentType(opt.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          commentType === opt.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {commentType === 'resolution' && ticket.status !== 'Resolved' && (
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={markResolvedWithComment}
                        onChange={(e) => setMarkResolvedWithComment(e.target.checked)}
                      />
                      Also mark ticket Resolved
                    </label>
                  )}
                </div>
              )}

              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  user?.role === 'user'
                    ? 'Add a comment or provide additional details for the support engineer...'
                    : 'Write a reply, troubleshooting note, or resolution update...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={postingComment}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {postingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Role Controls, People, & Activity Timeline */}
        <div className="lg:col-span-4 space-y-6">
          {/* Role Action Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
              Workflow Actions
            </h3>

            {/* USER (REPORTER) ACTIONS */}
            {user?.role === 'user' && (
              <div className="space-y-2.5">
                {ticket.status === 'Resolved' && (
                  <>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStatusChange('Closed')}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm Fix & Close Ticket
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStatusChange('Reopened')}
                      className="w-full py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Issue Persists — Reopen Ticket
                    </button>
                  </>
                )}

                {ticket.status === 'Closed' && (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusChange('Reopened')}
                    className="w-full py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reopen Ticket
                  </button>
                )}

                {!['Resolved', 'Closed'].includes(ticket.status) && (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Once your assigned support engineer marks this ticket as{' '}
                    <strong>Resolved</strong>, you can confirm and close it or reopen it if the
                    problem continues.
                  </p>
                )}
              </div>
            )}

            {/* ADMIN ACTIONS */}
            {user?.role === 'admin' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Assign / Reassign Support Agent
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedAgentId}
                      onChange={(e) => setSelectedAgentId(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-white"
                    >
                      <option value="">-- Select Agent --</option>
                      {agents.map((ag) => (
                        <option key={ag._id} value={ag._id}>
                          {ag.name} ({ag.specialization}) · {ag.activeTickets} active
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={actionLoading || !selectedAgentId}
                      onClick={() => handleAssign(selectedAgentId)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                    >
                      Assign
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Change Priority
                  </label>
                  <select
                    disabled={actionLoading}
                    value={ticket.priority}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Update Status
                  </label>
                  <select
                    disabled={actionLoading}
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {[
                      'Open',
                      'Assigned',
                      'In Progress',
                      'Awaiting Info',
                      'Resolved',
                      'Closed',
                      'Reopened',
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* SUPPORT AGENT ACTIONS */}
            {user?.role === 'agent' && (
              <div className="space-y-3">
                {ticket.status !== 'In Progress' && ticket.status !== 'Resolved' && (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusChange('In Progress')}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Start Working (In Progress)
                  </button>
                )}

                {ticket.status !== 'Awaiting Info' && ticket.status !== 'Resolved' && (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusChange('Awaiting Info')}
                    className="w-full py-2.5 px-4 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-semibold cursor-pointer"
                  >
                    Mark Awaiting Student Info
                  </button>
                )}

                {ticket.status !== 'Resolved' && ticket.status !== 'Closed' && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Resolution Summary
                    </label>
                    <textarea
                      rows={2}
                      value={resolutionText}
                      onChange={(e) => setResolutionText(e.target.value)}
                      placeholder="e.g., Corrected RADIUS Wi-Fi auth config..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none resize-none"
                    />
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStatusChange('Resolved', resolutionText)}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark Issue as Resolved
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* People & SLA Metadata */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 text-xs">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
              Ticket Details
            </h3>

            <div className="flex items-start justify-between gap-2">
              <span className="text-slate-500">Submitted By</span>
              <div className="text-right">
                <div className="font-semibold text-slate-900">{ticket.reporter?.name}</div>
                <div className="text-slate-400">{ticket.reporter?.email}</div>
              </div>
            </div>

            <div className="flex items-start justify-between gap-2">
              <span className="text-slate-500">Assigned Agent</span>
              <div className="text-right">
                {ticket.assignedAgent ? (
                  <>
                    <div className="font-semibold text-teal-700 inline-flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5" />
                      {ticket.assignedAgent.name}
                    </div>
                    <div className="text-slate-400">
                      {ticket.assignedAgent.specialization || 'Support Engineer'}
                    </div>
                  </>
                ) : (
                  <span className="text-slate-400 italic">Unassigned</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                SLA Target
              </span>
              <span className={`font-semibold ${overdue ? 'text-red-600' : 'text-slate-700'}`}>
                {formatDateTime(ticket.dueAt)}
              </span>
            </div>

            {ticket.resolvedAt && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  Resolved At
                </span>
                <span className="font-semibold text-emerald-700">
                  {formatDateTime(ticket.resolvedAt)}
                </span>
              </div>
            )}
          </div>

          {/* TICKET ACTIVITY TIMELINE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-4 h-4 text-blue-600" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700">
                Ticket Activity Timeline
              </h3>
            </div>

            <div className="relative pl-5 space-y-5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {activities.map((act) => {
                const dotColor =
                  act.actionType === 'RESOLVED' || act.actionType === 'CLOSED'
                    ? 'bg-emerald-500 ring-emerald-100'
                    : act.actionType === 'REOPENED'
                    ? 'bg-rose-500 ring-rose-100'
                    : act.actionType === 'ASSIGNED' || act.actionType === 'REASSIGNED'
                    ? 'bg-indigo-500 ring-indigo-100'
                    : 'bg-blue-500 ring-blue-100';

                return (
                  <div key={act._id} className="relative">
                    <span
                      className={`absolute -left-5 top-1 w-3.5 h-3.5 rounded-full ring-4 ${dotColor}`}
                    />
                    <div className="text-xs font-semibold text-slate-900 leading-snug">
                      {act.description}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTime(act.createdAt)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
