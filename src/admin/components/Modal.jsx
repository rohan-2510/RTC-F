import { FaTimes } from 'react-icons/fa';

export function Modal({ open, title, onClose, children, footer, small = false }) {
  if (!open) return null;

  return (
    <div className="admin-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`admin-modal ${small ? 'admin-modal--sm' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-modal__header">
          <h3 className="admin-modal__title">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close modal">
            <FaTimes size={16} />
          </button>
        </div>
        <div className="admin-modal__body">{children}</div>
        {footer && <div className="admin-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
