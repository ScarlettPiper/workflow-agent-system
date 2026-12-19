const STATUS_STYLES = {
  completed: "text-success bg-success/10 border-success/30",
  failed: "text-danger bg-danger/10 border-danger/30",
  processing: "text-accent bg-accent/10 border-accent/30",
  pending: "text-muted bg-surfaceAlt border-border",
};

/**
 * Lists past workflow runs. Clicking one loads its full detail.
 *
 * Props:
 *   history: Array<{ _id, userTask, status, executionTimeMs, timestamp }>
 *   onSelect: (id: string) => void
 *   selectedId: string | null
 */
function WorkflowHistory({ history, onSelect, selectedId }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h2 className="font-display text-sm font-600 text-muted uppercase tracking-wide mb-4">
        Workflow History
      </h2>

      {(!history || history.length === 0) && (
        <p className="text-sm text-muted">No workflows yet. Run one to see it here.</p>
      )}

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {history?.map((item) => (
          <button
            key={item._id}
            onClick={() => onSelect(item._id)}
            className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
              selectedId === item._id
                ? "border-accent bg-accent/5"
                : "border-border bg-surfaceAlt hover:border-accent/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-white truncate">{item.userTask}</p>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full border shrink-0 ${
                  STATUS_STYLES[item.status] || STATUS_STYLES.pending
                }`}
              >
                {item.status}
              </span>
            </div>
            <p className="text-[11px] text-muted mt-1">
              {new Date(item.timestamp).toLocaleString()}
              {item.executionTimeMs ? ` · ${item.executionTimeMs}ms` : ""}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default WorkflowHistory;
