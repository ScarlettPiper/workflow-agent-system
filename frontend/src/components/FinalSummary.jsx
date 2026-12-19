/**
 * Displays the final business summary + underlying statistics.
 *
 * Props:
 *   summary: string
 *   statistics: object
 */
function FinalSummary({ summary, statistics }) {
  if (!summary) return null;

  return (
    <div className="bg-surface border border-accent/30 rounded-xl p-6">
      <h2 className="font-display text-sm font-600 text-accent uppercase tracking-wide mb-3">
        Summary
      </h2>
      <p className="text-white/90 leading-relaxed mb-5">{summary}</p>

      {statistics && (
        <div className="border-t border-border pt-4">
          <p className="text-[11px] text-muted uppercase tracking-wide mb-2">Statistics</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(statistics).map(([key, value]) => (
              <div key={key} className="bg-surfaceAlt border border-border rounded-lg p-3">
                <p className="text-[11px] text-muted truncate">{key}</p>
                <p className="text-sm font-display font-600 text-white mt-1">
                  {String(value)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FinalSummary;
