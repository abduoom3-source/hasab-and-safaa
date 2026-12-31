/**
 * زخارف إسلامية وسودانية ملكية متناظرة باللون الذهبي اللامع (SVG خفيف وسريع التحميل).
 */

export const CORNER_ORNAMENT_SVG = `
<svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M2 86V14C2 7.37258 7.37258 2 14 2H86" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.9"/>
  <path d="M10 74V18C10 13.5817 13.5817 10 18 10H74" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.55"/>
  <path d="M2 28C16 28 28 16 28 2" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.75"/>
  <path d="M18 18L26 26L18 34L10 26L18 18Z" stroke="currentColor" stroke-width="1" stroke-opacity="0.8"/>
  <path d="M26 10L34 18L26 26L18 18L26 10Z" stroke="currentColor" stroke-width="1" stroke-opacity="0.8"/>
  <circle cx="18" cy="18" r="2.2" fill="currentColor" fill-opacity="0.95"/>
  <path d="M2 46L10 38L18 46" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.6"/>
  <path d="M46 2L38 10L46 18" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.6"/>
</svg>
`;

export const GOLD_DIVIDER_SVG = `
<svg viewBox="0 0 320 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <line x1="0" y1="14" x2="122" y2="14" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.55"/>
  <line x1="198" y1="14" x2="320" y2="14" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.55"/>
  <path d="M160 2L170 14L160 26L150 14L160 2Z" stroke="currentColor" stroke-width="1.2"/>
  <path d="M160 6L166 14L160 22L154 14L160 6Z" fill="currentColor" fill-opacity="0.22"/>
  <circle cx="160" cy="14" r="2.3" fill="currentColor"/>
  <path d="M128 14L136 9L144 14L136 19L128 14Z" stroke="currentColor" stroke-width="1" stroke-opacity="0.85"/>
  <path d="M176 14L184 9L192 14L184 19L176 14Z" stroke="currentColor" stroke-width="1" stroke-opacity="0.85"/>
  <circle cx="122" cy="14" r="1.8" fill="currentColor" fill-opacity="0.7"/>
  <circle cx="198" cy="14" r="1.8" fill="currentColor" fill-opacity="0.7"/>
</svg>
`;

export const ROYAL_STAR_CREST_SVG = `
<svg viewBox="0 0 96 52" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M12 26H32M64 26H84" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.55"/>
  <path d="M48 6L53.5 19L67 19L56.5 27L60.5 40L48 32L35.5 40L39.5 27L29 19L42.5 19L48 6Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" fill="currentColor" fill-opacity="0.1"/>
  <path d="M48 11L58 26L48 41L38 26L48 11Z" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.7"/>
  <circle cx="48" cy="26" r="3" fill="currentColor"/>
  <circle cx="10" cy="26" r="1.8" fill="currentColor" fill-opacity="0.65"/>
  <circle cx="86" cy="26" r="1.8" fill="currentColor" fill-opacity="0.65"/>
</svg>
`;

export const ROYAL_SEAL_SVG = `
<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="32" cy="32" r="29" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.75"/>
  <circle cx="32" cy="32" r="24" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2 3" stroke-opacity="0.6"/>
  <path d="M32 10L38 26L54 32L38 38L32 54L26 38L10 32L26 26L32 10Z" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity="0.12"/>
  <rect x="23" y="23" width="18" height="18" transform="rotate(45 32 32)" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.75"/>
  <circle cx="32" cy="32" r="3" fill="currentColor"/>
</svg>
`;

export const TIMELINE_ICONS = {
  arrival: `
    <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7 30V18C7 11.9249 11.9249 7 18 7C24.0751 7 29 11.9249 29 18V30" stroke="currentColor" stroke-width="1.3"/>
      <path d="M12 30V19C12 15.6863 14.6863 13 18 13C21.3137 13 24 15.6863 24 19V30" stroke="currentColor" stroke-width="1"/>
      <path d="M4 30H32" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="18" cy="4.5" r="1.5" fill="currentColor"/>
    </svg>
  `,
  ceremony: `
    <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="20" r="8" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="22" cy="20" r="8" stroke="currentColor" stroke-width="1.3"/>
      <path d="M18 8L20.5 11.5L18 15L15.5 11.5L18 8Z" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity="0.25"/>
      <circle cx="18" cy="6" r="1.2" fill="currentColor"/>
    </svg>
  `,
  farewell: `
    <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M23.5 9C18.5 9 14.5 13 14.5 18C14.5 23 18.5 27 23.5 27C25.2 27 26.8 26.5 28.2 25.6C26.1 28.3 22.8 30 19 30C12.3726 30 7 24.6274 7 18C7 11.3726 12.3726 6 19 6C22.8 6 26.1 7.7 28.2 10.4C26.8 9.5 25.2 9 23.5 9Z" stroke="currentColor" stroke-width="1.3" fill="currentColor" fill-opacity="0.12"/>
      <path d="M25 14L26.2 17L29.2 18L26.2 19L25 22L23.8 19L20.8 18L23.8 17L25 14Z" fill="currentColor"/>
    </svg>
  `,
} as const;
