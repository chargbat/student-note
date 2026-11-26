"use client";

import React, { useMemo, useState } from "react";
import { History, Plus, Search, X } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { TaskRow } from "@/components/TaskRow";
import {
  formatDueGroupLabel,
  getBangkokDateKey,
  isAnyOverdue,
  isPastDayOverdue,
} from "@/lib/datetime";
import { type NoteItem } from "@/types/student-note";

type StatusFilter = "all" | "done" | "overdue";

export function HistoryView() {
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
  } = useApp();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const now = useMemo(() => new Date(), []);

  const classroomMap = useMemo(
    () => new Map(classrooms.map((c) => [c.id, c])),
    [classrooms]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return notes
      .filter((note) => {
        if (scopeFilter === "personal" && note.classroomId !== null) return false;
        if (
          scopeFilter !== "all" &&
          scopeFilter !== "personal" &&
          note.classroomId !== scopeFilter
        ) {
          return false;
        }

        const isDone = Boolean(userCompletions[note.id]);
        const pastOrOverdue = !isDone && isAnyOverdue(note.dueAt, now);

        if (statusFilter === "done" && !isDone) return false;
        if (statusFilter === "overdue" && !pastOrOverdue) return false;

        // Default "all" in History shows past-day items + completed items
        // (or everything if user actively types a search query)
        if (statusFilter === "all" && !q) {
          const isPast = isPastDayOverdue(note.dueAt, now);
          if (!isDone && !isPast) return false;
        }

        if (q) {
          const haystack =
            `${note.title} ${note.content} ${note.subject}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort(
        (a, b) => new Date(b.dueAt).getTime() - new Date(a.dueAt).getTime()
      );
  }, [notes, scopeFilter, statusFilter, query, userCompletions, now]);

  const grouped = useMemo(() => {
    const groups: Array<{ dateKey: string; label: string; items: NoteItem[] }> =
      [];
    const map = new Map<string, NoteItem[]>();

    for (const note of filtered) {
      const key = getBangkokDateKey(note.dueAt);
      const list = map.get(key) ?? [];
      list.push(note);
      map.set(key, list);
    }

    for (const [dateKey, items] of map.entries()) {
      groups.push({
        dateKey,
        label: formatDueGroupLabel(dateKey, now),
        items,
      });
    }

    return groups;
  }, [filtered, now]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 md:py-8">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold text-primary">
          งานและบันทึกย้อนหลัง
        </h1>
        <p className="mt-1 text-sm text-secondary">
          ทบทวนงานที่ส่งแล้ว งานเก่าจากวันก่อนๆ หรือค้นหาโน้ตทั้งหมด
        </p>
      </header>

      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาชื่องาน, รายละเอียด หรือชื่อวิชา..."
          aria-label="ค้นหางานย้อนหลัง"
          className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface pl-10 pr-10 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="ล้างคำค้นหา"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5" role="group" aria-label="กรองสถานะ">
          {(
            [
              { id: "all", label: "ย้อนหลังทั้งหมด" },
              { id: "done", label: "ส่งแล้ว" },
              { id: "overdue", label: "เลยกำหนด" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-medium transition-colors ${
                statusFilter === item.id
                  ? "border-ink bg-ink text-white"
                  : "border-border-subtle bg-surface text-secondary hover:bg-subtle hover:text-primary"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          aria-label="กรองตามพื้นที่งาน"
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value)}
          className="min-h-[38px] rounded-lg border border-border-subtle bg-surface px-3 text-xs font-medium text-secondary focus:border-focus focus:outline-none"
        >
          <option value="all">ทุกพื้นที่ (ส่วนตัว + ชั้นเรียน)</option>
          <option value="personal">เฉพาะงานส่วนตัว</option>
          {classrooms.map((cls) => (
            <option key={cls.id} value={cls.id}>
              ชั้นเรียน: {cls.name}
            </option>
          ))}
        </select>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-subtle text-muted">
            <History className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-primary">
            {query ? "ไม่พบรายการที่ตรงกับคำค้นหา" : "ยังไม่มีประวัติงานเก่า"}
          </h2>
          <p className="mt-1 text-sm text-secondary">
            {query
              ? "ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองสถานะดูอีกครั้ง"
              : "เมื่อคุณจดบันทึกและส่งงานในแต่ละวัน ประวัติจะถูกเก็บไว้ที่นี่"}
          </p>
          {!query && (
            <button
              type="button"
              onClick={() => openCreateSheet(null)}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              เริ่มจดงานแรก
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.dateKey}>
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold text-secondary">
                  {group.label}
                </h2>
                <span className="text-xs tabular-nums text-muted">
                  {group.items.length} รายการ
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                {group.items.map((note) => (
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
          ))}
        </div>
      )}
    </div>
  );
}
