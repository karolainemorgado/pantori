// Composição bentô 2x2 dos estados vazios (Empty state shapes no Figma).
export function EmptyShapes({ className }) {
  return (
    <svg viewBox="0 0 132 132" width="132" height="132" className={className} aria-hidden>
      <path d="M0 64C0 47.03 6.74 30.75 18.75 18.75C30.75 6.74 47.03 0 64 0V64H0Z" fill="var(--ultramar-600)" />
      <circle cx="100" cy="32" r="32" fill="var(--powder-300)" />
      <rect y="68" width="64" height="64" rx="18" fill="var(--powder-100)" />
      <path d="M68 68H100C117.67 68 132 82.33 132 100C132 117.67 117.67 132 100 132H68V68Z" fill="var(--ultramar-400)" />
    </svg>
  );
}
