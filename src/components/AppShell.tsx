"use client";

import React, { useEffect, useMemo } from "react";
import {
  CalendarCheck2,
  CheckSquare,
  History,
  Plus,
  User as UserIcon,
  Users,
} from "lucide-react";
import { type AppTab, useApp } from "@/components/AppProvider";
import { ClassroomsView } from "@/components/ClassroomsView";
import { HistoryView } from "@/components/HistoryView";
import { NoteDetailPane } from "@/components/NoteDetailPane";
import { ProfileView } from "@/components/ProfileView";
import { QuickNoteSheet } from "@/components/QuickNoteSheet";
import { TodayView } from "@/components/TodayView";
import { isDueToday, isPastDayOverdue } from "@/lib/datetime";

export function AppShell() {
  const {
    user,
    classrooms,
    notes,
    userCompletions,
    activeTab,
    setActiveTab,
    selectedClassroomId,
    setSelectedClassroomId,
    selectedNoteId,
    detailModalOpen,
    closeNoteDetail,
    quickSheetOpen,
    openCreateSheet,
    toast,
  } = useApp();

  // Keyboard shortcut: press 'n' outside inputs to open Quick Entry
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (quickSheetOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        openCreateSheet(
          activeTab === "classrooms" ? selectedClassroomId : null
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickSheetOpen, openCreateSheet, activeTab, selectedClassroomId]);

  const todayBadgeCount = useMemo(() => {
    const now = new Date();
    return notes.filter(
      (n) =>
        !userCompletions[n.id] &&
        (isDueToday(n.dueAt, now) || isPastDayOverdue(n.dueAt, now))
    ).length;
  }, [notes, userCompletions]);

  if (!user) return null;

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
  }> = [
    {
      id: "today",
      label: "วันนี้",
      icon: CalendarCheck2,
      badge: todayBadgeCount > 0 ? todayBadgeCount : undefined,
    },
    {
      id: "classrooms",
      label: "ชั้นเรียน",
      icon: Users,
      badge: classrooms.length > 0 ? classrooms.length : undefined,
    },
    { id: "history", label: "ย้อนหลัง", icon: History },
    { id: "profile", label: "โปรไฟล์", icon: UserIcon },
  ];

  const showSplitDetail = activeTab !== "profile";
  const defaultAddClassroomId =
    activeTab === "classrooms" ? selectedClassroomId : null;

  return (
    <div className="flex min-h-screen bg-canvas text-primary">
      {/* iPad & Desktop Left Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border-subtle bg-subtle md:flex">
        <div className="flex items-center gap-2.5 px-5 pt-6 pb-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-white">
            <CheckSquare className="h-4 w-4" strokeWidth={2} />
          </div>
          <span className="text-base font-semibold text-primary">
            Student Note
          </span>
        </div>

        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={() => openCreateSheet(defaultAddClassroomId)}
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            จดงานใหม่
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="เมนูหลัก">
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full min-h-[42px] items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-surface text-primary shadow-xs"
                    : "text-secondary hover:bg-hover hover:text-primary"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" strokeWidth={1.85} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-xs tabular-nums ${
                      active ? "font-semibold text-primary" : "text-muted"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {classrooms.length > 0 && (
            <div className="pt-5">
              <p className="mb-1.5 px-3 text-xs font-medium text-muted">
                ชั้นเรียนของฉัน
              </p>
              <div className="space-y-0.5">
                {classrooms.map((cls) => {
                  const active =
                    activeTab === "classrooms" &&
                    selectedClassroomId === cls.id;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => {
                        setSelectedClassroomId(cls.id);
                        setActiveTab("classrooms");
                      }}
                      className={`flex w-full min-h-[38px] items-center justify-between rounded-xl px-3 text-left text-xs font-medium transition-colors ${
                        active
                          ? "bg-surface text-primary"
                          : "text-secondary hover:bg-hover hover:text-primary"
                      }`}
                    >
                      <span className="truncate">{cls.name}</span>
                      <span className="ml-2 shrink-0 text-[11px] tabular-nums text-muted">
                        {cls.joinCode}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        <div className="border-t border-border-subtle p-3">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex w-full min-h-[46px] items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
              activeTab === "profile"
                ? "bg-surface text-primary"
                : "hover:bg-hover"
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface border border-border-subtle text-xs font-semibold text-primary">
              {user.name.slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-primary">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content + Right Split-View */}
      <div className="flex min-w-0 flex-1 flex-col md:flex-row">
        {/* Mobile Sticky Top Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border-subtle bg-canvas/95 px-4 py-3 backdrop-blur-xs md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-white">
              <CheckSquare className="h-3.5 w-3.5" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold text-primary">
              Student Note
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            aria-label="เปิดโปรไฟล์"
            className="flex h-9 items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 text-xs font-medium text-primary"
          >
            <span className="max-w-[110px] truncate">{user.name}</span>
          </button>
        </header>

        {/* Scrollable Primary Pane */}
        <main className="min-w-0 flex-1 overflow-y-auto pb-28 md:pb-8">
          {activeTab === "today" && <TodayView />}
          {activeTab === "classrooms" && <ClassroomsView />}
          {activeTab === "history" && <HistoryView />}
          {activeTab === "profile" && <ProfileView />}
        </main>

        {/* iPad Landscape & Desktop Right Split-View Detail Pane */}
        {showSplitDetail && (
          <aside
            aria-label="รายละเอียดงาน"
            className="hidden w-[380px] shrink-0 border-l border-border-subtle bg-surface lg:block xl:w-[420px]"
          >
            <div className="sticky top-0 h-screen">
              <NoteDetailPane />
            </div>
          </aside>
        )}
      </div>

      {/* Mobile & iPad Portrait Detail Modal/Sheet when a task is tapped */}
      {showSplitDetail && detailModalOpen && selectedNoteId && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/35 sm:items-center sm:p-4 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="รายละเอียดงาน"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeNoteDetail();
          }}
        >
          <div className="h-[82vh] w-full overflow-hidden rounded-t-2xl border border-border-subtle bg-surface sm:h-[600px] sm:max-w-lg sm:rounded-2xl">
            <NoteDetailPane isModal onClose={closeNoteDetail} />
          </div>
        </div>
      )}

      {/* Mobile Thumb-Friendly Floating + Add Button */}
      {activeTab !== "profile" && (
        <button
          type="button"
          onClick={() => openCreateSheet(defaultAddClassroomId)}
          aria-label="เพิ่มงานใหม่"
          className="fixed right-4 bottom-20 z-30 flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-white shadow-md transition-transform active:scale-95 md:hidden"
        >
          <Plus className="h-4 w-4" />
          เพิ่มงาน
        </button>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="เมนูหลักด้านล่าง"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border-subtle bg-surface/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active ? "text-primary" : "text-muted"
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={active ? 2.1 : 1.75} />
                {item.badge !== undefined && (
                  <span className="absolute -top-1 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold tabular-nums text-white">
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Entry / Edit Sheet */}
      <QuickNoteSheet />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium shadow-md md:bottom-6 ${
            toast.tone === "error"
              ? "bg-overdue text-white"
              : toast.tone === "success"
              ? "bg-ink text-white"
              : "border border-border-strong bg-surface text-primary"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
