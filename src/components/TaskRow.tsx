"use client";

import React from "react";
import { Check, Users } from "lucide-react";
import {
  formatRelativeOverdue,
  formatThaiShortDate,
  formatThaiTime,
  isDueToday,
  isPastDayOverdue,
  isTodayTimePassed,
} from "@/lib/datetime";
import {
  type Classroom,
  type NoteItem,
  SUBJECT_COLOR_STYLES,
} from "@/types/student-note";

interface TaskRowProps {
  note: NoteItem;
  classroom?: Classroom;
  completedAt?: string;
  selected?: boolean;
  showFullDate?: boolean;
  onSelect: () => void;
  onToggleComplete: () => void;
}

export function TaskRow({
  note,
  classroom,
  completedAt,
  selected = false,
  showFullDate = false,
  onSelect,
  onToggleComplete,
}: TaskRowProps) {
  const isDone = Boolean(completedAt);
  const now = new Date();
  const pastDayOverdue = !isDone && isPastDayOverdue(note.dueAt, now);
  const todayPassed = !isDone && isTodayTimePassed(note.dueAt, now);
  const dueToday = isDueToday(note.dueAt, now);
  const colorStyle = SUBJECT_COLOR_STYLES[note.subjectColor];

  return (
    <div
      className={`group flex items-start gap-2 border-b border-border-subtle px-2 py-2.5 transition-colors sm:px-3 ${
        selected
          ? "bg-subtle/90"
          : "hover:bg-subtle/45"
      }`}
    >
      {/* 44x44 touch target around visual 20px checkbox */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleComplete();
        }}
        aria-label={
          isDone
            ? `ยกเลิกสถานะส่งแล้วของ "${note.title}"`
            : `ติ๊กว่าส่งงาน "${note.title}" แล้ว`
        }
        aria-pressed={isDone}
        className="-mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-subtle"
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
            isDone
              ? "border-done bg-done text-white"
              : pastDayOverdue
              ? "border-overdue/70 bg-surface group-hover:border-overdue"
              : "border-border-strong bg-surface group-hover:border-primary"
          }`}
        >
          {isDone && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
        </span>
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-h-[44px] min-w-0 flex-1 flex-col items-start justify-center py-0.5 text-left"
      >
        <div className="flex w-full items-baseline justify-between gap-3">
          <span
            className={`text-[15px] font-medium leading-[1.45] ${
              isDone
                ? "text-muted line-through decoration-border-strong"
                : "text-primary"
            }`}
          >
            {note.title}
          </span>

          <span
            className={`shrink-0 text-xs font-medium tabular-nums ${
              isDone
                ? "text-muted"
                : pastDayOverdue || todayPassed
                ? "text-overdue"
                : "text-secondary"
            }`}
          >
            {showFullDate || !dueToday
              ? `${formatThaiShortDate(note.dueAt)} · ${formatThaiTime(note.dueAt)}`
              : formatThaiTime(note.dueAt)}
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1.5 text-secondary">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${colorStyle.dotClass}`}
              aria-hidden="true"
            />
            {note.subject}
          </span>

          {classroom && (
            <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-secondary">
              <Users className="h-3 w-3" />
              {classroom.name}
            </span>
          )}

          {pastDayOverdue && (
            <span className="font-medium text-overdue">
              {formatRelativeOverdue(note.dueAt, now)}
            </span>
          )}

          {todayPassed && (
            <span className="font-medium text-overdue">เลยเวลาแล้ว</span>
          )}

          {isDone && (
            <span className="font-medium text-done">ส่งแล้ว</span>
          )}
        </div>
      </button>
    </div>
  );
}
