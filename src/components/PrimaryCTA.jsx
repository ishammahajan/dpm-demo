export function PrimaryCTA({ label = 'Get Ingredients', onClick, disabled = false }) {
  return (
    <button
      type="button"
      className="primary-cta"
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  )
}