import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-4">
        <div className="shrink-0 mt-0.5 flex items-center justify-center w-9 h-9 rounded-full bg-red-50">
          <AlertTriangle size={17} className="text-red-500" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
          <div className="flex justify-end gap-2.5 mt-6">
            <Button variant="secondary" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={onConfirm} disabled={loading}>
              {loading ? 'Excluindo...' : 'Sim, excluir'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
