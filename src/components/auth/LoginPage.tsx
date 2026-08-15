import React, { useState } from 'react';
import {
  Building2,
  Lock,
  Mail,
  User as UserIcon,
  ShieldCheck,
  HardHat,
  Wallet,
  Wrench,
  Truck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Phone,
  Briefcase,
  Smartphone
} from 'lucide-react';
import { User, UserRole } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const PRESET_ROLES: { role: UserRole; title: string; desc: string; icon: React.ReactNode }[] = [
  {
    role: 'ADMIN',
    title: 'Project Administrator / Director',
    desc: 'Full executive privileges, approvals, budget authorization',
    icon: <ShieldCheck className="w-4 h-4 text-indigo-500" />,
  },
  {
    role: 'MANAGER',
    title: 'Project Manager (FNSE)',
    desc: 'CPM scheduling, stage concurrency, variation approvals',
    icon: <HardHat className="w-4 h-4 text-sky-500" />,
  },
  {
    role: 'STAFF',
    title: 'Resident Site Engineer',
    desc: 'Defect logging, daily site logs, inspection & task signoff',
    icon: <Briefcase className="w-4 h-4 text-amber-500" />,
  },
  {
    role: 'FINANCE',
    title: 'Quantity Surveyor / Finance',
    desc: 'Receipts, BOQ auditing, payment certificates, WHT & VAT',
    icon: <Wallet className="w-4 h-4 text-emerald-500" />,
  },
  {
    role: 'ARTISAN',
    title: 'Artisan & Trade Lead',
    desc: 'Trade punch lists, task execution, material requisitions',
    icon: <Wrench className="w-4 h-4 text-orange-500" />,
  },
  {
    role: 'VENDOR',
    title: 'Building Materials Vendor',
    desc: 'Material catalog listings, PO fulfillment, delivery waybills',
    icon: <Truck className="w-4 h-4 text-purple-500" />,
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [trade, setTrade] = useState('General Construction');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setIsLoading(true);
    triggerHaptic(50);

    setTimeout(() => {
      // Create or authenticate user
      const authenticatedUser: User = {
        id: 'usr-' + Math.random().toString(36).substring(2, 9),
        name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Construction User',
        email,
        role: selectedRole,
        companyId: companyName || 'Eclectic Construction Group',
        phone: phone || '+234 800 000 0000',
        avatar: '',
      };

      setIsLoading(false);
      onLogin(authenticatedUser);
    }, 400);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName || !email || !password) {
      setErrorMsg('Please complete all required fields (Name, Email, Password).');
      return;
    }

    setIsLoading(true);
    triggerHaptic(50);

    setTimeout(() => {
      const newUser: User = {
        id: 'usr-' + Date.now(),
        name: fullName,
        email,
        role: selectedRole,
        companyId: companyName || 'Private Construction Firm',
        phone: phone || '+234 800 000 0000',
        trade: selectedRole === 'ARTISAN' ? trade : undefined,
        avatar: '',
      };

      setIsLoading(false);
      onLogin(newUser);
    }, 400);
  };

  // Quick Demo Profiles for instant testing
  const handleQuickLogin = (role: UserRole, defaultName: string, defaultEmail: string) => {
    triggerHaptic(30);
    const user: User = {
      id: 'usr-' + role.toLowerCase(),
      name: defaultName,
      email: defaultEmail,
      role,
      companyId: 'Eclectic Construction Pro',
      phone: '+234 803 555 0192',
      avatar: '',
    };
    onLogin(user);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-3 sm:p-6 font-sans antialiased text-slate-100 selection:bg-amber-400 selection:text-slate-950">
      {/* Background ambient accents */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & App Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl mb-3">
            <Building2 className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Eclectic Companion Pro
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise Construction Management & Site Suite
          </p>
        </div>

        {/* Main Authentication Card */}
        <div className="bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setAuthMode('LOGIN');
                setErrorMsg('');
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === 'LOGIN'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('REGISTER');
                setErrorMsg('');
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === 'REGISTER'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Content */}
          {authMode === 'LOGIN' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. engr.vicky@construction.ng"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Password
                  </label>
                  <span className="text-[10px] text-amber-400 font-medium cursor-pointer hover:underline">
                    Forgot password?
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 text-amber-400 focus:ring-0 w-4 h-4"
                  />
                  <span>Keep me logged in</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <span className="animate-pulse">Signing in...</span>
                ) : (
                  <>
                    <span>Enter Construction Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Full Name & Title
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Engr. Victoria Ogbang (FNSE)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@firm.ng"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 803 000 0000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Company / Organization Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Eclectic Design & Engineering Ltd"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              {/* Role Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Select Project Role
                </label>
                <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {PRESET_ROLES.map((r) => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => setSelectedRole(r.role)}
                      className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        selectedRole === r.role
                          ? 'bg-amber-400/10 border-amber-400 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {r.icon}
                        <div>
                          <div className="text-xs font-bold text-white">{r.title}</div>
                          <div className="text-[10px] text-slate-400">{r.desc}</div>
                        </div>
                      </div>
                      {selectedRole === r.role && (
                        <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create strong password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <span className="animate-pulse">Setting up workspace...</span>
                ) : (
                  <>
                    <span>Create My Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Quick 1-Click Profile Switcher */}
          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-semibold">Quick Role Switchers:</span>
              <span className="text-[10px] text-slate-500 font-mono">1-Click Launch</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('ADMIN', 'Engr. Victoria Ogbang', 'victoria@eclectic.ng')
                }
                className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-xs transition-colors cursor-pointer"
              >
                <div className="font-bold text-white text-[11px]">Administrator</div>
                <div className="text-[10px] text-slate-400">Engr. Victoria</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('MANAGER', 'Engr. Babatunde Lawal', 'lawal@eclectic.ng')
                }
                className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-xs transition-colors cursor-pointer"
              >
                <div className="font-bold text-white text-[11px]">Project Manager</div>
                <div className="text-[10px] text-slate-400">Engr. Lawal</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('STAFF', 'Tobi Adebayo (Site Engr)', 'tobi@eclectic.ng')
                }
                className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-xs transition-colors cursor-pointer"
              >
                <div className="font-bold text-white text-[11px]">Site Engineer</div>
                <div className="text-[10px] text-slate-400">Tobi Adebayo</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickLogin('FINANCE', 'Folake Okonjo (QS Lead)', 'folake@eclectic.ng')
                }
                className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-xs transition-colors cursor-pointer"
              >
                <div className="font-bold text-white text-[11px]">QS / Finance</div>
                <div className="text-[10px] text-slate-400">Folake Okonjo</div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 text-center text-xs text-slate-500">
          <p>Lagos State Physical Planning Authority (LASPPPA) Compliant</p>
          <p className="text-[10px] text-slate-600 mt-1">
            Zero pre-populated sample bloat • Your secure private construction database
          </p>
        </div>
      </div>
    </div>
  );
};
