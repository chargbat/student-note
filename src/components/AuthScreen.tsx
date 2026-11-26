"use client";

import React, { useState } from "react";
import { ArrowRight, CheckSquare, ChevronLeft, Mail, UserPlus } from "lucide-react";
import { useApp } from "@/components/AppProvider";

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.18 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.04A7.18 7.18 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.03A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.03 5.18l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.82 1.03 6.82l4 3.14C6.01 7.02 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function AuthScreen() {
  const {
    demoUsers,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogleExisting,
    loginWithGoogleNew,
  } = useApp();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [googleOpen, setGoogleOpen] = useState(false);
  const [googleCreateOpen, setGoogleCreateOpen] = useState(false);

  // Email login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regMessage, setRegMessage] = useState<string | null>(null);

  // Google new account demo state
  const [gName, setGName] = useState("");
  const [gEmail, setGEmail] = useState("");
  const [gErrors, setGErrors] = useState<Record<string, string>>({});

  const googleAccounts = demoUsers.filter((u) => u.authProvider === "google");

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErrors({});
    setLoginMessage(null);
    const res = loginWithEmail({ email: loginEmail, password: loginPassword });
    if (!res.ok) {
      setLoginErrors(res.fieldErrors ?? {});
      if (!res.fieldErrors || Object.keys(res.fieldErrors).length === 0) {
        setLoginMessage(res.error);
      }
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegErrors({});
    setRegMessage(null);
    const res = registerWithEmail({
      name: regName,
      email: regEmail,
      password: regPassword,
      confirmPassword: regConfirm,
    });
    if (!res.ok) {
      setRegErrors(res.fieldErrors ?? {});
      if (!res.fieldErrors || Object.keys(res.fieldErrors).length === 0) {
        setRegMessage(res.error);
      }
    }
  };

  const handleGoogleNewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGErrors({});
    const res = loginWithGoogleNew({ name: gName, email: gEmail });
    if (!res.ok) {
      setGErrors(res.fieldErrors ?? {});
    }
  };

  return (
    <main className="min-h-screen bg-canvas flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-white">
            <CheckSquare className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-primary">Student Note</h1>
            <p className="text-sm text-secondary">
              จดงานและกำหนดส่งสำหรับ iPad และมือถือ
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7">
          {googleOpen ? (
            <div>
              <button
                type="button"
                onClick={() => {
                  setGoogleOpen(false);
                  setGoogleCreateOpen(false);
                  setGErrors({});
                }}
                className="mb-4 inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
              >
                <ChevronLeft className="h-4 w-4" />
                ย้อนกลับ
              </button>

              <div className="mb-5 flex items-center gap-2.5">
                <GoogleGlyph />
                <h2 className="text-base font-semibold text-primary">
                  เลือกบัญชี Google (โหมดตัวอย่าง)
                </h2>
              </div>

              {!googleCreateOpen ? (
                <div className="space-y-2.5">
                  {googleAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => loginWithGoogleExisting(acc.id)}
                      className="flex w-full min-h-[56px] items-center justify-between rounded-xl border border-border-subtle bg-canvas px-4 py-3 text-left transition-colors hover:border-border-strong hover:bg-subtle"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-primary">
                          {acc.name}
                        </p>
                        <p className="truncate text-xs text-muted">{acc.email}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setGoogleCreateOpen(true)}
                    className="flex w-full min-h-[48px] items-center gap-2.5 rounded-xl border border-dashed border-border-strong px-4 py-3 text-sm font-medium text-secondary transition-colors hover:bg-subtle hover:text-primary"
                  >
                    <UserPlus className="h-4 w-4 shrink-0" />
                    ใช้บัญชี Google อื่น
                  </button>
                </div>
              ) : (
                <form onSubmit={handleGoogleNewSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="g-name"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      ชื่อที่แสดง
                    </label>
                    <input
                      id="g-name"
                      type="text"
                      value={gName}
                      onChange={(e) => setGName(e.target.value)}
                      placeholder="เช่น นนท์ กิตติพงษ์"
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {gErrors.name && (
                      <p className="mt-1.5 text-xs text-overdue">{gErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="g-email"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      อีเมล Google
                    </label>
                    <input
                      id="g-email"
                      type="email"
                      value={gEmail}
                      onChange={(e) => setGEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {gErrors.email && (
                      <p className="mt-1.5 text-xs text-overdue">{gErrors.email}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    เข้าสู่ระบบด้วยบัญชีนี้
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setGoogleOpen(true)}
                className="flex w-full min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-border-strong bg-surface px-4 text-sm font-medium text-primary transition-colors hover:bg-subtle"
              >
                <GoogleGlyph />
                ดำเนินการต่อด้วย Google
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-border-subtle" />
                <span className="text-xs text-muted">หรือใช้อีเมล</span>
                <div className="h-px flex-1 bg-border-subtle" />
              </div>

              <div
                role="tablist"
                aria-label="รูปแบบการเข้าสู่ระบบด้วยอีเมล"
                className="mb-5 grid grid-cols-2 rounded-xl bg-subtle p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => {
                    setMode("login");
                    setLoginErrors({});
                    setLoginMessage(null);
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors ${
                    mode === "login"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  onClick={() => {
                    setMode("register");
                    setRegErrors({});
                    setRegMessage(null);
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors ${
                    mode === "register"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  สมัครสมาชิก
                </button>
              </div>

              {mode === "login" ? (
                <form onSubmit={handleEmailLogin} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      อีเมล
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@student.ac.th"
                      aria-invalid={Boolean(loginErrors.email)}
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {loginErrors.email && (
                      <p className="mt-1.5 text-xs text-overdue">
                        {loginErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      รหัสผ่าน
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="อย่างน้อย 6 ตัวอักษร"
                      aria-invalid={Boolean(loginErrors.password)}
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {loginErrors.password && (
                      <p className="mt-1.5 text-xs text-overdue">
                        {loginErrors.password}
                      </p>
                    )}
                  </div>

                  {loginMessage && (
                    <p className="rounded-lg bg-overdue-bg px-3 py-2 text-xs text-overdue">
                      {loginMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    <Mail className="h-4 w-4" />
                    เข้าสู่ระบบ
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail("phum@student.ac.th");
                        setLoginPassword("password123");
                        setLoginErrors({});
                        setLoginMessage(null);
                      }}
                      className="text-xs font-medium text-focus hover:underline"
                    >
                      กรอกบัญชีตัวอย่าง (ภูมิ · phum@student.ac.th)
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegister} noValidate className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      ชื่อเล่น / ชื่อจริง
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="เช่น ใบเฟิร์น ม.4/1"
                      aria-invalid={Boolean(regErrors.name)}
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {regErrors.name && (
                      <p className="mt-1 text-xs text-overdue">{regErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      อีเมล
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@student.ac.th"
                      aria-invalid={Boolean(regErrors.email)}
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {regErrors.email && (
                      <p className="mt-1 text-xs text-overdue">{regErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-password"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      รหัสผ่าน
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="อย่างน้อย 6 ตัวอักษร"
                      aria-invalid={Boolean(regErrors.password)}
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {regErrors.password && (
                      <p className="mt-1 text-xs text-overdue">
                        {regErrors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm"
                      className="mb-1.5 block text-sm font-medium text-primary"
                    >
                      ยืนยันรหัสผ่าน
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder="พิมพ์รหัสผ่านเดิมอีกครั้ง"
                      aria-invalid={Boolean(regErrors.confirmPassword)}
                      className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-focus focus:outline-none"
                    />
                    {regErrors.confirmPassword && (
                      <p className="mt-1 text-xs text-overdue">
                        {regErrors.confirmPassword}
                      </p>
                    )}
                  </div>

                  {regMessage && (
                    <p className="rounded-lg bg-overdue-bg px-3 py-2 text-xs text-overdue">
                      {regMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-ink px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    สมัครสมาชิกและเริ่มใช้งาน
                  </button>
                </form>
              )}
            </div>
          )}
        </section>

        <p className="mt-5 text-center text-xs text-muted">
          ข้อมูลเวอร์ชันหน้าเว็บนี้บันทึกไว้ในเครื่องของคุณ (ยังไม่ได้เชื่อมต่อฐานข้อมูล)
        </p>
      </div>
    </main>
  );
}
