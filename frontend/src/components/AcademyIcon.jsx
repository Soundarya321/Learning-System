const icons = {
  compass: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M14.8 9.2l-2.2 5.6-5.4 2.2 2.2-5.6 5.4-2.2z" />
    </>
  ),
  play: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="3" />
      <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none" />
    </>
  ),
  chart: (
    <>
      <path d="M5 19V9" />
      <path d="M12 19V5" />
      <path d="M19 19v-7" />
      <path d="M4 19h16" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M9.5 12.5L8 20l4-2 4 2-1.5-7.5" />
    </>
  ),
  users: (
    <>
      <path d="M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" />
      <circle cx="10" cy="8" r="3" />
      <path d="M20 19v-1a4 4 0 0 0-3-3.87" />
      <path d="M15 5.13A3 3 0 0 1 15 11" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <path d="M9.5 12l1.6 1.6 3.4-3.8" />
    </>
  ),
  book: (
    <>
      <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5z" />
      <path d="M5 4.5V20a2 2 0 0 0 2 2" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3L12 3z" />
    </>
  ),
};

const AcademyIcon = ({ name, className = "" }) => (
  <span className={`icon-shell ${className}`.trim()} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icons[name] || icons.spark}
    </svg>
  </span>
);

export default AcademyIcon;