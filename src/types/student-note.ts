import { z } from "zod";

export type SubjectColor = "blue" | "teal" | "indigo" | "amber" | "rose" | "slate";

export interface SubjectColorStyle {
  id: SubjectColor;
  label: string;
  dotClass: string;
  pillClass: string;
  swatchClass: string;
}

export const SUBJECT_COLOR_STYLES: Record<SubjectColor, SubjectColorStyle> = {
  blue: {
    id: "blue",
    label: "น้ำเงิน",
    dotClass: "bg-blue-600",
    pillClass: "bg-blue-50 text-blue-700 border-blue-200/70",
    swatchClass: "bg-blue-600",
  },
  teal: {
    id: "teal",
    label: "เขียวมิ้นต์",
    dotClass: "bg-teal-600",
    pillClass: "bg-teal-50 text-teal-700 border-teal-200/70",
    swatchClass: "bg-teal-600",
  },
  indigo: {
    id: "indigo",
    label: "คราม",
    dotClass: "bg-indigo-600",
    pillClass: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
    swatchClass: "bg-indigo-600",
  },
  amber: {
    id: "amber",
    label: "เหลืองอำพัน",
    dotClass: "bg-amber-600",
    pillClass: "bg-amber-50 text-amber-800 border-amber-200/70",
    swatchClass: "bg-amber-500",
  },
  rose: {
    id: "rose",
    label: "ชมพูอมแดง",
    dotClass: "bg-rose-600",
    pillClass: "bg-rose-50 text-rose-700 border-rose-200/70",
    swatchClass: "bg-rose-600",
  },
  slate: {
    id: "slate",
    label: "เทา",
    dotClass: "bg-zinc-500",
    pillClass: "bg-subtle text-secondary border-border-subtle",
    swatchClass: "bg-zinc-500",
  },
};

export interface SubjectPreset {
  name: string;
  color: SubjectColor;
}

export const SUBJECT_PRESETS: readonly SubjectPreset[] = [
  { name: "คณิตศาสตร์", color: "blue" },
  { name: "วิทยาศาสตร์", color: "teal" },
  { name: "ภาษาอังกฤษ", color: "indigo" },
  { name: "ภาษาไทย", color: "amber" },
  { name: "สังคมศึกษา", color: "rose" },
  { name: "คอมพิวเตอร์", color: "slate" },
  { name: "ทั่วไป", color: "slate" },
] as const;

export type AuthProvider = "email" | "google";

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  authProvider: AuthProvider;
  createdAt: string;
}

export interface Classroom {
  id: string;
  name: string;
  description: string;
  joinCode: string;
  createdBy: string;
  memberIds: string[];
  createdAt: string;
}

export interface NoteItem {
  id: string;
  ownerId: string;
  classroomId: string | null;
  title: string;
  content: string;
  subject: string;
  subjectColor: SubjectColor;
  dueAt: string; // UTC ISO-8601
  createdBy: string;
  createdByName: string;
  updatedBy: string;
  updatedByName: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Per-user completion state: completions[userId][noteId] = completedAt ISO string.
 * Keeping completion per-user allows shared classroom tasks to be edited by anyone
 * while each student tracks their own submission status independently.
 */
export type CompletionMap = Record<string, Record<string, string>>;

export interface AppState {
  users: User[];
  currentUserId: string | null;
  classrooms: Classroom[];
  notes: NoteItem[];
  completions: CompletionMap;
}

export type RepoResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export const NoteInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "กรุณาระบุหัวข้องาน")
    .max(140, "หัวข้องานต้องไม่เกิน 140 ตัวอักษร"),
  content: z
    .string()
    .max(4000, "รายละเอียดต้องไม่เกิน 4,000 ตัวอักษร")
    .optional()
    .default(""),
  subject: z
    .string()
    .trim()
    .max(40, "ชื่อวิชาต้องไม่เกิน 40 ตัวอักษร")
    .optional()
    .default("ทั่วไป"),
  subjectColor: z
    .enum(["blue", "teal", "indigo", "amber", "rose", "slate"])
    .default("slate"),
  classroomId: z.string().nullable().default(null),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "กรุณาเลือกวันที่ส่งให้ถูกต้อง"),
  dueTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "กรุณาระบุเวลาส่งให้ถูกต้อง")
    .default("16:30"),
});

export type NoteInput = z.input<typeof NoteInputSchema>;

export const ClassroomInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "กรุณาระบุชื่อชั้นเรียนอย่างน้อย 2 ตัวอักษร")
    .max(60, "ชื่อชั้นเรียนต้องไม่เกิน 60 ตัวอักษร"),
  description: z
    .string()
    .trim()
    .max(160, "คำอธิบายต้องไม่เกิน 160 ตัวอักษร")
    .optional()
    .default(""),
});

export const JoinCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{4,8}$/, "รหัสชั้นเรียนต้องเป็นตัวอักษรภาษาอังกฤษหรือตัวเลข 4–8 ตัว");

export const LoginEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .email("รูปแบบอีเมลไม่ถูกต้อง")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
});

export const RegisterEmailSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "กรุณาระบุชื่อเล่นหรือชื่อจริงอย่างน้อย 2 ตัวอักษร")
      .max(60, "ชื่อต้องไม่เกิน 60 ตัวอักษร"),
    email: z
      .string()
      .trim()
      .email("รูปแบบอีเมลไม่ถูกต้อง")
      .transform((v) => v.toLowerCase()),
    password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่าน"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
    path: ["confirmPassword"],
  });

export const GoogleDemoCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "กรุณาระบุชื่อแสดงผลอย่างน้อย 2 ตัวอักษร")
    .max(60, "ชื่อต้องไม่เกิน 60 ตัวอักษร"),
  email: z
    .string()
    .trim()
    .email("รูปแบบอีเมล Google ไม่ถูกต้อง")
    .transform((v) => v.toLowerCase()),
});
