import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const DEMO_ACCOUNTS = [
  {
    label: 'Student A',
    role: 'User / Reporter',
    email: 'student.a@university.edu',
    pass: 'Student@123',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    label: 'IT Admin',
    role: 'Administrator',
    email: 'admin@university.edu',
    pass: 'Admin@123',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    label: 'Rahul',
    role: 'Network Engineer (Agent)',
    email: 'rahul.net@university.edu',
    pass: 'Agent@123',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = async (acc) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
    setSubmitting(true);
    try {
      await login(acc.email, acc.pass);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid md:grid-cols-12 bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          {/* Left Panel */}
          <div className="md:col-span-5 bg-slate-950 text-white p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center mb-6">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl font-extrabold">Welcome back to StudentDesk</h1>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Log in to raise campus IT tickets, track live resolution timelines, or manage
                university support queues.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-300">
                <Sparkles className="w-3.5 h-3.5" />
                One-Click Role Demo Login
              </div>
              <div className="space-y-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoFill(acc)}
                    className="w-full text-left p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white group-hover:text-blue-300">
                        {acc.label}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                        {acc.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 font-mono">{acc.email}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="font-display text-2xl font-bold text-slate-900">Log in to your portal</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your university email and password to continue.
            </p>

            {error && (
              <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  University Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student.a@university.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {submitting ? 'Signing in...' : 'Log In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600 text-center">
              New student on campus?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
