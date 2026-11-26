"use client";

import React, { useState } from "react";
import {
  CalendarClock,
  Check,
  Edit3,
  FileText,
  Trash2,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import {
  formatRelativeOverdue,
  formatThaiFullDateTime,
  formatThaiTime,
  isAnyOverdue,
  isPastDayOverdue,
} from "@/lib/datetime";
import { SUBJECT_COLOR_STYLES } from "@/types/student-note";

interface NoteDetailPaneProps {
  isModal?: boolean;
  onClose?: () => void;
}

export function NoteDetailPane({
  isModal = false,
  onClose,
}: NoteDetailPaneProps) {
  const {
    notes,
    classrooms,
    userCompletions,
    selectedNoteId,
    setSelectedNoteId,
    toggleComplete,
    openEditSheet,
    deleteNote,
  } = useApp();

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const note = notes.find((n) => n.id === selectedNoteId) ?? null;

  if (!note) {
    if (isModal) return null;
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-subtle text-muted">
          <FileText className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <p className="text-sm font-medium text-primary">
          เลือกรายการงานเพื่อดูรายละเอียด
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          แตะที่งานด้านซ้ายเพื่ออ่านโน้ต แก้ไข หรือติ๊กส่งงานได้ทันที
        </p>
      </div>
    );
  }

  const completedAt = userCompletions[note.id];
  const isDone = Boolean(completedAt);
  const now = new Date();
  const overdue = !isDone && isAnyOverdue(note.dueAt, now);
  const pastDayOverdue = !isDone && isPastDayOverdue(note.dueAt, now);
  const classroom = note.classroomId
    ? classrooms.find((c) => c.id === note.classroomId)
    : undefined;
  const colorStyle = SUBJECT_COLOR_STYLES[note.subjectColor];

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setSelectedNoteId(null);
    }
  };

  const handleDeleteConfirm = () => {
    const res = deleteNote(note.id);
    if (res.ok && onClose) {
      onClose();
    }
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      {/* Top action bar */}
      <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorStyle.pillClass}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${colorStyle.dotClass}`}
            />
            {note.subject}
          </span>
          {classroom ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-secondary">
              <Users className="h-3 w-3" />
              {classroom.name}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-secondary">
              <UserIcon className="h-3 w-3" />
              งานส่วนตัว
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditSheet(note)}
            aria-label="แก้ไขงานนี้"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-subtle hover:text-primary"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(note.id)}
            aria-label="ลบงานนี้"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-overdue-bg hover:text-overdue"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          {isModal && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="ปิดรายละเอียด"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-subtle hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Delete confirmation banner */}
      {confirmDeleteId === note.id && (
        <div className="border-b border-overdue/20 bg-overdue-bg px-5 py-3">
          <p className="text-xs font-medium text-overdue">
            {classroom
              ? "ยืนยันลบงานนี้? งานจะถูกลบออกจากชั้นเรียนสำหรับสมาชิกทุกคน"
              : "ยืนยันลบงานนี้อย่างถาวร?"}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleDeleteConfirm}
              className="min-h-[36px] rounded-lg bg-overdue px-3.5 text-xs font-medium text-white hover:opacity-90"
            >
              ยืนยันลบ
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="min-h-[36px] rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-medium text-primary hover:bg-subtle"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <h2
          className={`text-lg font-semibold leading-snug ${
            isDone ? "text-muted line-through" : "text-primary"
          }`}
        >
          {note.title}
        </h2>

        <div className="mt-4 flex items-center gap-2.5 text-sm">
          <CalendarClock
            className={`h-4 w-4 shrink-0 ${
              overdue ? "text-overdue" : "text-muted"
            }`}
          />
          <span
            className={`tabular-nums ${
              overdue ? "font-medium text-overdue" : "text-secondary"
            }`}
          >
            กำหนดส่ง: {formatThaiFullDateTime(note.dueAt)}
          </span>
        </div>

        {pastDayOverdue && (
          <p className="mt-1.5 pl-6 text-xs font-medium text-overdue">
            {formatRelativeOverdue(note.dueAt, now)}
          </p>
        )}

        <div className="my-5 h-px bg-border-subtle" />

        <div>
          <p className="mb-2 text-xs font-medium text-muted">รายละเอียด / โน้ต</p>
          {note.content ? (
            <p className="whitespace-pre-wrap text-[15px] leading-[1.7] text-primary">
              {note.content}
            </p>
          ) : (
            <p className="text-sm text-muted">ไม่มีรายละเอียดเพิ่มเติม</p>
          )}
        </div>

        <div className="mt-6 rounded-xl bg-canvas p-3.5 text-xs text-secondary">
          <p>
            สร้างโดย <span className="font-medium text-primary">{note.createdByName}</span>
          </p>
          {note.updatedAt !== note.createdAt && (
            <p className="mt-1">
              แก้ไขล่าสุดโดย{" "}
              <span className="font-medium text-primary">{note.updatedByName}</span>
            </p>
          )}
          {classroom && (
            <p className="mt-1 text-muted">
              สมาชิกชั้นเรียนทุกคนสามารถแก้ไขงานนี้ได้ ส่วนสถานะส่งแล้วบันทึกแยกตามบัญชีของคุณ
            </p>
          )}
        </div>
      </div>

      {/* Bottom completion bar */}
      <div className="border-t border-border-subtle p-4">
        <button
          type="button"
          onClick={() => toggleComplete(note.id)}
          className={`flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors ${
            isDone
              ? "border border-done/30 bg-done-bg text-done hover:opacity-90"
              : "bg-ink text-white hover:opacity-90"
          }`}
        >
          <Check className="h-4 w-4" strokeWidth={2.25} />
          {isDone && completedAt
            ? `ส่งแล้ว (${formatThaiTime(completedAt)}) — กดเพื่อยกเลิก`
            : "ติ๊กว่าส่งงานแล้ว"}
        </button>
      </div>
    </div>
  );
}
