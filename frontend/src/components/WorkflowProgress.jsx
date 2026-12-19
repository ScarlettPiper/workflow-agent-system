const STAGES = [
  { key: "TaskAgent", label: "Task Agent", detail: "Understanding intent" },
  { key: "DecisionAgent", label: "Decision Agent", detail: "Selecting pipeline" },
  { key: "ExecutionAgent", label: "Execution Agent", detail: "Processing data" },
  { key: "SummaryAgent", label: "Summary Agent", detail: "Writing summary" },
];

/**
 * Visual pipeline stepper. Shows all 4 agent stages as connected nodes.
 * A stage is "done" once its agentName appears in completedAgents,
 * "active" if it's the next one in line, and "idle" otherwise.
 *
 * Props:
 *   status: "idle" | "processing" | "completed" | "failed"
 *   completedAgents: string[] - agentNames that have finished (from agentLogs so far)
 */
function WorkflowProgress({ status, completedAgents = [] }) {
  const activeIndex = completedAgents.length; // index of the stage currently running

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h2 className="font-display text-sm font-600 text-muted uppercase tracking-wide mb-5">
        Pipeline Progress
      </h2>

      <div className="flex items-center justify-between">
        {STAGES.map((stage, index) => {
          const isDone = completedAgents.includes(stage.key);
          const isActive = !isDone && index === activeIndex && status === "processing";
          const isFailed = status === "failed" && !isDone && index === activeIndex;

          let nodeClasses = "border-border text-muted"; // idle
          if (isDone) nodeClasses = "border-success bg-success/10 text-success";
          if (isActive) nodeClasses = "border-accent bg-accent/10 text-accent pulse-active";
          if (isFailed) nodeClasses = "border-danger bg-danger/10 text-danger";

          return (
            <div key={stage.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center text-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-display font-600 text-sm ${nodeClasses}`}
                >
                  {isDone ? "✓" : index + 1}
                </div>
                <span className="mt-2 text-xs font-medium text-white">{stage.label}</span>
                <span className="text-[11px] text-muted mt-0.5">{stage.detail}</span>
              </div>

              {index < STAGES.length - 1 && (
                <div
                  className={`h-px flex-1 -mt-6 ${
                    isDone ? "bg-success" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WorkflowProgress;
