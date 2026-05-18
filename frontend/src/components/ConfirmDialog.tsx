import type { ReactNode } from 'react';

const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  busy,
  children,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  busy?: boolean;
  children?: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <section className="modal-card page-stack">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Mock payment</p>
            <h2>{title}</h2>
            {description && <p className="page-copy">{description}</p>}
          </div>
        </div>
        {children}
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="primary-button" disabled={busy} onClick={onConfirm}>
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
};

export default ConfirmDialog;
