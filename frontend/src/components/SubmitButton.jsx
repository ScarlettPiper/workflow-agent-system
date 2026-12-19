/**
 * Submit button that triggers workflow execution.
 *
 * Props:
 *   onClick: () => void
 *   loading: boolean
 *   disabled: boolean
 */
function SubmitButton({ onClick, loading, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="mt-4 w-full sm:w-auto px-6 py-3 rounded-lg bg-accent text-base font-display font-600 text-sm hover:bg-accent/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {loading ? "Running workflow…" : "Run workflow"}
    </button>
  );
}

export default SubmitButton;
