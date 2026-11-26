"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import {
  getBangkokDateKey,
  getQuickDeadlinePresets,
  utcIsoToBangkokParts,
} from "@/lib/datetime";
import {
  type Classroom,
  type NoteItem,
  SUBJECT_COLOR_STYLES,
  SUBJECT_PRESETS,
  type SubjectColor,
} from "@/types/student-note";

interface QuickNoteFormProps {
  editingNote: NoteItem | null;
  defaultClassroomId: string | null;
  classrooms: Classroom[];
  onClose: () => void;
}

function QuickNoteForm({
  editingNote,
  defaultClassroomId,
  classrooms,
  onClose,
}: QuickNoteFormProps) {
  const { createNote, updateNote } = useApp();
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const initialParts = editingNote
    ? utcIsoToBangkokParts(editingNote.dueAt)
    : { date: getBangkokDateKey(new Date()), time: "16:30" };

  const [title, setTitle] = useState(editingNote?.title ?? "");
  const [content, setContent] = useState(editingNote?.content ?? "");
  const [subject, setSubject] = useState(editingNote?.subject ?? "ทั่วไป");
  const [subjectColor, setSubjectColor] = useState<SubjectColor>(
    editingNote?.subjectColor ?? "slate"
  );
  const [classroomId, setClassroomId] = useState<string | null>(
    editingNote ? editingNote.classroomId : defaultClassroomId
  );
  const [dueDate, setDueDate] = useState(initialParts.date);
  const [dueTime, setDueTime] = useState(initialParts.time);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const quickPresets = getQuickDeadlinePresets();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);

    const payload = {
      title,
      content,
      subject: subject.trim() || "ทั่วไป",
      subjectColor,
      classroomId,
      dueDate,
      dueTime,
    };

    const res = editingNote
      ? updateNote(editingNote.id, payload)
      : createNote(payload);

    if (!res.ok) {
      setErrors(res.fieldErrors ?? {});
      if (!res.fieldErrors || Object.keys(res.fieldErrors).length === 0) {
        setFormError(res.error);
      }
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-note-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-border-subtle bg-surface sm:max-w-lg sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-subtle bg-surface px-5 py-4">
          <h2 id="quick-note-title" className="text-base font-semibold text-primary">
            {editingNote ? "แก้ไขงาน" : "จดงานใหม่"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-subtle hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          <div>
            <label
              htmlFor="note-title-input"
              className="mb-1.5 block text-sm font-medium text-primary"
            >
              หัวข้องาน <span className="text-overdue">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="note-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น แบบฝึกหัดคณิต หน้า 42 ข้อ 1–10"
              aria-invalid={Boolean(errors.title)}
              className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-[15px] text-primary placeholder:text-muted focus:border-focus focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1.5 text-xs text-overdue">{errors.title}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="note-scope-select"
              className="mb-1.5 block text-sm font-medium text-primary"
            >
              บันทึกไว้ที่
            </label>
            <select
              id="note-scope-select"
              value={classroomId ?? ""}
              onChange={(e) =>
                setClassroomId(e.target.value ? e.target.value : null)
              }
              className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary focus:border-focus focus:outline-none"
            >
              <option value="">งานส่วนตัว (เห็นเฉพาะฉัน)</option>
              {classrooms.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  ชั้นเรียน: {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-sm font-medium text-primary">
                วันและเวลาส่ง <span className="text-overdue">*</span>
              </span>
              <span className="text-xs text-muted">เวลาประเทศไทย</span>
            </div>

            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {quickPresets.map((preset) => {
                const active =
                  dueDate === preset.date && dueTime === preset.time;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setDueDate(preset.date);
                      setDueTime(preset.time);
                    }}
                    className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-focus bg-focus/10 text-focus"
                        : "border-border-subtle bg-canvas text-secondary hover:bg-subtle hover:text-primary"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="note-due-date" className="sr-only">
                  วันที่ส่ง
                </label>
                <input
                  id="note-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3 text-sm tabular-nums text-primary focus:border-focus focus:outline-none"
                />
                {errors.dueDate && (
                  <p className="mt-1 text-xs text-overdue">{errors.dueDate}</p>
                )}
              </div>
              <div>
                <label htmlFor="note-due-time" className="sr-only">
                  เวลาส่ง
                </label>
                <input
                  id="note-due-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3 text-sm tabular-nums text-primary focus:border-focus focus:outline-none"
                />
                {errors.dueTime && (
                  <p className="mt-1 text-xs text-overdue">{errors.dueTime}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-primary">
              วิชาและสีแท็ก
            </span>
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {SUBJECT_PRESETS.map((preset) => {
                const active = subject === preset.name;
                const style = SUBJECT_COLOR_STYLES[preset.color];
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setSubject(preset.name);
                      setSubjectColor(preset.color);
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary bg-subtle text-primary"
                        : "border-border-subtle bg-surface text-secondary hover:bg-subtle"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${style.dotClass}`}
                    />
                    {preset.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                aria-label="กำหนดชื่อวิชาเอง"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="พิมพ์ชื่อวิชา..."
                className="min-h-[40px] flex-1 rounded-xl border border-border-strong bg-surface px-3 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
              />
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="สีแท็กวิชา">
                {(Object.keys(SUBJECT_COLOR_STYLES) as SubjectColor[]).map(
                  (colorKey) => {
                    const style = SUBJECT_COLOR_STYLES[colorKey];
                    const selected = subjectColor === colorKey;
                    return (
                      <button
                        key={colorKey}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`สี${style.label}`}
                        onClick={() => setSubjectColor(colorKey)}
                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform ${
                          selected
                            ? "scale-110 border-primary ring-2 ring-focus/30"
                            : "border-transparent hover:scale-105"
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full ${style.swatchClass}`}
                        />
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="note-content-input"
              className="mb-1.5 block text-sm font-medium text-primary"
            >
              รายละเอียด / โน้ตเพิ่มเติม
            </label>
            <textarea
              id="note-content-input"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="จดสิ่งที่อาจารย์ย้ำ หน้าหนังสือ หรือจุดส่งงาน..."
              className="w-full rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-primary placeholder:text-muted focus:border-focus focus:outline-none"
            />
          </div>

          {formError && (
            <p className="rounded-lg bg-overdue-bg px-3 py-2 text-xs text-overdue">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-border-strong bg-surface px-4 text-sm font-medium text-primary hover:bg-subtle"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-ink px-5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              {editingNote ? "บันทึกการแก้ไข" : "บันทึกงาน"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function QuickNoteSheet() {
  const {
    quickSheetOpen,
    quickSheetDefaultClassroomId,
    editingNote,
    closeQuickSheet,
    classrooms,
  } = useApp();

  if (!quickSheetOpen) return null;

  const formKey = editingNote
    ? `edit-${editingNote.id}-${editingNote.updatedAt}`
    : `new-${quickSheetDefaultClassroomId ?? "personal"}`;

  return (
    <QuickNoteForm
      key={formKey}
      editingNote={editingNote}
      defaultClassroomId={quickSheetDefaultClassroomId}
      classrooms={classrooms}
      onClose={closeQuickSheet}
    />
  );
}
