import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEDDING_DATA,
  TIMELINE_ITEMS,
  computeCountdown,
  toArabicDigits,
  padTwoArabic,
  validateGuestbookInput,
  computeAttendanceSummary,
  buildIcsContent,
  buildWhatsappShareText,
} from './wedding';

test('toArabicDigits converts ASCII digits to Arabic-Indic digits', () => {
  assert.equal(toArabicDigits('2027-01-14'), '٢٠٢٧-٠١-١٤');
  assert.equal(toArabicDigits(5), '٥');
  assert.equal(padTwoArabic(3), '٠٣');
  assert.equal(padTwoArabic(12), '١٢');
});

test('computeCountdown calculates exact Cairo wedding time difference', () => {
  // Target: 2027-01-14T13:00:00+02:00 === 2027-01-14T11:00:00Z
  const now = Date.parse('2027-01-12T08:30:15Z');
  const cd = computeCountdown(WEDDING_DATA.targetIso, now);
  assert.equal(cd.isPast, false);
  assert.equal(cd.days, 2);
  assert.equal(cd.hours, 2);
  assert.equal(cd.minutes, 29);
  assert.equal(cd.seconds, 45);
});

test('computeCountdown marks past timestamps cleanly', () => {
  const after = Date.parse('2027-01-15T12:00:00Z');
  const cd = computeCountdown(WEDDING_DATA.targetIso, after);
  assert.equal(cd.isPast, true);
  assert.equal(cd.days, 0);
  assert.equal(cd.hours, 0);
  assert.equal(cd.minutes, 0);
  assert.equal(cd.seconds, 0);
});

test('validateGuestbookInput accepts valid attending and apologizing entries', () => {
  const attending = validateGuestbookInput({
    guestName: 'أحمد محمد علي',
    attendance: 'attending',
    companions: 2,
    message: 'بارك الله لكما وبارك عليكما وجمع بينكما في خير',
  });
  assert.equal(attending.ok, true);
  if (attending.ok) {
    assert.equal(attending.data.companions, 2);
    assert.equal(attending.data.attendance, 'attending');
  }

  const apologizing = validateGuestbookInput({
    guestName: 'سارة عثمان',
    attendance: 'apologizing',
    companions: 5,
    message: 'أعتذر لظروف السفر، ألف مبروك',
  });
  assert.equal(apologizing.ok, true);
  if (apologizing.ok) {
    assert.equal(apologizing.data.companions, 0);
    assert.equal(apologizing.data.attendance, 'apologizing');
  }
});

test('validateGuestbookInput rejects invalid inputs matching blueprint limits', () => {
  assert.equal(
    validateGuestbookInput({
      guestName: 'أ',
      attendance: 'attending',
      companions: 0,
      message: '',
    }).ok,
    false
  );
  assert.equal(
    validateGuestbookInput({
      guestName: 'محمد حسن',
      attendance: null,
      companions: 0,
      message: '',
    }).ok,
    false
  );
  assert.equal(
    validateGuestbookInput({
      guestName: 'محمد حسن',
      attendance: 'attending',
      companions: 15,
      message: '',
    }).ok,
    false
  );
  assert.equal(
    validateGuestbookInput({
      guestName: 'محمد حسن',
      attendance: 'attending',
      companions: 0,
      message: 'م'.repeat(501),
    }).ok,
    false
  );
});

test('computeAttendanceSummary counts groups and companions correctly', () => {
  const summary = computeAttendanceSummary([
    { attendance: 'attending', companions: 2 }, // 3 people
    { attendance: 'attending', companions: 0 }, // 1 person
    { attendance: 'apologizing', companions: 0 },
  ]);
  assert.equal(summary.totalResponses, 3);
  assert.equal(summary.attendingGroups, 2);
  assert.equal(summary.apologizingCount, 1);
  assert.equal(summary.totalAttendees, 4);
});

test('buildIcsContent uses exact Cairo UTC times and real wedding details', () => {
  const ics = buildIcsContent(WEDDING_DATA);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART:20270114T110000Z/);
  assert.match(ics, /DTEND:20270114T150000Z/);
  assert.match(ics, /حسب الرسول وصفاء/);
  assert.match(ics, /نايل كابيتال/);
  assert.match(ics, /END:VCALENDAR/);
});

test('buildWhatsappShareText contains all required Arabic invitation details and link', () => {
  const url = 'https://wedding.example/invite';
  const text = buildWhatsappShareText(WEDDING_DATA, url);
  assert.ok(text.includes(WEDDING_DATA.bismillah));
  assert.ok(text.includes(WEDDING_DATA.quranVerse));
  assert.ok(text.includes(WEDDING_DATA.familyOne));
  assert.ok(text.includes(WEDDING_DATA.familyTwo));
  assert.ok(text.includes(WEDDING_DATA.groomName));
  assert.ok(text.includes(WEDDING_DATA.brideName));
  assert.ok(text.includes(WEDDING_DATA.dateDisplay));
  assert.ok(text.includes(WEDDING_DATA.venueFullAddress));
  assert.ok(text.includes(WEDDING_DATA.closingText));
  assert.ok(text.includes(url));
});

test('timeline contains the three scheduled wedding day milestones', () => {
  assert.equal(TIMELINE_ITEMS.length, 3);
  assert.deepEqual(
    TIMELINE_ITEMS.map((item) => item.id),
    ['arrival', 'ceremony', 'farewell']
  );
  assert.equal(TIMELINE_ITEMS[0].time, '١:٠٠ ظهراً');
  assert.equal(TIMELINE_ITEMS[1].time, '٢:٣٠ ظهراً');
  assert.equal(TIMELINE_ITEMS[2].time, '٥:٠٠ مساءً');
});
