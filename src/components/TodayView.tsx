"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { TaskRow } from "@/components/TaskRow";
import {
  formatThaiDateHeader,
  isDueToday,
  isPastDayOverdue,
} from "@/lib/datetime";

export function TodayView() {
  const {
    notes,
    classrooms,
    userCompletions,
    scopeFilter,
    setScopeFilter,
    selectedNoteId,
    openNoteDetail,
    toggleComplete,
    openCreateSheet,
    setActiveTab,
  } = useApp();

  const [showDoneToday, setShowDoneToday] = useState(true);
  const now = useMemo(() => new Date(), []);

  const classroomMap = useMemo(
    () => new Map(classrooms.map((c) => [c.id, c])),
    [classrooms]
  );

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (scopeFilter === "all") return true;
      if (scopeFilter === "personal") return n.classroomId === null;
      return n.classroomId === scopeFilter;
    });
  }, [notes, scopeFilter]);

  const { overduePastDays, dueTodayActive, dueTodayDone } = useMemo(() => {
    const overdue: typeof filteredNotes = [];
    const todayActive: typeof filteredNotes = [];
    const todayDone: typeof filteredNotes = [];

    for (const note of filteredNotes) {
      const isDone = Boolean(userCompletions[note.id]);
      if (!isDone && isPastDayOverdue(note.dueAt, now)) {
        overdue.push(note);
      } else if (isDueToday(note.dueAt, now)) {
        if (isDone) {
          todayDone.push(note);
        } else {
          todayActive.push(note);
        }
      }
    }

    overdue.sort(
      (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
    );
    todayActive.sort(
      (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
    );
    todayDone.sort(
      (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
    );

    return {
      overduePastDays: overdue,
      dueTodayActive: todayActive,
      dueTodayDone: todayDone,
    };
  }, [filteredNotes, userCompletions, now]);

  const defaultClassroomForAdd =
    scopeFilter !== "all" && scopeFilter !== "personal" ? scopeFilter : null;

  const isEmpty =
    overduePastDays.length === 0 &&
    dueTodayActive.length === 0 &&
    dueTodayDone.length === 0;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 md:py-8">
      {/* Header */}
      <header className="mb-5">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-2xl font-semibold text-primary">วันนี้</h1>
          <span className="text-sm font-medium text-secondary">
            {formatThaiDateHeader(now)}
          </span>
        </div>

        <p className="mt-1 text-sm text-secondary tabular-nums">
          ต้องส่งวันนี้ {dueTodayActive.length} งาน
          {overduePastDays.length > 0 && (
            <span className="text-overdue">
              {" "}
              · ค้างส่ง {overduePastDays.length} งาน
            </span>
          )}
          {dueTodayDone.length > 0 && (
            <span className="text-done"> · ส่งแล้ว {dueTodayDone.length} งาน</span>
          )}
        </p>
      </header>

      {/* Scope Filter Chips */}
      <div
        className="no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="กรองตามพื้นที่งาน"
      >
        <button
          type="button"
          onClick={() => setScopeFilter("all")}
          className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors ${
            scopeFilter === "all"
              ? "border-ink bg-ink text-white"
              : "border-border-subtle bg-surface text-secondary hover:bg-subtle hover:text-primary"
          }`}
        >
          ทั้งหมด
        </button>
        <button
          type="button"
          onClick={() => setScopeFilter("personal")}
          className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors ${
            scopeFilter === "personal"
              ? "border-ink bg-ink text-white"
              : "border-border-subtle bg-surface text-secondary hover:bg-subtle hover:text-primary"
          }`}
        >
          ส่วนตัว
        </button>
        {classrooms.map((cls) => (
          <button
            key={cls.id}
            type="button"
            onClick={() => setScopeFilter(cls.id)}
            className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors ${
              scopeFilter === cls.id
                ? "border-ink bg-ink text-white"
                : "border-border-subtle bg-surface text-secondary hover:bg-subtle hover:text-primary"
            }`}
          >
            {cls.name}
          </button>
        ))}
      </div>

      {isEmpty ? (
        <div className="rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-subtle text-done">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-primary">
            วันนี้ยังไม่มีงานที่ต้องส่ง
          </h2>
          <p className="mt-1 text-sm text-secondary">
            หากอาจารย์สั่งงานใหม่ระหว่างคาบ กดเพิ่มงานพร้อมวันเวลาส่งได้ทันที
          </p>
          <button
            type="button"
            onClick={() => openCreateSheet(defaultClassroomForAdd)}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            จดงานใหม่
          </button>
        </div>
      ) : (
        <div className="space-y-7">
          {/* Pinned Overdue Section */}
          {overduePastDays.length > 0 && (
            <section aria-labelledby="overdue-heading">
              <div className="mb-2 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full bg-overdue"
                    aria-hidden="true"
                  />
                  <h2
                    id="overdue-heading"
                    className="text-sm font-semibold text-overdue"
                  >
                    ค้างส่ง (เลยกำหนด)
                  </h2>
                </div>
                <span className="text-xs font-medium tabular-nums text-overdue">
                  {overduePastDays.length} รายการ
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-overdue/20 bg-surface">
                {overduePastDays.map((note) => (
                  <TaskRow
                    key={note.id}
                    note={note}
                    classroom={
                      note.classroomId
                        ? classroomMap.get(note.classroomId)
                        : undefined
                    }
                    completedAt={userCompletions[note.id]}
                    selected={selectedNoteId === note.id}
                    showFullDate
                    onSelect={() => openNoteDetail(note.id)}
                    onToggleComplete={() => toggleComplete(note.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Today's Agenda */}
          <section aria-labelledby="today-agenda-heading">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2
                id="today-agenda-heading"
                className="text-sm font-semibold text-primary"
              >
                งานที่ต้องส่งวันนี้
              </h2>
              <span className="text-xs font-medium tabular-nums text-muted">
                {dueTodayActive.length} รายการ
              </span>
            </div>

            {dueTodayActive.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                {dueTodayActive.map((note) => (
                  <TaskRow
                    key={note.id}
                    note={note}
                    classroom={
                      note.classroomId
                        ? classroomMap.get(note.classroomId)
                        : undefined
                    }
                    completedAt={userCompletions[note.id]}
                    selected={selectedNoteId === note.id}
                    onSelect={() => openNoteDetail(note.id)}
                    onToggleComplete={() => toggleComplete(note.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border-subtle bg-surface px-5 py-6 text-center text-sm text-secondary">
                เคลียร์งานวันนี้ครบแล้ว เยี่ยมมาก
              </div>
            )}
          </section>

          {/* Completed Today */}
          {dueTodayDone.length > 0 && (
            <section aria-labelledby="today-done-heading">
              <button
                type="button"
                onClick={() => setShowDoneToday((v) => !v)}
                className="mb-2 flex w-full min-h-[36px] items-center justify-between px-1 text-left"
              >
                <span
                  id="today-done-heading"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary"
                >
                  {showDoneToday ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  ส่งแล้ววันนี้ ({dueTodayDone.length})
                </span>
              </button>

              {showDoneToday && (
                <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface/75">
                  {dueTodayDone.map((note) => (
                    <TaskRow
                      key={note.id}
                      note={note}
                      classroom={
                        note.classroomId
                          ? classroomMap.get(note.classroomId)
                          : undefined
                      }
                      completedAt={userCompletions[note.id]}
                      selected={selectedNoteId === note.id}
                      onSelect={() => openNoteDetail(note.id)}
                      onToggleComplete={() => toggleComplete(note.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-secondary transition-colors hover:bg-subtle hover:text-primary"
        >
          ดูงานย้อนหลังและประวัติทั้งหมด
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
