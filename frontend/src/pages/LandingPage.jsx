import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wifi,
  Mail,
  Monitor,
  BookOpen,
  LayoutGrid,
  Printer,
  ArrowRight,
  CheckCircle2,
  Clock,
  Shield,
  Users,
  BarChart3,
  MessageSquare,
  Sparkles,
  Building2,
  FileText,
  UserCheck,
  AlertCircle,
  Send,
  Layers,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SCENARIO_STEPS = [
  {
    step: 1,
    badge: 'Open',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    actor: 'Student A',
    role: 'Reporter',
    title: 'Student submits Ticket #HD1024',
    summary:
      'Unable to connect to campus Wi-Fi from Hostel Block B. Shows authentication error despite correct credentials.',
    timelineNote: 'Ticket created by Student A.',
    time: '09:15 AM',
  },
  {
    step: 2,
    badge: 'In Progress',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    actor: 'Admin',
    role: 'IT Administrator',
    title: 'Admin assigns to Network Engineer',
    summary:
      'IT Administrator triages High-priority Network ticket and routes it to Rahul (Network Engineer).',
    timelineNote: 'Assigned to Rahul by Admin · Status changed to In Progress.',
    time: '09:28 AM',
  },
  {
    step: 3,
    badge: 'Awaiting Info',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
    actor: 'Rahul',
    role: 'Network Engineer',
    title: 'Engineer investigates & asks student',
    summary:
      '"We are investigating the authentication issue. Could you confirm whether other devices are facing the same problem?"',
    timelineNote: 'Comment added by Rahul.',
    time: '09:42 AM',
  },
  {
    step: 4,
    badge: 'Resolved',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    actor: 'Rahul',
    role: 'Network Engineer',
    title: 'Configuration fixed & verified',
    summary:
      '"The Wi-Fi authentication configuration has been corrected. Please try connecting again." Student confirms and closes.',
    timelineNote: 'Status changed to Resolved.',
    time: '10:15 AM',
  },
];

const SOLUTIONS = [
  {
    icon: Wifi,
    title: 'Student Wi-Fi & Network',
    desc: 'Track hostel dead-zones, 802.1X RADIUS auth errors, and campus VPN dropouts with direct routing to Network Engineers.',
    sla: '8h SLA · High Priority',
    color: 'text-blue-600 bg-blue-50 border-blue-100',
  },
  {
    icon: Mail,
    title: 'College Email & SSO',
    desc: 'Resolve MFA lockouts, password resets, and mailbox quota limits without students queuing outside the IT office.',
    sla: '12h SLA · Auto-Triaged',
    color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
  },
  {
    icon: Monitor,
    title: 'Computer Labs',
    desc: 'Report lab workstation crashes, expired MATLAB/CAD licenses, and OS boot failures tagged by lab room and seat.',
    sla: '16h SLA · Lab Technicians',
    color: 'text-teal-600 bg-teal-50 border-teal-100',
  },
  {
    icon: BookOpen,
    title: 'Learning Management (LMS)',
    desc: 'Escalate quiz submission timeouts, broken lecture recordings, and course enrollment sync bugs straight to LMS developers.',
    sla: '10h SLA · Academic Ops',
    color: 'text-violet-600 bg-violet-50 border-violet-100',
  },
  {
    icon: LayoutGrid,
    title: 'Student Portals',
    desc: 'Fix attendance mismatches, exam registration errors, and blank fee receipt downloads with full audit transparency.',
    sla: '12h SLA · Portal Devs',
    color: 'text-amber-600 bg-amber-50 border-amber-100',
  },
  {
    icon: Printer,
    title: 'Printers & Campus Equipment',
    desc: 'Keep library laser printers, lecture-hall projectors, and smartboards running with proactive maintenance tickets.',
    sla: '24h SLA · Hardware Team',
    color: 'text-rose-600 bg-rose-50 border-rose-100',
  },
];

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState(0);
  const currentScenario = SCENARIO_STEPS[activeStep];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white pt-16 pb-24 lg:pt-24 lg:pb-28">
        {/* Background Glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-0 w-[30rem] h-[30rem] bg-indigo-500/15 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/25 text-blue-300 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                Centralized Campus IT Issue & Complaint Management
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Every campus IT issue,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-teal-300">
                  tracked to resolution.
                </span>
              </h1>

              <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
                Replace scattered emails, missed phone calls, and walk-in bottlenecks with one
                unified desk. Students report issues in seconds, Admins prioritize and route
                tickets, and Support Engineers resolve them with a live activity timeline.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30 transition-all"
                >
                  Get Started as Student
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold backdrop-blur-sm transition-all"
                >
                  Staff & Admin Login
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-800/90 max-w-lg">
                <div>
                  <div className="text-2xl font-display font-bold text-white">0%</div>
                  <div className="text-xs text-slate-400 mt-0.5">Overlooked tickets</div>
                </div>
                <div>
                  <div className="text-2xl font-display font-bold text-white">3 Roles</div>
                  <div className="text-xs text-slate-400 mt-0.5">User · Admin · Agent</div>
                </div>
                <div>
                  <div className="text-2xl font-display font-bold text-white">100%</div>
                  <div className="text-xs text-slate-400 mt-0.5">Audit timeline trace</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Ticket Card (#HD1024) */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-2xl p-6 space-y-5 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 font-mono text-xs font-bold border border-blue-400/20">
                      Ticket #HD1024
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${currentScenario.badgeClass}`}
                    >
                      {currentScenario.badge}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-orange-300 bg-orange-500/15 border border-orange-400/25 px-2.5 py-1 rounded-full">
                    High Priority · Network
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Unable to connect to campus Wi-Fi
                  </h3>
                  <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                    Submitted by <span className="text-slate-200 font-medium">Student A</span> · Hostel
                    Block B — &ldquo;Authentication error even though credentials are correct.&rdquo;
                  </p>
                </div>

                {/* Step Switcher */}
                <div className="grid grid-cols-4 gap-2">
                  {SCENARIO_STEPS.map((s, idx) => (
                    <button
                      key={s.step}
                      onClick={() => setActiveStep(idx)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        activeStep === idx
                          ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                          : 'bg-slate-800/70 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      Step {s.step}
                    </button>
                  ))}
                </div>

                {/* Active Scenario Stage */}
                <div className="rounded-xl bg-slate-800/70 border border-slate-700/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                      <span className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
                        {currentScenario.actor} ({currentScenario.role})
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{currentScenario.time}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{currentScenario.title}</div>
                  <p className="text-sm text-slate-300 leading-relaxed">{currentScenario.summary}</p>
                  <div className="pt-2 border-t border-slate-700/70 flex items-center gap-2 text-xs text-emerald-300">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Timeline Event: {currentScenario.timelineNote}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM SECTION */}
      <section id="platform" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Platform Architecture
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Three purpose-built workspaces, connected by one live timeline.
            </h2>
            <p className="text-slate-600 mt-3 text-lg">
              Role-based access control ensures students, IT administrators, and support engineers
              only see the tools and controls designed for their workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Role 1: User */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-7 hover:shadow-lg hover:border-blue-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-5 shadow-sm shadow-blue-600/20">
                <Users className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                Role 1 · Reporter
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                Student / User Portal
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Submit categorized tickets with screenshots & location</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Track live status & see the assigned Support Engineer</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Reply in ticket comments or upload extra diagnostics</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Confirm resolution to Close, or Reopen if the issue persists</span>
                </li>
              </ul>
            </div>

            {/* Role 2: Admin */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-7 hover:shadow-lg hover:border-indigo-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center mb-5 shadow-sm shadow-indigo-600/20">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
                Role 2 · Manager
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                IT Admin Command Center
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>View every campus ticket, unresolved queue & SLA overdue alerts</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>Assign or reassign tickets to specialists based on workload</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>Escalate or adjust ticket priorities (Low to Critical)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>Manage student & support agent accounts and specializations</span>
                </li>
              </ul>
            </div>

            {/* Role 3: Support Agent */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-7 hover:shadow-lg hover:border-teal-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-5 shadow-sm shadow-teal-600/20">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-teal-600 mb-1">
                Role 3 · Resolver
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                Support Agent Workbench
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Focused queue of tickets assigned to you & full history</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Inspect full descriptions, device details, and attachments</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Post internal troubleshooting notes or request info from students</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Update status to In Progress or Resolved with resolution notes</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTIONS SECTION */}
      <section id="solutions" className="py-20 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Campus IT Solutions
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                Built for every system your IT department maintains.
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Submit a Campus Ticket <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <div
                  key={sol.title}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${sol.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{sol.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{sol.desc}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>{sol.sla}</span>
                    <span className="text-blue-600">Auto-Tracked</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CUSTOMERS SECTION */}
      <section id="customers" className="py-20 lg:py-24 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Trusted by Campuses
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Measurable reliability for universities & schools.
            </h2>
            <p className="text-slate-600 mt-3">
              IT teams eliminate ticket blind spots and students always know who is resolving their
              issue.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-12">
            {[
              { stat: '94%', label: 'SLA compliance across hostel Wi-Fi & LMS tickets' },
              { stat: '3.2x', label: 'Faster triage from Admin assignment to engineer fix' },
              { stat: '18,000+', label: 'Students & faculty supported on centralized portals' },
              { stat: '< 2 hrs', label: 'Median first response time for High-priority issues' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 p-6 text-center"
              >
                <div className="font-display text-3xl font-extrabold text-blue-600">
                  {item.stat}
                </div>
                <p className="text-sm text-slate-600 mt-2">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  'Before StudentDesk, hostel Wi-Fi complaints arrived across 4 different email threads. Now every ticket has an owner, an SLA timer, and a complete audit trail.',
                author: 'Dr. Arvind Menon',
                role: 'Chief Information Officer · Northbridge Institute of Tech',
              },
              {
                quote:
                  'Being able to see that Rahul from Networking was assigned to my #HD1024 ticket and reply right inside the portal saved me three trips to the IT block.',
                author: 'Meera Krishnan',
                role: 'B.Tech Computer Science · Student Council Representative',
              },
              {
                quote:
                  'Internal troubleshooting notes let our LMS developers and lab technicians collaborate behind the scenes while keeping student updates crisp and helpful.',
                author: 'Sandeep Kulkarni',
                role: 'Lead IT Operations Manager · Crestview University',
              },
            ].map((t) => (
              <div
                key={t.author}
                className="rounded-2xl border border-slate-200 p-6 bg-white shadow-xs flex flex-col justify-between"
              >
                <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="text-sm font-bold text-slate-900">{t.author}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RESOURCES SECTION */}
      <section id="resources" className="py-20 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Resources & Workflow Guide
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              How Ticket Activity Timelines eliminate guesswork.
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                6-Collection MongoDB Schema
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Structured around <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">users</code>,{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">categories</code>,{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">tickets</code>,{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">comments</code>,{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">ticket_activities</code>, and{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">counters</code> with indexed SLA lookups.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                Automated SLA & Overdue Alerts
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every ticket calculates a dynamic due timestamp from its category SLA and priority
                level, surfacing overdue issues instantly in the Admin dashboard.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                Audit-Ready Activity Timeline
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every assignment, priority escalation, status transition, and comment is appended
                immutably to the ticket timeline for transparent campus reporting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMPANY SECTION */}
      <section id="company" className="py-20 lg:py-24 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white p-8 sm:p-12 lg:p-16 grid lg:grid-cols-12 gap-10 items-center shadow-xl">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-300">
                <Building2 className="w-4 h-4" />
                About StudentDesk
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                Modernizing IT operations for schools and universities.
              </h2>
              <p className="text-slate-300 leading-relaxed">
                StudentDesk was designed to bridge the communication gap between students on campus
                and the IT engineers keeping networks, email, labs, and learning portals online
                24/7. Ready to test all three portals right now?
              </p>
              <div className="flex flex-wrap gap-4 pt-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-sm transition-colors"
                >
                  Launch Live Demo Portal
                  <Send className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 font-semibold text-sm transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  Create Student Account
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <Shield className="w-6 h-6 text-blue-400 mb-3" />
                <div className="font-display font-bold text-base">JWT + RBAC</div>
                <p className="text-xs text-slate-400 mt-1">
                  Strict role isolation across User, Admin, and Support Agent endpoints.
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <Clock className="w-6 h-6 text-teal-400 mb-3" />
                <div className="font-display font-bold text-base">Live Timeline</div>
                <p className="text-xs text-slate-400 mt-1">
                  Chronological history for every status change, assignment, and comment.
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5 col-span-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-1">
                  Pre-Seeded Test Accounts Available
                </div>
                <p className="text-xs text-slate-300">
                  Log in as <strong>Student A</strong>, <strong>IT Admin</strong>, or{' '}
                  <strong>Rahul (Network Engineer)</strong> from the Login page with one click.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
