import React from 'react';
import {
  Truck,
  Play,
  Bell,
  Sparkles,
  LogOut,
  LogIn,
  Menu
} from 'lucide-react';
import { UserRole, SystemAlert, User } from '../../types.js';

interface HeaderProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: User | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  alerts: SystemAlert[];
  onStartDemo: () => void;
  demoActive: boolean;
  demoStepInfo?: { stepNumber: number; stepName: string; description: string } | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMobileDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  setRole,
  currentUser,
  onLogout,
  onOpenLogin,
  alerts,
  onStartDemo,
  demoActive,
  demoStepInfo,
  activeTab,
  setActiveTab,
  onOpenMobileDrawer
}) => {
  const criticalCount = alerts.filter(a => a.severity === 'CRITICAL').length;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 text-slate-900 px-3 sm:px-4 lg:px-6 py-2.5 flex items-center justify-between shadow-xs">
      {/* Left: Hamburger (mobile) + Brand */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {onOpenMobileDrawer && (
          <button
            onClick={onOpenMobileDrawer}
            className="lg:hidden p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer active:scale-95 transition-all"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0">
            <Truck className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900">
                WASTEWISE
              </h1>
              <span className="text-[9px] sm:text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hidden xs:inline-block">
                SDG 11 & 12
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-500 flex items-center gap-1.5 truncate max-w-[180px] sm:max-w-xs">
              <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              Autonomous Municipal Engine
            </p>
          </div>
        </div>
      </div>

      {/* Demo Step Bar Banner if running */}
      {demoStepInfo && (
        <div className="hidden xl:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 animate-fade-in shadow-xs max-w-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 animate-spin shrink-0" />
          <div className="truncate">
            <span className="font-bold text-emerald-800">
              STEP {demoStepInfo.stepNumber}/6: {demoStepInfo.stepName}
            </span>
            <p className="text-[11px] text-emerald-700 truncate">{demoStepInfo.description}</p>
          </div>
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center space-x-1.5 sm:space-x-3">
        {/* 1-Click START DEMO button */}
        <button
          onClick={onStartDemo}
          id="btn-start-demo"
          className="flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
          <span className="hidden sm:inline">{demoActive ? 'NEXT STEP ▶' : 'START DEMO'}</span>
          <span className="sm:hidden">{demoActive ? 'NEXT ▶' : 'DEMO'}</span>
        </button>

        {/* Alerts Badge */}
        <button
          onClick={() => setActiveTab('alerts')}
          className="relative p-1.5 sm:p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer border border-slate-200 shrink-0"
          title="System Alerts"
        >
          <Bell className="w-4 h-4" />
          {criticalCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-rose-600 text-white animate-bounce">
              {criticalCount}
            </span>
          )}
        </button>

        {/* Role Switcher (hidden on small mobile, visible sm+) */}
        <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs shrink-0">
          {(['ADMIN', 'DISPATCHER', 'ANALYST'] as UserRole[]).map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-2 py-1 rounded-md transition-all font-medium cursor-pointer text-[11px] ${
                currentRole === r
                  ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Account / Login Badge */}
        {currentUser ? (
          <div className="flex items-center space-x-1.5 pl-1.5 sm:pl-2 border-l border-slate-200 shrink-0">
            <img
              src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={currentUser.name}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-slate-300"
              referrerPolicy="no-referrer"
            />
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-900 truncate max-w-[100px]">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {currentUser.role}
              </div>
            </div>
            <button
              onClick={onLogout}
              className="hidden sm:block p-1.5 sm:p-2 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 transition-colors cursor-pointer border border-slate-200"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};


