import {
  addBangkokDays,
  bangkokDateTimeToUtcIso,
  getBangkokDateKey,
} from "@/lib/datetime";
import {
  type AppState,
  type Classroom,
  ClassroomInputSchema,
  GoogleDemoCreateSchema,
  JoinCodeSchema,
  LoginEmailSchema,
  type NoteInput,
  NoteInputSchema,
  type NoteItem,
  RegisterEmailSchema,
  type RepoResult,
  type User,
} from "@/types/student-note";

const STORAGE_KEY = "student_note_v1_state";
const JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function generateJoinCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    let code = "";
    for (let i = 0; i < 6; i += 1) {
      const idx = Math.floor(Math.random() * JOIN_CODE_ALPHABET.length);
      code += JOIN_CODE_ALPHABET.charAt(idx);
    }
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return `CLS${Date.now().toString().slice(-3)}`;
}

export function createInitialSeedState(now: Date = new Date()): AppState {
  const todayKey = getBangkokDateKey(now);
  const twoDaysAgoKey = addBangkokDays(todayKey, -2);
  const yesterdayKey = addBangkokDays(todayKey, -1);
  const fourDaysAgoKey = addBangkokDays(todayKey, -4);
  const tomorrowKey = addBangkokDays(todayKey, 1);

  const mintra: User = {
    id: "user_mintra",
    name: "มินตรา สุขใจ",
    email: "mintra@student.ac.th",
    authProvider: "google",
    createdAt: bangkokDateTimeToUtcIso(fourDaysAgoKey, "08:00"),
  };

  const phum: User = {
    id: "user_phum",
    name: "ภูมิ ใจดี",
    email: "phum@student.ac.th",
    password: "password123",
    authProvider: "email",
    createdAt: bangkokDateTimeToUtcIso(fourDaysAgoKey, "08:15"),
  };

  const classroom: Classroom = {
    id: "cls_m52_sci",
    name: "ม.5/2 ห้องวิทย์-คณิต",
    description: "รวมการบ้านและกำหนดส่งงานของห้อง ม.5/2 ช่วยกันอัปเดตได้ทุกคน",
    joinCode: "M52SCI",
    createdBy: mintra.id,
    memberIds: [mintra.id, phum.id],
    createdAt: bangkokDateTimeToUtcIso(fourDaysAgoKey, "09:00"),
  };

  const notes: NoteItem[] = [
    {
      id: "note_1",
      ownerId: mintra.id,
      classroomId: classroom.id,
      title: "สรุปบทที่ 4 พันธุศาสตร์ (ส่งสมุดหน้าห้องพักครู)",
      content:
        "เขียนแผนผังกฏของเมนเดล + ทำแบบฝึกหัดท้ายบทข้อ 1–5 ใส่สมุดเล่มสีเขียว ส่งก่อนเข้าแถว",
      subject: "วิทยาศาสตร์",
      subjectColor: "teal",
      dueAt: bangkokDateTimeToUtcIso(twoDaysAgoKey, "08:30"),
      createdBy: mintra.id,
      createdByName: mintra.name,
      updatedBy: mintra.id,
      updatedByName: mintra.name,
      createdAt: bangkokDateTimeToUtcIso(fourDaysAgoKey, "14:00"),
      updatedAt: bangkokDateTimeToUtcIso(fourDaysAgoKey, "14:00"),
    },
    {
      id: "note_2",
      ownerId: phum.id,
      classroomId: classroom.id,
      title: "แบบฝึกหัดตรีโกณมิติ หน้า 42 ข้อ 1–10",
      content:
        "อาจารย์แจ้งในคาบว่าให้แสดงวิธีทำละเอียดทุกข้อ อย่าลืมวาดรูปสามเหลี่ยมประกอบ",
      subject: "คณิตศาสตร์",
      subjectColor: "blue",
      dueAt: bangkokDateTimeToUtcIso(todayKey, "16:30"),
      createdBy: phum.id,
      createdByName: phum.name,
      updatedBy: phum.id,
      updatedByName: phum.name,
      createdAt: bangkokDateTimeToUtcIso(yesterdayKey, "15:20"),
      updatedAt: bangkokDateTimeToUtcIso(yesterdayKey, "15:20"),
    },
    {
      id: "note_3",
      ownerId: mintra.id,
      classroomId: null,
      title: "ท่องศัพท์ภาษาอังกฤษ Unit 5 (20 คำ)",
      content:
        "เตรียมสอบเก็บคะแนนต้นคาบ 3 เน้นคำกริยาที่ไม่เปลี่ยนรูปและตัวอย่างประโยค",
      subject: "ภาษาอังกฤษ",
      subjectColor: "indigo",
      dueAt: bangkokDateTimeToUtcIso(todayKey, "20:00"),
      createdBy: mintra.id,
      createdByName: mintra.name,
      updatedBy: mintra.id,
      updatedByName: mintra.name,
      createdAt: bangkokDateTimeToUtcIso(yesterdayKey, "19:00"),
      updatedAt: bangkokDateTimeToUtcIso(yesterdayKey, "19:00"),
    },
    {
      id: "note_4",
      ownerId: phum.id,
      classroomId: null,
      title: "เตรียมสไลด์โครงงานคอมพิวเตอร์",
      content: "รวบรวมภาพหน้าจอแอปและเขียนสรุปปัญหาที่เจอ 3 ข้อ",
      subject: "คอมพิวเตอร์",
      subjectColor: "slate",
      dueAt: bangkokDateTimeToUtcIso(todayKey, "19:00"),
      createdBy: phum.id,
      createdByName: phum.name,
      updatedBy: phum.id,
      updatedByName: phum.name,
      createdAt: bangkokDateTimeToUtcIso(yesterdayKey, "18:00"),
      updatedAt: bangkokDateTimeToUtcIso(yesterdayKey, "18:00"),
    },
    {
      id: "note_5",
      ownerId: mintra.id,
      classroomId: classroom.id,
      title: "เรียงความภาษาไทย หัวข้อ 'เมืองน่าอยู่'",
      content: "ความยาว 1 หน้ากระดาษรายงาน เขียนด้วยลายมือบรรจง",
      subject: "ภาษาไทย",
      subjectColor: "amber",
      dueAt: bangkokDateTimeToUtcIso(tomorrowKey, "08:30"),
      createdBy: mintra.id,
      createdByName: mintra.name,
      updatedBy: mintra.id,
      updatedByName: mintra.name,
      createdAt: bangkokDateTimeToUtcIso(todayKey, "09:10"),
      updatedAt: bangkokDateTimeToUtcIso(todayKey, "09:10"),
    },
    {
      id: "note_6",
      ownerId: mintra.id,
      classroomId: classroom.id,
      title: "ใบงานประวัติศาสตร์ไทยสมัยรัตนโกสินทร์",
      content: "ส่งที่โต๊ะอาจารย์ท้ายคาบ 6",
      subject: "สังคมศึกษา",
      subjectColor: "rose",
      dueAt: bangkokDateTimeToUtcIso(yesterdayKey, "15:30"),
      createdBy: mintra.id,
      createdByName: mintra.name,
      updatedBy: phum.id,
      updatedByName: phum.name,
      createdAt: bangkokDateTimeToUtcIso(fourDaysAgoKey, "10:00"),
      updatedAt: bangkokDateTimeToUtcIso(yesterdayKey, "11:00"),
    },
  ];

  const completions: AppState["completions"] = {
    [mintra.id]: {
      note_6: bangkokDateTimeToUtcIso(yesterdayKey, "14:40"),
    },
    [phum.id]: {
      note_6: bangkokDateTimeToUtcIso(yesterdayKey, "15:05"),
    },
  };

  return {
    users: [mintra, phum],
    currentUserId: null,
    classrooms: [classroom],
    notes,
    completions,
  };
}

const EMPTY_STATE: AppState = {
  users: [],
  currentUserId: null,
  classrooms: [],
  notes: [],
  completions: {},
};

function readState(): AppState {
  if (typeof window === "undefined") {
    return EMPTY_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.classrooms) ||
      !Array.isArray(parsed.notes) ||
      typeof parsed.completions !== "object" ||
      parsed.completions === null
    ) {
      const seed = createInitialSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return {
      users: parsed.users,
      currentUserId:
        typeof parsed.currentUserId === "string" ? parsed.currentUserId : null,
      classrooms: parsed.classrooms,
      notes: parsed.notes,
      completions: parsed.completions,
    };
  } catch {
    return createInitialSeedState();
  }
}

function writeState(state: AppState): RepoResult<AppState> {
  if (typeof window === "undefined") {
    return { ok: true, data: state };
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, data: state };
  } catch {
    return {
      ok: false,
      error: "ไม่สามารถบันทึกข้อมูลลงเครื่องได้ (พื้นที่จัดเก็บอาจเต็มหรือถูกปิดกั้น)",
    };
  }
}

function zodFieldErrors(issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}

export const studentNoteRepo = {
  loadState(): AppState {
    return readState();
  },

  resetDemoData(): AppState {
    const fresh = createInitialSeedState();
    const current = readState();
    const next: AppState = {
      ...fresh,
      currentUserId: current.currentUserId && fresh.users.some((u) => u.id === current.currentUserId)
        ? current.currentUserId
        : fresh.users[0]?.id ?? null,
    };
    writeState(next);
    return next;
  },

  getSessionUser(state: AppState = readState()): User | null {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  },

  listDemoUsers(state: AppState = readState()): User[] {
    return state.users;
  },

  getUserClassrooms(userId: string, state: AppState = readState()): Classroom[] {
    return state.classrooms.filter((c) => c.memberIds.includes(userId));
  },

  getVisibleNotes(userId: string, state: AppState = readState()): NoteItem[] {
    const joinedIds = new Set(
      state.classrooms
        .filter((c) => c.memberIds.includes(userId))
        .map((c) => c.id)
    );
    return state.notes.filter((note) => {
      if (note.classroomId === null) {
        return note.ownerId === userId;
      }
      return joinedIds.has(note.classroomId);
    });
  },

  canUserMutateNote(userId: string, note: NoteItem, state: AppState): boolean {
    if (note.classroomId === null) {
      return note.ownerId === userId;
    }
    const cls = state.classrooms.find((c) => c.id === note.classroomId);
    return Boolean(cls && cls.memberIds.includes(userId));
  },

  loginWithEmail(rawInput: {
    email: string;
    password: string;
  }): RepoResult<AppState> {
    const parsed = LoginEmailSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "กรุณาตรวจสอบข้อมูลที่กรอก",
        fieldErrors: zodFieldErrors(parsed.error.issues),
      };
    }
    const state = readState();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === parsed.data.email
    );
    if (!user) {
      return {
        ok: false,
        error: "ไม่พบบัญชีอีเมลนี้ในระบบ",
        fieldErrors: { email: "ไม่พบบัญชีอีเมลนี้ในระบบ" },
      };
    }
    if (user.authProvider === "google" && !user.password) {
      return {
        ok: false,
        error: "บัญชีนี้เชื่อมต่อด้วย Google กรุณากด 'ดำเนินการต่อด้วย Google'",
        fieldErrors: {
          email: "บัญชีนี้ใช้การเข้าสู่ระบบด้วย Google",
        },
      };
    }
    if (user.password !== parsed.data.password) {
      return {
        ok: false,
        error: "รหัสผ่านไม่ถูกต้อง",
        fieldErrors: { password: "รหัสผ่านไม่ถูกต้อง" },
      };
    }
    return writeState({ ...state, currentUserId: user.id });
  },

  registerWithEmail(rawInput: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): RepoResult<AppState> {
    const parsed = RegisterEmailSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "กรุณาตรวจสอบข้อมูลที่กรอก",
        fieldErrors: zodFieldErrors(parsed.error.issues),
      };
    }
    const state = readState();
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === parsed.data.email
    );
    if (exists) {
      return {
        ok: false,
        error: "อีเมลนี้ถูกใช้งานแล้ว",
        fieldErrors: { email: "อีเมลนี้ถูกใช้งานแล้ว ลองเข้าสู่ระบบแทน" },
      };
    }
    const newUser: User = {
      id: createId("user"),
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      authProvider: "email",
      createdAt: new Date().toISOString(),
    };
    return writeState({
      ...state,
      users: [...state.users, newUser],
      currentUserId: newUser.id,
    });
  },

  loginWithGoogleExisting(userId: string): RepoResult<AppState> {
    const state = readState();
    const target = state.users.find((u) => u.id === userId);
    if (!target) {
      return { ok: false, error: "ไม่พบบัญชีผู้ใช้ที่เลือก" };
    }
    return writeState({ ...state, currentUserId: target.id });
  },

  loginWithGoogleNew(rawInput: {
    name: string;
    email: string;
  }): RepoResult<AppState> {
    const parsed = GoogleDemoCreateSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "กรุณาตรวจสอบชื่อและอีเมล",
        fieldErrors: zodFieldErrors(parsed.error.issues),
      };
    }
    const state = readState();
    const existing = state.users.find(
      (u) => u.email.toLowerCase() === parsed.data.email
    );
    if (existing) {
      return writeState({ ...state, currentUserId: existing.id });
    }
    const newUser: User = {
      id: createId("user"),
      name: parsed.data.name,
      email: parsed.data.email,
      authProvider: "google",
      createdAt: new Date().toISOString(),
    };
    return writeState({
      ...state,
      users: [...state.users, newUser],
      currentUserId: newUser.id,
    });
  },

  switchAccount(userId: string): RepoResult<AppState> {
    const state = readState();
    const exists = state.users.some((u) => u.id === userId);
    if (!exists) {
      return { ok: false, error: "ไม่พบบัญชีที่ต้องการสลับ" };
    }
    return writeState({ ...state, currentUserId: userId });
  },

  logout(): RepoResult<AppState> {
    const state = readState();
    return writeState({ ...state, currentUserId: null });
  },

  createNote(userId: string, rawInput: NoteInput): RepoResult<{ state: AppState; note: NoteItem }> {
    const parsed = NoteInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "กรุณากรอกข้อมูลงานให้ครบถ้วน",
        fieldErrors: zodFieldErrors(parsed.error.issues),
      };
    }
    const state = readState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) {
      return { ok: false, error: "กรุณาเข้าสู่ระบบก่อนบันทึกงาน" };
    }
    if (parsed.data.classroomId) {
      const cls = state.classrooms.find((c) => c.id === parsed.data.classroomId);
      if (!cls || !cls.memberIds.includes(userId)) {
        return { ok: false, error: "คุณไม่ได้เป็นสมาชิกของชั้นเรียนนี้" };
      }
    }

    const nowIso = new Date().toISOString();
    const note: NoteItem = {
      id: createId("note"),
      ownerId: userId,
      classroomId: parsed.data.classroomId,
      title: parsed.data.title,
      content: parsed.data.content.trim(),
      subject: parsed.data.subject || "ทั่วไป",
      subjectColor: parsed.data.subjectColor,
      dueAt: bangkokDateTimeToUtcIso(parsed.data.dueDate, parsed.data.dueTime),
      createdBy: user.id,
      createdByName: user.name,
      updatedBy: user.id,
      updatedByName: user.name,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const saved = writeState({
      ...state,
      notes: [note, ...state.notes],
    });
    if (!saved.ok) return saved;
    return { ok: true, data: { state: saved.data, note } };
  },

  updateNote(
    userId: string,
    noteId: string,
    rawInput: NoteInput
  ): RepoResult<{ state: AppState; note: NoteItem }> {
    const parsed = NoteInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "กรุณาตรวจสอบข้อมูลงานให้ถูกต้อง",
        fieldErrors: zodFieldErrors(parsed.error.issues),
      };
    }
    const state = readState();
    const user = state.users.find((u) => u.id === userId);
    const existing = state.notes.find((n) => n.id === noteId);
    if (!user || !existing) {
      return { ok: false, error: "ไม่พบรายการงานที่ต้องการแก้ไข" };
    }
    if (!this.canUserMutateNote(userId, existing, state)) {
      return { ok: false, error: "คุณไม่มีสิทธิ์แก้ไขงานนี้" };
    }
    if (parsed.data.classroomId) {
      const targetCls = state.classrooms.find(
        (c) => c.id === parsed.data.classroomId
      );
      if (!targetCls || !targetCls.memberIds.includes(userId)) {
        return { ok: false, error: "คุณไม่ได้เป็นสมาชิกของชั้นเรียนปลายทาง" };
      }
    }

    const updatedNote: NoteItem = {
      ...existing,
      title: parsed.data.title,
      content: parsed.data.content.trim(),
      subject: parsed.data.subject || "ทั่วไป",
      subjectColor: parsed.data.subjectColor,
      classroomId: parsed.data.classroomId,
      dueAt: bangkokDateTimeToUtcIso(parsed.data.dueDate, parsed.data.dueTime),
      updatedBy: user.id,
      updatedByName: user.name,
      updatedAt: new Date().toISOString(),
    };

    const saved = writeState({
      ...state,
      notes: state.notes.map((n) => (n.id === noteId ? updatedNote : n)),
    });
    if (!saved.ok) return saved;
    return { ok: true, data: { state: saved.data, note: updatedNote } };
  },

  deleteNote(userId: string, noteId: string): RepoResult<AppState> {
    const state = readState();
    const existing = state.notes.find((n) => n.id === noteId);
    if (!existing) {
      return { ok: false, error: "ไม่พบรายการงานที่ต้องการลบ" };
    }
    if (!this.canUserMutateNote(userId, existing, state)) {
      return { ok: false, error: "คุณไม่มีสิทธิ์ลบงานนี้" };
    }
    const nextCompletions: AppState["completions"] = {};
    for (const [uid, map] of Object.entries(state.completions)) {
      const copy = { ...map };
      delete copy[noteId];
      nextCompletions[uid] = copy;
    }
    return writeState({
      ...state,
      notes: state.notes.filter((n) => n.id !== noteId),
      completions: nextCompletions,
    });
  },

  toggleComplete(userId: string, noteId: string): RepoResult<AppState> {
    const state = readState();
    const existing = state.notes.find((n) => n.id === noteId);
    if (!existing) {
      return { ok: false, error: "ไม่พบรายการงาน" };
    }
    if (!this.canUserMutateNote(userId, existing, state)) {
      return { ok: false, error: "คุณไม่มีสิทธิ์อัปเดตสถานะงานนี้" };
    }
    const userMap = { ...(state.completions[userId] ?? {}) };
    if (userMap[noteId]) {
      delete userMap[noteId];
    } else {
      userMap[noteId] = new Date().toISOString();
    }
    return writeState({
      ...state,
      completions: {
        ...state.completions,
        [userId]: userMap,
      },
    });
  },

  createClassroom(
    userId: string,
    rawInput: { name: string; description?: string }
  ): RepoResult<{ state: AppState; classroom: Classroom }> {
    const parsed = ClassroomInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: "กรุณาตรวจสอบข้อมูลชั้นเรียน",
        fieldErrors: zodFieldErrors(parsed.error.issues),
      };
    }
    const state = readState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) {
      return { ok: false, error: "กรุณาเข้าสู่ระบบก่อนสร้างชั้นเรียน" };
    }
    const existingCodes = new Set(state.classrooms.map((c) => c.joinCode));
    const classroom: Classroom = {
      id: createId("cls"),
      name: parsed.data.name,
      description: parsed.data.description,
      joinCode: generateJoinCode(existingCodes),
      createdBy: userId,
      memberIds: [userId],
      createdAt: new Date().toISOString(),
    };
    const saved = writeState({
      ...state,
      classrooms: [classroom, ...state.classrooms],
    });
    if (!saved.ok) return saved;
    return { ok: true, data: { state: saved.data, classroom } };
  },

  joinClassroomByCode(
    userId: string,
    rawCode: string
  ): RepoResult<{ state: AppState; classroom: Classroom }> {
    const parsed = JoinCodeSchema.safeParse(rawCode);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "รหัสชั้นเรียนไม่ถูกต้อง",
        fieldErrors: {
          code: parsed.error.issues[0]?.message ?? "รหัสชั้นเรียนไม่ถูกต้อง",
        },
      };
    }
    const state = readState();
    const target = state.classrooms.find(
      (c) => c.joinCode.toUpperCase() === parsed.data
    );
    if (!target) {
      return {
        ok: false,
        error: "ไม่พบชั้นเรียนที่มีรหัสนี้ กรุณาตรวจสอบตัวอักษรอีกครั้ง",
        fieldErrors: {
          code: "ไม่พบชั้นเรียนที่มีรหัสนี้ (ลองตรวจสอบตัวอักษรอีกครั้ง)",
        },
      };
    }
    if (target.memberIds.includes(userId)) {
      return {
        ok: false,
        error: `คุณอยู่ในชั้นเรียน "${target.name}" อยู่แล้ว`,
        fieldErrors: {
          code: `คุณอยู่ในชั้นเรียน "${target.name}" อยู่แล้ว`,
        },
      };
    }
    const updatedClassroom: Classroom = {
      ...target,
      memberIds: [...target.memberIds, userId],
    };
    const saved = writeState({
      ...state,
      classrooms: state.classrooms.map((c) =>
        c.id === target.id ? updatedClassroom : c
      ),
    });
    if (!saved.ok) return saved;
    return { ok: true, data: { state: saved.data, classroom: updatedClassroom } };
  },

  leaveClassroom(userId: string, classroomId: string): RepoResult<AppState> {
    const state = readState();
    const target = state.classrooms.find((c) => c.id === classroomId);
    if (!target) {
      return { ok: false, error: "ไม่พบชั้นเรียนนี้" };
    }
    return writeState({
      ...state,
      classrooms: state.classrooms.map((c) =>
        c.id === classroomId
          ? { ...c, memberIds: c.memberIds.filter((id) => id !== userId) }
          : c
      ),
    });
  },
};
