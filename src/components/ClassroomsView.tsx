"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  LogOut,
  Plus,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { TaskRow } from "@/components/TaskRow";

export function ClassroomsView() {
  const {
    classrooms,
    notes,
    userCompletions,
    selectedClassroomId,
    setSelectedClassroomId,
    selectedNoteId,
    openNoteDetail,
    toggleComplete,
    openCreateSheet,
    createClassroom,
    joinClassroomByCode,
    leaveClassroom,
    showToast,
  } = useApp();

  const [panelMode, setPanelMode] = useState<"none" | "create" | "join">("none");

  // Create classroom form
  const [clsName, setClsName] = useState("");
  const [clsDesc, setClsDesc] = useState("");
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  // Join classroom form
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmLeaveId, setConfirmLeaveId] = useState<string | null>(null);

  const activeClassroom = useMemo(() => {
    if (selectedClassroomId) {
      const found = classrooms.find((c) => c.id === selectedClassroomId);
      if (found) return found;
    }
    return classrooms[0] ?? null;
  }, [classrooms, selectedClassroomId]);

  const activeClassroomNotes = useMemo(() => {
    if (!activeClassroom) return { active: [], done: [] };
    const list = notes
      .filter((n) => n.classroomId === activeClassroom.id)
      .sort(
        (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
      );
    return {
      active: list.filter((n) => !userCompletions[n.id]),
      done: list.filter((n) => Boolean(userCompletions[n.id])),
    };
  }, [activeClassroom, notes, userCompletions]);

  const handleCopyCode = async (classroomId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(classroomId);
      showToast(`คัดลอกรหัสชั้นเรียน ${code} แล้ว`, "success");
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === classroomId ? null : curr));
      }, 2000);
    } catch {
      showToast(`รหัสชั้นเรียนคือ ${code}`, "neutral");
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErrors({});
    const res = createClassroom({ name: clsName, description: clsDesc });
    if (!res.ok) {
      setCreateErrors(res.fieldErrors ?? {});
      return;
    }
    setClsName("");
    setClsDesc("");
    setPanelMode("none");
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    const res = joinClassroomByCode(joinCode);
    if (!res.ok) {
      setJoinError(res.fieldErrors?.code ?? res.error);
      return;
    }
    setJoinCode("");
    setPanelMode("none");
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 md:py-8">
      {/* Header + Actions */}
      <header className="mb-5 space-y-3">
        <div>
          <h1 className="text-2xl font-semibold text-primary">ชั้นเรียน</h1>
          <p className="mt-0.5 text-sm text-secondary">
            สร้างห้องหรือใส่รหัสเพื่อรวมงานของห้องไว้ที่เดียว
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setPanelMode((m) => (m === "join" ? "none" : "join"))
            }
            className={`inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-medium transition-colors ${
              panelMode === "join"
                ? "border-focus bg-focus/10 text-focus"
                : "border-border-strong bg-surface text-primary hover:bg-subtle"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5 shrink-0" />
            ใส่รหัสเข้าชั้นเรียน
          </button>
          <button
            type="button"
            onClick={() =>
              setPanelMode((m) => (m === "create" ? "none" : "create"))
            }
            className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-ink px-3.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            สร้างชั้นเรียน
          </button>
        </div>
      </header>

      {/* Join by Code Inline Panel */}
      {panelMode === "join" && (
        <section className="mb-6 rounded-2xl border border-border-strong bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-primary">
              เข้าร่วมชั้นเรียนด้วยรหัส
            </h2>
            <button
              type="button"
              onClick={() => {
                setPanelMode("none");
                setJoinError(null);
              }}
              aria-label="ปิดฟอร์มใส่รหัส"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleJoinSubmit} noValidate className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="กรอกรหัส 6 ตัว เช่น M52SCI"
                maxLength={8}
                aria-label="รหัสชั้นเรียน"
                className="min-h-[44px] flex-1 rounded-xl border border-border-strong bg-canvas px-3.5 font-display text-sm font-semibold uppercase tabular-nums text-primary placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-muted focus:border-focus focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-ink px-5 text-sm font-medium text-white hover:opacity-90"
              >
                เข้าร่วม
              </button>
            </div>
            {joinError && (
              <p className="text-xs text-overdue">{joinError}</p>
            )}
            <p className="text-xs text-muted">
              ลองทดสอบด้วยรหัสห้องตัวอย่าง <span className="font-semibold text-secondary tabular-nums">M52SCI</span> (ม.5/2 ห้องวิทย์-คณิต)
            </p>
          </form>
        </section>
      )}

      {/* Create Classroom Inline Panel */}
      {panelMode === "create" && (
        <section className="mb-6 rounded-2xl border border-border-strong bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-primary">
              สร้างชั้นเรียนใหม่
            </h2>
            <button
              type="button"
              onClick={() => {
                setPanelMode("none");
                setCreateErrors({});
              }}
              aria-label="ปิดฟอร์มสร้างชั้นเรียน"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleCreateSubmit} noValidate className="space-y-3.5">
            <div>
              <label
                htmlFor="cls-name-input"
                className="mb-1.5 block text-xs font-medium text-primary"
              >
                ชื่อชั้นเรียน <span className="text-overdue">*</span>
              </label>
              <input
                id="cls-name-input"
                type="text"
                value={clsName}
                onChange={(e) => setClsName(e.target.value)}
                placeholder="เช่น ม.4/3 ศิลป์-คำนวณ หรือ ชุมนุมหุ่นยนต์"
                className="w-full min-h-[44px] rounded-xl border border-border-strong bg-canvas px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
              />
              {createErrors.name && (
                <p className="mt-1 text-xs text-overdue">{createErrors.name}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="cls-desc-input"
                className="mb-1.5 block text-xs font-medium text-primary"
              >
                คำอธิบายเพิ่มเติม (ถ้ามี)
              </label>
              <input
                id="cls-desc-input"
                type="text"
                value={clsDesc}
                onChange={(e) => setClsDesc(e.target.value)}
                placeholder="เช่น รวมการบ้านและนัดสอบย่อยของห้อง"
                className="w-full min-h-[44px] rounded-xl border border-border-strong bg-canvas px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPanelMode("none")}
                className="min-h-[42px] rounded-xl border border-border-strong px-4 text-xs font-medium text-primary hover:bg-subtle"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-ink px-4 text-xs font-medium text-white hover:opacity-90"
              >
                สร้างและรับรหัสห้อง
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Classroom Switcher Chips */}
      {classrooms.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-subtle text-muted">
            <Users className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-primary">
            คุณยังไม่ได้อยู่ในชั้นเรียนใด
          </h2>
          <p className="mt-1 text-sm text-secondary">
            สร้างชั้นเรียนใหม่เพื่อรับรหัสไปแชร์ให้เพื่อน หรือนำรหัสจากเพื่อนมากรอกเข้าร่วมได้เลย
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {classrooms.length > 1 && (
            <div
              className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
              role="tablist"
              aria-label="เลือกชั้นเรียน"
            >
              {classrooms.map((cls) => {
                const active = activeClassroom?.id === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedClassroomId(cls.id)}
                    className={`min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-border-subtle bg-surface text-secondary hover:bg-subtle hover:text-primary"
                    }`}
                  >
                    {cls.name}
                  </button>
                );
              })}
            </div>
          )}

          {activeClassroom && (
            <>
              {/* Active Classroom Info Card */}
              <section className="rounded-2xl border border-border-subtle bg-surface p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-primary">
                      {activeClassroom.name}
                    </h2>
                    {activeClassroom.description && (
                      <p className="mt-1 text-sm text-secondary">
                        {activeClassroom.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted tabular-nums">
                      สมาชิก {activeClassroom.memberIds.length} คน · ทุกคนในห้องมีสิทธิ์เพิ่มและแก้ไขงาน
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyCode(
                          activeClassroom.id,
                          activeClassroom.joinCode
                        )
                      }
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-border-strong bg-canvas px-3.5 text-xs font-semibold tabular-nums text-primary transition-colors hover:bg-subtle"
                    >
                      <span>รหัส: {activeClassroom.joinCode}</span>
                      {copiedId === activeClassroom.id ? (
                        <Check className="h-3.5 w-3.5 text-done" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-muted" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                  <button
                    type="button"
                    onClick={() => openCreateSheet(activeClassroom.id)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-ink px-4 text-xs font-medium text-white hover:opacity-90"
                  >
                    <Plus className="h-4 w-4" />
                    เพิ่มงานในห้องนี้
                  </button>

                  {confirmLeaveId === activeClassroom.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-overdue">ยืนยันออกจากห้อง?</span>
                      <button
                        type="button"
                        onClick={() => {
                          leaveClassroom(activeClassroom.id);
                          setConfirmLeaveId(null);
                        }}
                        className="min-h-[34px] rounded-lg bg-overdue px-3 text-xs font-medium text-white"
                      >
                        ออกเลย
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmLeaveId(null)}
                        className="min-h-[34px] rounded-lg border border-border-strong px-3 text-xs font-medium text-primary"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmLeaveId(activeClassroom.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-muted transition-colors hover:bg-overdue-bg hover:text-overdue"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      ออกจากชั้นเรียน
                    </button>
                  )}
                </div>
              </section>

              {/* Classroom Tasks */}
              <section>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h3 className="text-sm font-semibold text-primary">
                    งานทั้งหมดในชั้นเรียน
                  </h3>
                  <span className="text-xs tabular-nums text-muted">
                    ค้าง/รอส่ง {activeClassroomNotes.active.length} · ส่งแล้ว{" "}
                    {activeClassroomNotes.done.length}
                  </span>
                </div>

                {activeClassroomNotes.active.length === 0 &&
                activeClassroomNotes.done.length === 0 ? (
                  <div className="rounded-2xl border border-border-subtle bg-surface px-5 py-8 text-center text-sm text-secondary">
                    ยังไม่มีงานในชั้นเรียนนี้ กดปุ่ม &ldquo;เพิ่มงานในห้องนี้&rdquo; เพื่อเริ่มจดได้เลย
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeClassroomNotes.active.length > 0 && (
                      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                        {activeClassroomNotes.active.map((note) => (
                          <TaskRow
                            key={note.id}
                            note={note}
                            completedAt={userCompletions[note.id]}
                            selected={selectedNoteId === note.id}
                            showFullDate
                            onSelect={() => openNoteDetail(note.id)}
                            onToggleComplete={() => toggleComplete(note.id)}
                          />
                        ))}
                      </div>
                    )}

                    {activeClassroomNotes.done.length > 0 && (
                      <div>
                        <p className="mb-2 px-1 text-xs font-medium text-muted">
                          งานที่คุณติ๊กส่งแล้ว ({activeClassroomNotes.done.length})
                        </p>
                        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface/75">
                          {activeClassroomNotes.done.map((note) => (
                            <TaskRow
                              key={note.id}
                              note={note}
                              completedAt={userCompletions[note.id]}
                              selected={selectedNoteId === note.id}
                              showFullDate
                              onSelect={() => openNoteDetail(note.id)}
                              onToggleComplete={() => toggleComplete(note.id)}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
