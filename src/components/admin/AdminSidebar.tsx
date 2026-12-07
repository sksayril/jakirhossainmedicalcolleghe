'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LayoutDashboard,
  UserPlus,
  GraduationCap,
  FileCheck2,
  IndianRupee,
  CalendarCheck2,
  Stethoscope,
  Building,
  Megaphone,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react';
import { SITE_INFO } from '@/data/siteData';
import type { AdminUser, CrmTab } from './types';

interface AdminSidebarProps {
  activeTab: CrmTab;
  onSelectTab: (tab: CrmTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  admin: AdminUser;
  onLogout: () => void;
  badges?: {
    newLeads?: number;
    totalStudents?: number;
    pendingFees?: number;
  };
}

interface NavGroup {
  label: string;
  items: {
    id: CrmTab;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeKey?: 'newLeads' | 'totalStudents' | 'pendingFees';
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Admissions & Students',
    items: [
      { id: 'overview', title: 'Dashboard Overview', icon: LayoutDashboard },
      { id: 'leads', title: 'Admission Leads CRM', icon: UserPlus, badgeKey: 'newLeads' },
      { id: 'students', title: 'Student Directory', icon: GraduationCap, badgeKey: 'totalStudents' },
      { id: 'admissions', title: 'Document Verification', icon: FileCheck2 },
    ],
  },
  {
    label: 'Academics & Finance',
    items: [
      { id: 'fees', title: 'Fees & Accounts', icon: IndianRupee },
      { id: 'attendance', title: 'Attendance Register', icon: CalendarCheck2 },
      { id: 'faculty', title: 'Faculty & Departments', icon: Stethoscope },
    ],
  },
  {
    label: 'Campus & System',
    items: [
      { id: 'hostel', title: 'Hostel & Rooms', icon: Building },
      { id: 'notices', title: 'Notices & Circulars', icon: Megaphone },
      { id: 'settings', title: 'Settings & Admin Team', icon: Settings },
    ],
  },
];

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  admin,
  onLogout,
  badges = {},
}: AdminSidebarProps) {
  const initials = admin.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200 border-r border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-8 w-36 shrink-0">
              <Image
                src={SITE_INFO.logo}
                alt={SITE_INFO.shortName}
                fill
                className="object-contain object-left brightness-0 invert"
              />
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 mx-auto rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-lg">
            JH
          </div>
        )}

        {/* Collapse button (desktop) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Close button (mobile) */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 no-scrollbar">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1.5">
            {!collapsed && (
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const badgeVal = item.badgeKey ? badges[item.badgeKey] : undefined;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile();
                    }}
                    title={collapsed ? item.title : undefined}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-500/20 to-emerald-500/10 text-teal-300 border border-teal-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-teal-400' : 'text-slate-400'
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </div>

                    {!collapsed && badgeVal !== undefined && badgeVal > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.badgeKey === 'newLeads'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {badgeVal}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Admin Profile & Actions */}
      <div className="p-3 border-t border-slate-800/80 space-y-2 shrink-0 bg-slate-950/80">
        {!collapsed && (
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors"
          >
            <span>Public Website</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        )}

        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          } gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
              {initials || 'AD'}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{admin.name}</p>
                <p className="text-[10px] text-teal-400 font-semibold truncate">{admin.role}</p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-68'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
