export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className={`toast ${toast.type}`} role="status">
      <span>{toast.message}</span>
      <button
        type="button"
        className="link-btn"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        Close
      </button>
    </div>
  );
}
