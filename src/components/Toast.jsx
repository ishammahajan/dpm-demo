export function Toast({ message, isVisible = false }) {
  if (!isVisible || !message) {
    return null;
  }

  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}
