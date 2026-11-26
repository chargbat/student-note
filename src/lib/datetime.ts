const BANGKOK_TZ = "Asia/Bangkok";

const bkkDateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: BANGKOK_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const bkkTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: BANGKOK_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const bkkHeaderFormatter = new Intl.DateTimeFormat("th-TH", {
  timeZone: BANGKOK_TZ,
  weekday: "long",
  day: "numeric",
  month: "short",
});

const bkkShortDateFormatter = new Intl.DateTimeFormat("th-TH", {
  timeZone: BANGKOK_TZ,
  day: "numeric",
  month: "short",
});

const bkkWeekdayShortDateFormatter = new Intl.DateTimeFormat("th-TH", {
  timeZone: BANGKOK_TZ,
  weekday: "short",
  day: "numeric",
  month: "short",
});

const bkkFullDateFormatter = new Intl.DateTimeFormat("th-TH", {
  timeZone: BANGKOK_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function getBangkokDateKey(input: Date | string = new Date()): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return bkkDateKeyFormatter.format(date);
}

export function getBangkokStartOfDayUtcMs(dateKey: string): number {
  return new Date(`${dateKey}T00:00:00+07:00`).getTime();
}

export function bangkokDateTimeToUtcIso(
  dateYYYYMMDD: string,
  timeHHMM: string
): string {
  const safeTime = timeHHMM && /^\d{2}:\d{2}$/.test(timeHHMM) ? timeHHMM : "16:30";
  const parsed = new Date(`${dateYYYYMMDD}T${safeTime}:00+07:00`);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

export function utcIsoToBangkokParts(iso: string): {
  date: string;
  time: string;
} {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date();
    return {
      date: getBangkokDateKey(fallback),
      time: "16:30",
    };
  }
  return {
    date: bkkDateKeyFormatter.format(d),
    time: bkkTimeFormatter.format(d),
  };
}

export function addBangkokDays(dateKey: string, days: number): string {
  const ms = getBangkokStartOfDayUtcMs(dateKey) + days * 24 * 60 * 60 * 1000;
  return getBangkokDateKey(new Date(ms));
}

export function isDueToday(dueAtIso: string, now: Date = new Date()): boolean {
  return getBangkokDateKey(dueAtIso) === getBangkokDateKey(now);
}

export function isPastDayOverdue(
  dueAtIso: string,
  now: Date = new Date()
): boolean {
  const todayStartMs = getBangkokStartOfDayUtcMs(getBangkokDateKey(now));
  return new Date(dueAtIso).getTime() < todayStartMs;
}

export function isTodayTimePassed(
  dueAtIso: string,
  now: Date = new Date()
): boolean {
  return isDueToday(dueAtIso, now) && new Date(dueAtIso).getTime() < now.getTime();
}

export function isAnyOverdue(
  dueAtIso: string,
  now: Date = new Date()
): boolean {
  return new Date(dueAtIso).getTime() < now.getTime();
}

export function formatThaiDateHeader(now: Date = new Date()): string {
  return bkkHeaderFormatter.format(now);
}

export function formatThaiShortDate(iso: string): string {
  return bkkShortDateFormatter.format(new Date(iso));
}

export function formatThaiWeekdayShortDate(iso: string): string {
  return bkkWeekdayShortDateFormatter.format(new Date(iso));
}

export function formatThaiTime(iso: string): string {
  return `${bkkTimeFormatter.format(new Date(iso))} น.`;
}

export function formatThaiFullDateTime(iso: string): string {
  const d = new Date(iso);
  return `${bkkFullDateFormatter.format(d)} · ${bkkTimeFormatter.format(d)} น.`;
}

export function formatRelativeOverdue(
  dueAtIso: string,
  now: Date = new Date()
): string {
  const todayKey = getBangkokDateKey(now);
  const dueKey = getBangkokDateKey(dueAtIso);
  const diffDays = Math.round(
    (getBangkokStartOfDayUtcMs(todayKey) - getBangkokStartOfDayUtcMs(dueKey)) /
      (24 * 60 * 60 * 1000)
  );
  if (diffDays <= 0) {
    return "เลยเวลาส่งแล้ว";
  }
  if (diffDays === 1) {
    return "เลยกำหนดเมื่อวาน";
  }
  return `เลยกำหนด ${diffDays} วัน`;
}

export function formatDueGroupLabel(
  dateKey: string,
  now: Date = new Date()
): string {
  const todayKey = getBangkokDateKey(now);
  const yesterdayKey = addBangkokDays(todayKey, -1);
  const tomorrowKey = addBangkokDays(todayKey, 1);

  if (dateKey === todayKey) return "วันนี้";
  if (dateKey === yesterdayKey) return "เมื่อวาน";
  if (dateKey === tomorrowKey) return "พรุ่งนี้";

  const ms = getBangkokStartOfDayUtcMs(dateKey) + 12 * 60 * 60 * 1000;
  return bkkWeekdayShortDateFormatter.format(new Date(ms));
}

export function getQuickDeadlinePresets(now: Date = new Date()): Array<{
  id: string;
  label: string;
  date: string;
  time: string;
}> {
  const todayKey = getBangkokDateKey(now);
  const tomorrowKey = addBangkokDays(todayKey, 1);

  // Compute upcoming Friday (or next Friday if today is Friday/Saturday)
  const bkkMidday = new Date(
    getBangkokStartOfDayUtcMs(todayKey) + 12 * 60 * 60 * 1000
  );
  const dayOfWeek = bkkMidday.getUTCDay(); // 0=Sun..5=Fri..6=Sat
  const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7;
  const fridayKey = addBangkokDays(todayKey, daysUntilFriday);

  return [
    { id: "today_1630", label: "วันนี้ 16:30", date: todayKey, time: "16:30" },
    { id: "today_2359", label: "วันนี้ 23:59", date: todayKey, time: "23:59" },
    { id: "tomorrow_0830", label: "พรุ่งนี้ 08:30", date: tomorrowKey, time: "08:30" },
    { id: "friday_1630", label: "ศุกร์นี้ 16:30", date: fridayKey, time: "16:30" },
  ];
}
