export interface WeddingDetails {
  bismillah: string;
  quranIntro: string;
  quranVerse: string;
  blessingLine: string;
  groomName: string;
  brideName: string;
  invitationLead: string;
  familyOne: string;
  familyTwo: string;
  invitationAction: string;
  dateDisplay: string;
  timeDisplay: string;
  venueName: string;
  venueSub: string;
  venueCity: string;
  venueFullAddress: string;
  closingText: string;
  targetIso: string;
  endIso: string;
  timezoneLabel: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  latitude: number;
  longitude: number;
}

export const WEDDING_DATA: WeddingDetails = {
  bismillah: 'بسم الله الرحمن الرحيم',
  quranIntro: 'قال تعالى:',
  quranVerse: '﴿وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً﴾',
  blessingLine: 'بارك الله لكما وبارك عليكما وجمع بينكما في الخير',
  groomName: 'حسب الرسول',
  brideName: 'صفاء',
  invitationLead: 'يتشرف كلٌّ من:',
  familyOne: 'آل عبد المطلب عبد الرحمن الشيخ إدريس',
  familyTwo: 'آل كمال الدين السيد محمد عمر',
  invitationAction: 'بدعوتكم لمشاركتنا الفرحة بحفل زفاف ابنيهما.',
  dateDisplay: 'يوم الخميس ١٤ يناير ٢٠٢٧م',
  timeDisplay: 'من الساعة ١:٠٠ ظهراً وحتى ٥:٠٠ مساءً',
  venueName: 'نايل كابيتال – قاعة VIP',
  venueSub: 'نادي وزارة المالية – أمام السيرك القومي',
  venueCity: 'كورنيش النيل – العجوزة – الجيزة، مصر',
  venueFullAddress:
    'نايل كابيتال – قاعة VIP (نادي وزارة المالية – أمام السيرك القومي)، كورنيش النيل – العجوزة – الجيزة، مصر.',
  closingText:
    'بحضوركم تكتمل البهجة وتزدهر الليلة، دمتم أهلاً وحللتم سهلاً.. بيت مال وعيال وألف مبروك.',
  // Cairo Standard Time in January is UTC+2
  targetIso: '2027-01-14T13:00:00+02:00',
  endIso: '2027-01-14T17:00:00+02:00',
  timezoneLabel: 'بتوقيت القاهرة',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('نايل كابيتال نادي وزارة المالية العجوزة الجيزة مصر'),
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=' +
    encodeURIComponent('نادي وزارة المالية العجوزة كورنيش النيل الجيزة') +
    '&hl=ar&t=&z=16&ie=UTF8&iwloc=&output=embed',
  latitude: 30.0626,
  longitude: 31.2179,
};

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description: string;
  icon: 'arrival' | 'ceremony' | 'farewell';
}

export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'arrival',
    time: '١:٠٠ ظهراً',
    title: 'الحضور والاستقبال',
    description: 'تشريف المدعوين إلى قاعة VIP في نايل كابيتال.',
    icon: 'arrival',
  },
  {
    id: 'ceremony',
    time: '٢:٣٠ ظهراً',
    title: 'مراسم الزفاف والتهاني',
    description: 'التقاط الصور التذكارية ومشاركة الفرحة مع العروسين.',
    icon: 'ceremony',
  },
  {
    id: 'farewell',
    time: '٥:٠٠ مساءً',
    title: 'نهاية الحفل',
    description: 'تشرّفنا بحضوركم وجعل الله أيامكم كلها أفراحاً وبارك الله فيكم.',
    icon: 'farewell',
  },
];

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export interface GuestbookInput {
  guestName: string;
  attendance: 'attending' | 'apologizing' | null;
  companions: number;
  message: string;
}

export interface ValidatedGuestbookPayload {
  guestName: string;
  attendance: 'attending' | 'apologizing';
  companions: number;
  message: string;
}

export interface AttendanceSummary {
  totalResponses: number;
  attendingGroups: number;
  apologizingCount: number;
  totalAttendees: number;
}

export const GUESTBOOK_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  companionsMin: 0,
  companionsMax: 10,
  messageMax: 500,
} as const;

export function toArabicDigits(value: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

export function padTwoArabic(value: number): string {
  return toArabicDigits(String(Math.max(0, Math.floor(value))).padStart(2, '0'));
}

export function escapeHtml(str: unknown): string {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[ch] || ch;
  });
}

export function computeCountdown(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, isPast: false };
}

export function validateGuestbookInput(
  input: GuestbookInput
): { ok: true; data: ValidatedGuestbookPayload } | { ok: false; error: string } {
  const guestName = String(input.guestName ?? '').trim();
  const message = String(input.message ?? '').trim();

  if (guestName.length < GUESTBOOK_LIMITS.nameMin) {
    return { ok: false, error: 'يُرجى كتابة اسمك الكريم (حرفان على الأقل).' };
  }
  if (guestName.length > GUESTBOOK_LIMITS.nameMax) {
    return { ok: false, error: `الاسم طويل جداً (الحد الأقصى ${toArabicDigits(GUESTBOOK_LIMITS.nameMax)} حرفاً).` };
  }
  if (input.attendance !== 'attending' && input.attendance !== 'apologizing') {
    return { ok: false, error: 'يُرجى اختيار حالة الحضور (سأحضر أو أعتذر عن الحضور).' };
  }

  let companions = 0;
  if (input.attendance === 'attending') {
    const parsed = Math.trunc(Number(input.companions));
    if (
      !Number.isFinite(parsed) ||
      parsed < GUESTBOOK_LIMITS.companionsMin ||
      parsed > GUESTBOOK_LIMITS.companionsMax
    ) {
      return {
        ok: false,
        error: `عدد المرافقين يجب أن يكون بين ${toArabicDigits(GUESTBOOK_LIMITS.companionsMin)} و ${toArabicDigits(GUESTBOOK_LIMITS.companionsMax)}.`,
      };
    }
    companions = parsed;
  }

  if (message.length > GUESTBOOK_LIMITS.messageMax) {
    return {
      ok: false,
      error: `رسالة التهنئة أطول من الحد المسموح (${toArabicDigits(GUESTBOOK_LIMITS.messageMax)} حرفاً).`,
    };
  }

  return {
    ok: true,
    data: {
      guestName,
      attendance: input.attendance,
      companions,
      message,
    },
  };
}

export function computeAttendanceSummary(
  entries: ReadonlyArray<{ attendance: 'attending' | 'apologizing'; companions: number }>
): AttendanceSummary {
  let attendingGroups = 0;
  let apologizingCount = 0;
  let totalAttendees = 0;

  for (const entry of entries) {
    if (entry.attendance === 'attending') {
      attendingGroups += 1;
      const safeComp = Number.isFinite(entry.companions) ? Math.max(0, Math.trunc(entry.companions)) : 0;
      totalAttendees += 1 + safeComp;
    } else {
      apologizingCount += 1;
    }
  }

  return {
    totalResponses: entries.length,
    attendingGroups,
    apologizingCount,
    totalAttendees,
  };
}

function formatIcsUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function buildIcsContent(details: WeddingDetails = WEDDING_DATA): string {
  const start = new Date(details.targetIso);
  const end = new Date(details.endIso);
  const validStart = Number.isFinite(start.getTime()) ? start : new Date('2027-01-14T11:00:00Z');
  const validEnd = Number.isFinite(end.getTime()) ? end : new Date(validStart.getTime() + 4 * 3600000);

  const summary = `حفل زفاف ${details.groomName} و${details.brideName}`;
  const location = `${details.venueName} (${details.venueSub})، ${details.venueCity}`;
  const description = [
    details.bismillah,
    `${details.invitationLead} ${details.familyOne} و${details.familyTwo} ${details.invitationAction}`,
    `${details.dateDisplay} - ${details.timeDisplay}`,
    details.closingText,
  ].join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RoyalSudaneseWedding//AR//',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:hasabalrasoul-safaa-20270114@wedding.local`,
    `DTSTAMP:${formatIcsUtcStamp(new Date('2026-12-30T00:00:00Z'))}`,
    `DTSTART:${formatIcsUtcStamp(validStart)}`,
    `DTEND:${formatIcsUtcStamp(validEnd)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `GEO:${details.latitude};${details.longitude}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function buildWhatsappShareText(
  details: WeddingDetails = WEDDING_DATA,
  appUrl?: string
): string {
  const lines = [
    details.bismillah,
    `${details.quranIntro} ${details.quranVerse}`,
    details.blessingLine,
    '',
    details.invitationLead,
    details.familyOne,
    'و',
    details.familyTwo,
    details.invitationAction,
    '',
    `زفاف: ${details.groomName} & ${details.brideName}`,
    '',
    `الموعد: ${details.dateDisplay}`,
    `الوقت: ${details.timeDisplay} (${details.timezoneLabel})`,
    `المكان: ${details.venueFullAddress}`,
    `خريطة الموقع: ${details.googleMapsUrl}`,
    '',
    details.closingText,
  ];
  if (appUrl && appUrl.trim()) {
    lines.push('', `رابط الدعوة وتأكيد الحضور: ${appUrl.trim()}`);
  }
  return lines.join('\n');
}

export function formatArabicDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}
