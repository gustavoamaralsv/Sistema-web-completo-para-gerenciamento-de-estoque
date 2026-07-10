import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Alert({ type = 'error', message, onClose }) {
  if (!message) return null;

  const styles = {
    error:   'bg-red-50 border-red-100 text-red-700',
    success: 'bg-emerald-50 border-emerald-100 text-emerald-700',
  };
  const Icon = type === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div className={`flex items-start gap-2.5 px-4 py-3 rounded-lg border text-sm ${styles[type]}`}>
      <Icon size={15} className="mt-0.5 shrink-0" />
      <span className="flex-1 leading-snug">{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 opacity-50 hover:opacity-100 transition-opacity mt-0.5"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
