import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-display text-xl font-extrabold text-white">
                Student<span className="text-blue-400">Desk</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Centralized campus IT issue & complaint management platform built for universities,
              colleges, and schools. Zero overlooked tickets, full accountability, and live
              resolution timelines.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              All Campus IT Services Operational
            </div>
          </div>

          {/* Platform & Solutions */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button onClick={() => scrollTo('platform')} className="hover:text-white transition-colors cursor-pointer">
                  Student Portal
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('platform')} className="hover:text-white transition-colors cursor-pointer">
                  Admin Command Center
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('platform')} className="hover:text-white transition-colors cursor-pointer">
                  Agent Workbench
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('solutions')} className="hover:text-white transition-colors cursor-pointer">
                  Campus IT Solutions
                </button>
              </li>
            </ul>
          </div>

          {/* Resources & Company */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Resources & Company
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button onClick={() => scrollTo('customers')} className="hover:text-white transition-colors cursor-pointer">
                  University Customers
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('resources')} className="hover:text-white transition-colors cursor-pointer">
                  Ticket #HD1024 Walkthrough
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('company')} className="hover:text-white transition-colors cursor-pointer">
                  About StudentDesk
                </button>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Portal Log In
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              IT Support Desk
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Academic IT Block, Room 104, University Campus</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>helpdesk@university.edu</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span>+1 (800) 555-DESK</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} StudentDesk Campus IT Systems. Built with MERN Stack.</p>
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Role-Based Access Control · Encrypted Audit Timeline</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
