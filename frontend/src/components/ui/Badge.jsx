export default function Badge({ children, variant = 'default' }) {
  const variants = {
    default: 'bg-gray-100 text-gray-600 ring-gray-200',
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    danger:  'bg-red-50 text-red-600 ring-red-100',
    warning: 'bg-amber-50 text-amber-700 ring-amber-100',
    info:    'bg-blue-50 text-blue-700 ring-blue-100',
    brand:   'bg-brand-50 text-brand-700 ring-brand-100',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ring-1 ring-inset ${variants[variant]}`}
    >
      {children}
    </span>
  );
}
