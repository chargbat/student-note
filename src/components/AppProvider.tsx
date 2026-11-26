"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { studentNoteRepo } from "@/lib/storage";
import {
  type AppState,
  type Classroom,
  type NoteInput,
  type NoteItem,
  type RepoResult,
  type User,
} from "@/types/student-note";

export type AppTab = "today" | "classrooms" | "history" | "profile";

export type ScopeFilter = "all" | "personal" | string; // string = classroomId

interface ToastMessage {
  id: number;
  text: string;
  tone: "neutral" | "error" | "success";
}

interface AppContextValue {
  hydrated: boolean;
  user: User | null;
  demoUsers: User[];
  classrooms: Classroom[];
  notes: NoteItem[];
  userCompletions: Record<string, string>;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  scopeFilter: ScopeFilter;
  setScopeFilter: (scope: ScopeFilter) => void;
  selectedClassroomId: string | null;
  setSelectedClassroomId: (id: string | null) => void;
  selectedNoteId: string | null;
  setSelectedNoteId: (id: string | null) => void;
  detailModalOpen: boolean;
  openNoteDetail: (id: string) => void;
  closeNoteDetail: () => void;
  quickSheetOpen: boolean;
  quickSheetDefaultClassroomId: string | null;
  editingNote: NoteItem | null;
  openCreateSheet: (defaultClassroomId?: string | null) => void;
  openEditSheet: (note: NoteItem) => void;
  closeQuickSheet: () => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  // Auth
  loginWithEmail: (input: { email: string; password: string }) => RepoResult<AppState>;
  registerWithEmail: (input: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => RepoResult<AppState>;
  loginWithGoogleExisting: (userId: string) => RepoResult<AppState>;
  loginWithGoogleNew: (input: { name: string; email: string }) => RepoResult<AppState>;
  switchAccount: (userId: string) => void;
  logout: () => void;
  resetDemoData: () => void;
  // Notes
  createNote: (input: NoteInput) => RepoResult<{ state: AppState; note: NoteItem }>;
  updateNote: (
    noteId: string,
    input: NoteInput
  ) => RepoResult<{ state: AppState; note: NoteItem }>;
  deleteNote: (noteId: string) => RepoResult<AppState>;
  toggleComplete: (noteId: string) => void;
  // Classrooms
  createClassroom: (input: {
    name: string;
    description?: string;
  }) => RepoResult<{ state: AppState; classroom: Classroom }>;
  joinClassroomByCode: (
    code: string
  ) => RepoResult<{ state: AppState; classroom: Classroom }>;
  leaveClassroom: (classroomId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const subscribeNoop = () => () => {};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [state, setState] = useState<AppState>(() =>
    studentNoteRepo.loadState()
  );
  const [activeTab, setActiveTab] = useState<AppTab>("today");
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("all");
  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(
    null
  );
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [quickSheetOpen, setQuickSheetOpen] = useState(false);
  const [quickSheetDefaultClassroomId, setQuickSheetDefaultClassroomId] =
    useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "neutral") => {
      const id = Date.now();
      setToast({ id, text, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3200);
    },
    []
  );

  const user = useMemo(
    () => (hydrated ? studentNoteRepo.getSessionUser(state) : null),
    [hydrated, state]
  );

  const demoUsers = useMemo(
    () => (hydrated ? studentNoteRepo.listDemoUsers(state) : []),
    [hydrated, state]
  );

  const classrooms = useMemo(
    () => (user ? studentNoteRepo.getUserClassrooms(user.id, state) : []),
    [user, state]
  );

  const notes = useMemo(
    () => (user ? studentNoteRepo.getVisibleNotes(user.id, state) : []),
    [user, state]
  );

  const userCompletions = useMemo(
    () => (user ? state.completions[user.id] ?? {} : {}),
    [user, state.completions]
  );

  const openNoteDetail = useCallback((id: string) => {
    setSelectedNoteId(id);
    setDetailModalOpen(true);
  }, []);

  const closeNoteDetail = useCallback(() => {
    setDetailModalOpen(false);
  }, []);

  const openCreateSheet = useCallback(
    (defaultClassroomId: string | null = null) => {
      setEditingNote(null);
      setQuickSheetDefaultClassroomId(defaultClassroomId);
      setQuickSheetOpen(true);
    },
    []
  );

  const openEditSheet = useCallback((note: NoteItem) => {
    setEditingNote(note);
    setQuickSheetDefaultClassroomId(note.classroomId);
    setQuickSheetOpen(true);
  }, []);

  const closeQuickSheet = useCallback(() => {
    setQuickSheetOpen(false);
    setEditingNote(null);
  }, []);

  const loginWithEmail = useCallback(
    (input: { email: string; password: string }) => {
      const res = studentNoteRepo.loginWithEmail(input);
      if (res.ok) {
        setState(res.data);
        setSelectedNoteId(null);
        setActiveTab("today");
      }
      return res;
    },
    []
  );

  const registerWithEmail = useCallback(
    (input: {
      name: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) => {
      const res = studentNoteRepo.registerWithEmail(input);
      if (res.ok) {
        setState(res.data);
        setSelectedNoteId(null);
        setActiveTab("today");
      }
      return res;
    },
    []
  );

  const loginWithGoogleExisting = useCallback((userId: string) => {
    const res = studentNoteRepo.loginWithGoogleExisting(userId);
    if (res.ok) {
      setState(res.data);
      setSelectedNoteId(null);
      setActiveTab("today");
    }
    return res;
  }, []);

  const loginWithGoogleNew = useCallback(
    (input: { name: string; email: string }) => {
      const res = studentNoteRepo.loginWithGoogleNew(input);
      if (res.ok) {
        setState(res.data);
        setSelectedNoteId(null);
        setActiveTab("today");
      }
      return res;
    },
    []
  );

  const switchAccount = useCallback(
    (userId: string) => {
      const res = studentNoteRepo.switchAccount(userId);
      if (res.ok) {
        setState(res.data);
        setSelectedNoteId(null);
        setDetailModalOpen(false);
        setScopeFilter("all");
        setSelectedClassroomId(null);
        const switched = res.data.users.find((u) => u.id === userId);
        showToast(
          switched ? `สลับเป็นบัญชี ${switched.name} แล้ว` : "สลับบัญชีแล้ว",
          "success"
        );
      } else {
        showToast(res.error, "error");
      }
    },
    [showToast]
  );

  const logout = useCallback(() => {
    const res = studentNoteRepo.logout();
    if (res.ok) {
      setState(res.data);
      setSelectedNoteId(null);
      setDetailModalOpen(false);
      setScopeFilter("all");
      setSelectedClassroomId(null);
      setActiveTab("today");
    }
  }, []);

  const resetDemoData = useCallback(() => {
    const next = studentNoteRepo.resetDemoData();
    setState(next);
    setSelectedNoteId(null);
    setScopeFilter("all");
    showToast("รีเซ็ตข้อมูลตัวอย่างเรียบร้อยแล้ว", "success");
  }, [showToast]);

  const createNote = useCallback(
    (input: NoteInput) => {
      if (!user) {
        return { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" } as const;
      }
      const res = studentNoteRepo.createNote(user.id, input);
      if (res.ok) {
        setState(res.data.state);
        setSelectedNoteId(res.data.note.id);
        showToast("บันทึกงานเรียบร้อยแล้ว", "success");
      }
      return res;
    },
    [user, showToast]
  );

  const updateNote = useCallback(
    (noteId: string, input: NoteInput) => {
      if (!user) {
        return { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" } as const;
      }
      const res = studentNoteRepo.updateNote(user.id, noteId, input);
      if (res.ok) {
        setState(res.data.state);
        showToast("อัปเดตงานเรียบร้อยแล้ว", "success");
      }
      return res;
    },
    [user, showToast]
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      if (!user) {
        return { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" } as const;
      }
      const res = studentNoteRepo.deleteNote(user.id, noteId);
      if (res.ok) {
        setState(res.data);
        setSelectedNoteId((curr) => (curr === noteId ? null : curr));
        showToast("ลบงานเรียบร้อยแล้ว", "neutral");
      } else {
        showToast(res.error, "error");
      }
      return res;
    },
    [user, showToast]
  );

  const toggleComplete = useCallback(
    (noteId: string) => {
      if (!user) return;
      const wasDone = Boolean(state.completions[user.id]?.[noteId]);
      const res = studentNoteRepo.toggleComplete(user.id, noteId);
      if (res.ok) {
        setState(res.data);
        showToast(
          wasDone ? "เปลี่ยนเป็นยังไม่ส่งแล้ว" : "ติ๊กส่งงานเรียบร้อยแล้ว",
          wasDone ? "neutral" : "success"
        );
      } else {
        showToast(res.error, "error");
      }
    },
    [user, state.completions, showToast]
  );

  const createClassroom = useCallback(
    (input: { name: string; description?: string }) => {
      if (!user) {
        return { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" } as const;
      }
      const res = studentNoteRepo.createClassroom(user.id, input);
      if (res.ok) {
        setState(res.data.state);
        setSelectedClassroomId(res.data.classroom.id);
        showToast(
          `สร้างชั้นเรียนสำเร็จ (รหัส: ${res.data.classroom.joinCode})`,
          "success"
        );
      }
      return res;
    },
    [user, showToast]
  );

  const joinClassroomByCode = useCallback(
    (code: string) => {
      if (!user) {
        return { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" } as const;
      }
      const res = studentNoteRepo.joinClassroomByCode(user.id, code);
      if (res.ok) {
        setState(res.data.state);
        setSelectedClassroomId(res.data.classroom.id);
        showToast(
          `เข้าชั้นเรียน "${res.data.classroom.name}" แล้ว`,
          "success"
        );
      }
      return res;
    },
    [user, showToast]
  );

  const leaveClassroom = useCallback(
    (classroomId: string) => {
      if (!user) return;
      const res = studentNoteRepo.leaveClassroom(user.id, classroomId);
      if (res.ok) {
        setState(res.data);
        setSelectedClassroomId((curr) => (curr === classroomId ? null : curr));
        setScopeFilter((curr) => (curr === classroomId ? "all" : curr));
        showToast("ออกจากชั้นเรียนแล้ว", "neutral");
      } else {
        showToast(res.error, "error");
      }
    },
    [user, showToast]
  );

  const value: AppContextValue = {
    hydrated,
    user,
    demoUsers,
    classrooms,
    notes,
    userCompletions,
    activeTab,
    setActiveTab,
    scopeFilter,
    setScopeFilter,
    selectedClassroomId,
    setSelectedClassroomId,
    selectedNoteId,
    setSelectedNoteId,
    detailModalOpen,
    openNoteDetail,
    closeNoteDetail,
    quickSheetOpen,
    quickSheetDefaultClassroomId,
    editingNote,
    openCreateSheet,
    openEditSheet,
    closeQuickSheet,
    toast,
    showToast,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogleExisting,
    loginWithGoogleNew,
    switchAccount,
    logout,
    resetDemoData,
    createNote,
    updateNote,
    deleteNote,
    toggleComplete,
    createClassroom,
    joinClassroomByCode,
    leaveClassroom,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
