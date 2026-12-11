import Icon from './Icon.jsx';
import { Modal } from './ui.jsx';

/** In-app replacement for the browser's confirm() popup. */
export default function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onCancel, onConfirm }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p><Icon name="alert" size={16} /> {message}</p>
      <div className="btn-row btn-row--end">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn--primary" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}