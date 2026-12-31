import {
  CORNER_ORNAMENT_SVG,
  GOLD_DIVIDER_SVG,
  ROYAL_SEAL_SVG,
  ROYAL_STAR_CREST_SVG,
  TIMELINE_ICONS,
} from './lib/motifs';
import {
  GUESTBOOK_LIMITS,
  TIMELINE_ITEMS,
  WEDDING_DATA,
  buildIcsContent,
  buildWhatsappShareText,
  computeAttendanceSummary,
  computeCountdown,
  escapeHtml,
  formatArabicDate,
  padTwoArabic,
  toArabicDigits,
  validateGuestbookInput,
} from './lib/wedding';
import {
  createGuestbookEntry,
  fetchGuestbookEntries,
  isOrganizerUser,
  removeGuestbookEntry,
  signInOrganizer,
  signOutOrganizer,
  subscribeAuth,
  type StoredGuestbookEntry,
} from './lib/firebase';

let selectedAttendance: 'attending' | 'apologizing' = 'attending';
let guestbookEntries: StoredGuestbookEntry[] = [];
let organizerSignedIn = false;
let toastTimer: number | null = null;

function showToast(message: string): void {
  const banner = document.getElementById('toastBanner');
  if (!banner) return;
  banner.textContent = message;
  banner.hidden = false;
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    banner.hidden = true;
    toastTimer = null;
  }, 3200);
}

function injectOrnaments(): void {
  document.querySelectorAll<HTMLElement>('[data-ornament="corner"]').forEach((el) => {
    el.innerHTML = CORNER_ORNAMENT_SVG;
  });
  document.querySelectorAll<HTMLElement>('[data-ornament="divider"]').forEach((el) => {
    el.innerHTML = GOLD_DIVIDER_SVG;
  });
  document.querySelectorAll<HTMLElement>('[data-ornament="crest"]').forEach((el) => {
    el.innerHTML = ROYAL_STAR_CREST_SVG;
  });
  document.querySelectorAll<HTMLElement>('[data-ornament="seal"]').forEach((el) => {
    el.innerHTML = ROYAL_SEAL_SVG;
  });
}

function renderTimeline(): void {
  const list = document.getElementById('timelineList');
  if (!list) return;
  list.innerHTML = TIMELINE_ITEMS.map(
    (item) => `
      <li class="timeline-item">
        <div class="timeline-icon-box" aria-hidden="true">${TIMELINE_ICONS[item.icon]}</div>
        <div class="timeline-content">
          <p class="timeline-time">${escapeHtml(item.time)}</p>
          <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
          <p class="timeline-desc">${escapeHtml(item.description)}</p>
        </div>
      </li>
    `
  ).join('');
}

/* =========================================================================
   COUNTDOWN TIMER
   ========================================================================= */
function updateCountdown(): void {
  const parts = computeCountdown(WEDDING_DATA.targetIso);
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMinutes');
  const secsEl = document.getElementById('cdSeconds');
  const statusEl = document.getElementById('countdownStatus');

  if (daysEl) daysEl.textContent = padTwoArabic(parts.days);
  if (hoursEl) hoursEl.textContent = padTwoArabic(parts.hours);
  if (minsEl) minsEl.textContent = padTwoArabic(parts.minutes);
  if (secsEl) secsEl.textContent = padTwoArabic(parts.seconds);

  if (statusEl) {
    statusEl.textContent = parts.isPast
      ? 'بارك الله للعروسين وأدام أفراحهما بالخير والمودة.'
      : `حتى لحظة اللقاء المبارك · ١:٠٠ ظهراً ${WEDDING_DATA.timezoneLabel}`;
  }
}

/* =========================================================================
   CALENDAR (.ics), MAP & WHATSAPP SHARE
   ========================================================================= */
function downloadIcsFile(): void {
  const content = buildIcsContent(WEDDING_DATA);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'wedding-hasabalrasoul-safaa.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('تم تحميل ملف التقويم (.ics) بموعد الزفاف.');
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function handleCopyWhatsapp(): Promise<void> {
  const appUrl = window.location.href.split('#')[0];
  const message = buildWhatsappShareText(WEDDING_DATA, appUrl);
  const copied = await copyTextSafe(message);
  showToast(
    copied
      ? 'تم نسخ رسالة الدعوة الرسمية مع الرابط — جاهزة للمشاركة على واتساب!'
      : 'تعذّر النسخ التلقائي، يُرجى تحديد النص ونسخه يدوياً.'
  );
}

function initLocation(): void {
  const iframe = document.getElementById('locationMapIframe') as HTMLIFrameElement | null;
  const mapsBtn = document.getElementById('googleMapsBtn') as HTMLAnchorElement | null;
  const copyAddrBtn = document.getElementById('copyAddressBtn');

  if (iframe) {
    iframe.src = WEDDING_DATA.googleMapsEmbedUrl;
  }
  if (mapsBtn) {
    mapsBtn.href = WEDDING_DATA.googleMapsUrl;
  }
  copyAddrBtn?.addEventListener('click', async () => {
    const ok = await copyTextSafe(WEDDING_DATA.venueFullAddress);
    showToast(ok ? 'تم نسخ عنوان القاعة بالكامل.' : 'تعذّر نسخ العنوان.');
  });
}

/* =========================================================================
   GUESTBOOK & RSVP (FIRESTORE)
   ========================================================================= */
function renderGuestbook(errorMessage?: string): void {
  const list = document.getElementById('guestbookList');
  const summaryEl = document.getElementById('attendanceSummary');
  if (!list || !summaryEl) return;

  if (errorMessage) {
    summaryEl.textContent = 'تعذّر الوصول لسجل التهاني حالياً';
    list.innerHTML = `<div class="guestbook-state">${escapeHtml(errorMessage)}</div>`;
    return;
  }

  const summary = computeAttendanceSummary(guestbookEntries);
  if (summary.totalResponses === 0) {
    summaryEl.textContent = 'كن أول من يبارك للعروسين ويؤكد حضوره';
    list.innerHTML = `
      <div class="guestbook-state">
        لا توجد تهانٍ مسجلة بعد — شاركنا فرحتنا ودعواتك الصادقة لحسب الرسول وصفاء!
      </div>
    `;
    return;
  }

  summaryEl.textContent =
    `${toArabicDigits(summary.totalResponses)} مشاركة · ` +
    `${toArabicDigits(summary.totalAttendees)} حاضر متوقع · ` +
    `${toArabicDigits(summary.apologizingCount)} اعتذار مع أطيب التمنيات`;

  list.innerHTML = guestbookEntries
    .map((entry) => {
      const statusText =
        entry.attendance === 'attending'
          ? entry.companions > 0
            ? `سيحضر · مع ${toArabicDigits(entry.companions)} مرافقين`
            : 'سيحضر'
          : 'يعتذر عن الحضور';
      const dateText = formatArabicDate(entry.createdAtMs);
      const deleteBtn = organizerSignedIn
        ? `<button type="button" class="delete-entry-btn" data-delete-id="${escapeHtml(entry.id)}">حذف</button>`
        : '';

      return `
        <article class="guestbook-card">
          <div class="guestbook-card-head">
            <h4 class="guestbook-name">${escapeHtml(entry.guestName)}</h4>
            <span class="guestbook-status">${escapeHtml(statusText)}</span>
          </div>
          ${entry.message ? `<p class="guestbook-message">«${escapeHtml(entry.message)}»</p>` : ''}
          <div class="guestbook-meta-row">
            <span>${escapeHtml(dateText)}</span>
            ${deleteBtn}
          </div>
        </article>
      `;
    })
    .join('');

  list.querySelectorAll<HTMLButtonElement>('[data-delete-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.deleteId;
      if (!id) return;
      btn.disabled = true;
      try {
        await removeGuestbookEntry(id);
        guestbookEntries = guestbookEntries.filter((e) => e.id !== id);
        renderGuestbook();
        showToast('تم حذف المشاركة من السجل.');
      } catch {
        showToast('تعذّر حذف المشاركة، يُرجى التأكد من صلاحية الحساب.');
        btn.disabled = false;
      }
    });
  });
}

async function loadGuestbook(): Promise<void> {
  try {
    guestbookEntries = await fetchGuestbookEntries(80);
    renderGuestbook();
  } catch {
    renderGuestbook('تعذّر تحميل سجل التهاني حالياً، يُرجى المحاولة مجدداً بعد قليل.');
  }
}

function wireRsvpForm(): void {
  const form = document.getElementById('rsvpForm') as HTMLFormElement | null;
  const nameInput = document.getElementById('guestNameInput') as HTMLInputElement | null;
  const companionsField = document.getElementById('companionsField');
  const companionsSelect = document.getElementById('companionsSelect') as HTMLSelectElement | null;
  const messageInput = document.getElementById('guestMessageInput') as HTMLTextAreaElement | null;
  const counterEl = document.getElementById('messageCounter');
  const feedbackEl = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitRsvpBtn') as HTMLButtonElement | null;
  const toggleBtns = document.querySelectorAll<HTMLButtonElement>('[data-attendance]');

  const setFeedback = (text: string, type: 'error' | 'success' | 'none') => {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.className = 'form-feedback';
    if (type === 'error') feedbackEl.classList.add('is-error');
    if (type === 'success') feedbackEl.classList.add('is-success');
  };

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.attendance;
      if (value !== 'attending' && value !== 'apologizing') return;
      selectedAttendance = value;
      toggleBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-checked', String(active));
      });
      if (companionsField) {
        companionsField.hidden = value === 'apologizing';
      }
    });
  });

  messageInput?.addEventListener('input', () => {
    const len = messageInput.value.length;
    if (counterEl) {
      counterEl.textContent = `${toArabicDigits(len)} / ${toArabicDigits(GUESTBOOK_LIMITS.messageMax)}`;
    }
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    setFeedback('', 'none');

    const validation = validateGuestbookInput({
      guestName: nameInput?.value || '',
      attendance: selectedAttendance,
      companions: companionsSelect ? Number(companionsSelect.value) : 0,
      message: messageInput?.value || '',
    });

    if (!validation.ok) {
      setFeedback(validation.error, 'error');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'جارٍ الحفظ...';
    }

    try {
      const created = await createGuestbookEntry(validation.data);
      guestbookEntries = [created, ...guestbookEntries];
      renderGuestbook();
      form.reset();
      selectedAttendance = 'attending';
      toggleBtns.forEach((btn) => {
        const isAttend = btn.dataset.attendance === 'attending';
        btn.classList.toggle('is-active', isAttend);
        btn.setAttribute('aria-checked', String(isAttend));
      });
      if (companionsField) companionsField.hidden = false;
      if (counterEl) {
        counterEl.textContent = `٠ / ${toArabicDigits(GUESTBOOK_LIMITS.messageMax)}`;
      }
      setFeedback('شكرًا لمشاركتك! تم حفظ تأكيد الحضور وتهنئتك بنجاح.', 'success');
      showToast('بارك الله فيك، تم تسجيل مشاركتك في سجل التهاني.');
    } catch {
      setFeedback('حدث خطأ أثناء الحفظ، يُرجى التحقق من الاتصال والمحاولة مرة أخرى.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'إرسال التهنئة وتأكيد الحضور';
      }
    }
  });
}

/* =========================================================================
   NAVIGATION, ORGANIZER AUTH & SCROLL REVEALS
   ========================================================================= */
function wireNavigation(): void {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (!menuBtn || !mobileNav) return;

  const setOpen = (open: boolean) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

function wireOrganizerAuth(): void {
  const btn = document.getElementById('organizerAuthBtn') as HTMLButtonElement | null;
  if (!btn) return;

  subscribeAuth((user) => {
    organizerSignedIn = isOrganizerUser(user);
    btn.textContent = user ? 'تسجيل الخروج' : 'إدارة السجل';
    renderGuestbook();
  });

  btn.addEventListener('click', async () => {
    try {
      if (btn.textContent === 'تسجيل الخروج') {
        await signOutOrganizer();
        showToast('تم تسجيل الخروج.');
      } else {
        const user = await signInOrganizer();
        if (isOrganizerUser(user)) {
          showToast('تم تفعيل صلاحية إدارة وحذف رسائل السجل.');
        } else {
          showToast('تم تسجيل الدخول، ولكن صلاحية الحذف مخصصة لمنظم الحفل فقط.');
        }
      }
    } catch {
      showToast('لم يكتمل تسجيل الدخول.');
    }
  });
}

function initScrollReveals(): void {
  const targets = document.querySelectorAll<HTMLElement>('.reveal');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

function initApp(): void {
  injectOrnaments();
  renderTimeline();
  initLocation();

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  document.getElementById('heroIcsBtn')?.addEventListener('click', downloadIcsFile);
  document.getElementById('footerIcsBtn')?.addEventListener('click', downloadIcsFile);
  document.getElementById('copyWhatsappBtn')?.addEventListener('click', () => void handleCopyWhatsapp());
  document.getElementById('footerWhatsappBtn')?.addEventListener('click', () => void handleCopyWhatsapp());

  wireRsvpForm();
  wireNavigation();
  wireOrganizerAuth();
  initScrollReveals();

  void loadGuestbook();
}

initApp();
