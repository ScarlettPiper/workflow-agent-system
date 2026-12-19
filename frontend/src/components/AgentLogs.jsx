/**
 * Displays each agent's input/output as it runs — shows the reasoning trail.
 *
 * Props:
 *   logs: Array<{ agentName: string, input: object, output: object }>
 */
function AgentLogs({ logs }) {
  if (!logs || logs.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6">
        <h2 className="font-display text-sm font-600 text-muted uppercase tracking-wide mb-2">
          Agent Logs
        </h2>
        <p className="text-sm text-muted">Logs will appear here once a workflow runs.</p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h2 className="font-display text-sm font-600 text-muted uppercase tracking-wide mb-4">
        Agent Logs
      </h2>
      <div className="space-y-3">
        {logs.map((log, i) => (
          <details
            key={`${log.agentName}-${i}`}
            className="group bg-surfaceAlt border border-border rounded-lg"
            open={i === logs.length - 1}
          >
            <summary className="cursor-pointer list-none flex items-center justify-between px-4 py-3">
              <span className="text-sm font-medium text-white">{log.agentName}</span>
              <span className="text-xs text-muted group-open:rotate-180 transition-transform">
                ▾
              </span>
            </summary>
            <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-muted uppercase tracking-wide mb-1">Input</p>
                <pre className="font-mono text-xs text-white/80 bg-base border border-border rounded-md p-3 overflow-x-auto">
                  {JSON.stringify(log.input, null, 2)}
                </pre>
              </div>
              <div>
                <p className="text-[11px] text-muted uppercase tracking-wide mb-1">Output</p>
                <pre className="font-mono text-xs text-success/90 bg-base border border-border rounded-md p-3 overflow-x-auto">
                  {JSON.stringify(log.output, null, 2)}
                </pre>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

export default AgentLogs;
