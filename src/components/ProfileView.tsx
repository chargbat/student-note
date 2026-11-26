"use client";

import React from "react";
import { ArrowLeftRight, LogOut, RotateCcw, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { isDueToday, isPastDayOverdue } from "@/lib/datetime";

export function ProfileView() {
  const {
    user,
    demoUsers,
    notes,
    classrooms,
    userCompletions,
    switchAccount,
    logout,
    resetDemoData,
  } = useApp();

  if (!user) return null;

  const now = new Date();
  const overdueCount = notes.filter(
    (n) => !userCompletions[n.id] && isPastDayOverdue(n.dueAt, now)
  ).length;
  const todayCount = notes.filter(
    (n) => !userCompletions[n.id] && isDueToday(n.dueAt, now)
  ).length;
  const doneCount = notes.filter((n) => Boolean(userCompletions[n.id])).length;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 md:py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-primary">โปรไฟล์</h1>
        <p className="mt-1 text-sm text-secondary">
          จัดการบัญชีและทดสอบการสลับผู้ใช้ในเวอร์ชันหน้าเว็บ
        </p>
      </header>

      {/* Current User Card */}
      <section className="mb-6 rounded-2xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-primary">{user.name}</h2>
              <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-secondary">
                {user.authProvider === "google" ? "บัญชี Google" : "อีเมล"}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-muted">{user.email}</p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-sm font-medium text-primary transition-colors hover:bg-overdue-bg hover:text-overdue"
          >
            <LogOut className="h-4 w-4" />
            ออกจากระบบ
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-4">
          <div className="rounded-xl bg-canvas px-3.5 py-3">
            <p className="text-xs text-muted">งานวันนี้</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-primary">
              {todayCount}
            </p>
          </div>
          <div className="rounded-xl bg-canvas px-3.5 py-3">
            <p className="text-xs text-muted">ค้างส่ง</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-overdue">
              {overdueCount}
            </p>
          </div>
          <div className="rounded-xl bg-canvas px-3.5 py-3">
            <p className="text-xs text-muted">ส่งแล้ว</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-done">
              {doneCount}
            </p>
          </div>
          <div className="rounded-xl bg-canvas px-3.5 py-3">
            <p className="text-xs text-muted">ชั้นเรียน</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-primary">
              {classrooms.length}
            </p>
          </div>
        </div>
      </section>

      {/* Demo Account Switcher */}
      <section className="mb-6 rounded-2xl border border-border-subtle bg-surface p-5">
        <div className="mb-3 flex items-center gap-2">
          <ArrowLeftRight className="h-4 w-4 text-secondary" />
          <h2 className="text-sm font-semibold text-primary">
            สลับบัญชีทดสอบ (Demo Multi-User)
          </h2>
        </div>
        <p className="mb-4 text-xs leading-relaxed text-secondary">
          ใช้สลับดูมุมมองของเพื่อนในชั้นเรียนเดียวกัน (งานส่วนตัวจะแยกกัน ส่วนงานในชั้นเรียนจะเห็นและแก้ไขร่วมกันได้)
        </p>

        <div className="space-y-2">
          {demoUsers.map((acc) => {
            const isCurrent = acc.id === user.id;
            return (
              <div
                key={acc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary">
                    {acc.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {acc.email} · {acc.authProvider === "google" ? "Google" : "Email"}
                  </p>
                </div>
                {isCurrent ? (
                  <span className="shrink-0 rounded-lg bg-subtle px-3 py-1.5 text-xs font-medium text-secondary">
                    กำลังใช้งาน
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchAccount(acc.id)}
                    className="min-h-[38px] shrink-0 rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-medium text-primary hover:bg-subtle"
                  >
                    สลับบัญชี
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Mode Info & Reset */}
      <section className="rounded-2xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            <div>
              <p className="text-sm font-medium text-primary">
                โหมดจัดเก็บข้อมูลในเครื่อง (No Database Yet)
              </p>
              <p className="mt-0.5 text-xs text-muted">
                ออกแบบ Data Contract พร้อมเชื่อมต่อ Supabase / Firebase ในขั้นถัดไปได้ทันที
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3.5 text-xs font-medium text-secondary hover:bg-subtle hover:text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            รีเซ็ตข้อมูลตัวอย่าง
          </button>
        </div>
      </section>
    </div>
  );
}
