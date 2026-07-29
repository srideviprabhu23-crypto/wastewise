import React from 'react';
import {
  LayoutDashboard,
  Map,
  Bot,
  Bell,
  MoreHorizontal,
  X,
  Trash2,
  Truck,
  Route as RouteIcon,
  Users,
  BarChart3,
  Megaphone,
  Sliders,
  Play,
  LogOut,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { UserRole, User, SystemAlert } from '../../types.js';

interface MobileNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  criticalBinsCount: number;
  pendingRoutesCount: number;
  pendingReportsCount: number;
  userRole: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: User | null;
  onLogout: () => void;
  alerts: SystemAlert[];
  onStartDemo: () => void;
  demoActive: boolean;
  demoStepInfo?: { stepNumber: number; stepName: string; description: string } | null;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  activeTab,
  setActiveTab,
  criticalBinsCount,
  pendingRoutesCount,
  pendingReportsCount,
  userRole,
  setRole,
  currentUser,
  onLogout,
  alerts,
  onStartDemo,
  demoActive,
  demoStepInfo,
  isDrawerOpen,
  setIsDrawerOpen
}) => {
  const criticalAlertsCount = alerts.filter(a => a.severity === 'CRITICAL').length;

  const allNavItems = [
    { id: 'dashboard', label: 'Control Center', icon: LayoutDashboard, roles: ['ADMIN', 'DISPATCHER', 'ANALYST', 'USER'] },
    { id: 'map', label: 'Live GIS Map', icon: Map, roles: ['ADMIN', 'DISPATCHER'] },
    {
      id: 'bins',
      label: 'Bins Management',
      icon: Trash2,
      badge: criticalBinsCount > 0 ? `${criticalBinsCount}` : null,
      badgeColor: 'bg-rose-500',
      roles: ['ADMIN', 'DISPATCHER']
    },
    { id: 'trucks', label: 'Fleet & Trucks', icon: Truck, roles: ['ADMIN', 'DISPATCHER'] },
    {
      id: 'routes',
      label: 'AI Dispatch Routes',
      icon: RouteIcon,
      badge: pendingRoutesCount > 0 ? `${pendingRoutesCount}` : null,
      badgeColor: 'bg-amber-500',
      roles: ['ADMIN', 'DISPATCHER']
    },
    {
      id: 'reports',
      label: 'Citizen Crowdsource',
      icon: Users,
      badge: pendingReportsCount > 0 ? `${pendingReportsCount}` : null,
      badgeColor: 'bg-teal-600',
      roles: ['ADMIN', 'DISPATCHER', 'ANALYST', 'USER']
    },
    { id: 'agents', label: 'AI Specialist Agents', icon: Bot, roles: ['ADMIN'] },
    { id: 'analytics', label: 'Recycling Analytics', icon: BarChart3, roles: ['ADMIN', 'ANALYST'] },
    { id: 'campaigns', label: 'Civic Campaigns', icon: Megaphone, roles: ['ADMIN', 'ANALYST', 'USER'] },
    { id: 'alerts', label: 'System Alerts', icon: Bell, badge: criticalAlertsCount > 0 ? `${criticalAlertsCount}` : null, badgeColor: 'bg-rose-600', roles: ['ADMIN', 'DISPATCHER', 'ANALYST', 'USER'] },
    { id: 'simulation', label: 'City Simulator', icon: Sliders, roles: ['ADMIN', 'DISPATCHER'] }
  ];

  const allowedItems = allNavItems.filter(item => item.roles.includes(userRole));

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setIsDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile Bottom Fixed Bar (visible < lg) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg safe-area-pb">
        {/* 1. Home */}
        <button
          onClick={() => handleSelectTab('dashboard')}
          className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl text-[10px] font-medium transition-all ${
            activeTab === 'dashboard'
              ? 'text-emerald-700 font-bold bg-emerald-50'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        {/* 2. Map */}
        {allowedItems.some(i => i.id === 'map') && (
          <button
            onClick={() => handleSelectTab('map')}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl text-[10px] font-medium transition-all ${
              activeTab === 'map'
                ? 'text-emerald-700 font-bold bg-emerald-50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Map className="w-5 h-5 mb-0.5" />
            <span>Map</span>
          </button>
        )}

        {/* 3. Agents */}
        {allowedItems.some(i => i.id === 'agents') && (
          <button
            onClick={() => handleSelectTab('agents')}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl text-[10px] font-medium transition-all ${
              activeTab === 'agents'
                ? 'text-emerald-700 font-bold bg-emerald-50'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Bot className="w-5 h-5 mb-0.5" />
            <span>Agents</span>
          </button>
        )}

        {/* 4. Alerts */}
        <button
          onClick={() => handleSelectTab('alerts')}
          className={`relative flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl text-[10px] font-medium transition-all ${
            activeTab === 'alerts'
              ? 'text-emerald-700 font-bold bg-emerald-50'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Bell className="w-5 h-5 mb-0.5" />
          {criticalAlertsCount > 0 && (
            <span className="absolute top-1 right-3.5 w-2.5 h-2.5 bg-rose-600 rounded-full animate-pulse border border-white" />
          )}
          <span>Alerts</span>
        </button>

        {/* 5. More */}
        <button
          onClick={() => setIsDrawerOpen(true)}
          className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl text-[10px] font-medium transition-all ${
            isDrawerOpen
              ? 'text-emerald-700 font-bold bg-emerald-50'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <MoreHorizontal className="w-5 h-5 mb-0.5" />
          <span>More</span>
        </button>
      </nav>

      {/* Slide-over Drawer / Sheet for Mobile Menu */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div
            className="flex-1"
            onClick={() => setIsDrawerOpen(false)}
          />

          <div className="bg-white rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden animate-slide-up border-t border-slate-200">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-sm">
                  WW
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">WasteWise Navigation</h3>
                  <p className="text-[11px] text-slate-500">Select municipal operation view</p>
                </div>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg bg-white border border-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Demo Active Banner if running */}
            {demoStepInfo && (
              <div className="mx-4 mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
                  <div>
                    <span className="font-bold">Step {demoStepInfo.stepNumber}/6: {demoStepInfo.stepName}</span>
                    <p className="text-[10px] text-emerald-700 truncate max-w-[220px]">{demoStepInfo.description}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Menu Items List */}
            <div className="p-4 overflow-y-auto space-y-1 divide-y divide-slate-100">
              <div className="space-y-1 pb-3">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1">
                  Operations & Modules
                </div>
                {allowedItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {item.badge && (
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full text-white ${item.badgeColor}`}>
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Demo Mode & Role Switcher */}
              <div className="pt-3 space-y-3">
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onStartDemo();
                  }}
                  className="w-full py-2.5 px-3 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-xs cursor-pointer active:scale-98"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{demoActive ? 'ADVANCE DEMO STEP ▶' : 'START DEMO MODE'}</span>
                </button>

                {/* Role Switcher */}
                <div className="bg-slate-100 p-2 rounded-xl text-xs space-y-1.5">
                  <div className="text-[10px] font-bold text-slate-500 uppercase px-1">Switch View Role:</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['ADMIN', 'DISPATCHER', 'ANALYST'] as UserRole[]).map(r => (
                      <button
                        key={r}
                        onClick={() => setRole(r)}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer ${
                          userRole === r
                            ? 'bg-white text-emerald-700 shadow-xs border border-slate-200'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* User Info & Logout */}
                {currentUser && (
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="flex items-center space-x-2">
                      <img
                        src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                        alt={currentUser.name}
                        className="w-8 h-8 rounded-full border border-slate-300"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="font-bold text-slate-900 truncate max-w-[140px]">{currentUser.name}</div>
                        <div className="text-[10px] text-slate-500">{currentUser.role}</div>
                      </div>
                    </div>
                    <button
                      onClick={onLogout}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 border border-slate-200 cursor-pointer"
                      title="Sign Out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
