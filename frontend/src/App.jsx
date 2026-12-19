import { useState, useEffect, useCallback } from "react";
import TaskInput from "./components/TaskInput";
import SubmitButton from "./components/SubmitButton";
import WorkflowProgress from "./components/WorkflowProgress";
import AgentLogs from "./components/AgentLogs";
import FinalSummary from "./components/FinalSummary";
import WorkflowHistory from "./components/WorkflowHistory";
import { submitWorkflow, fetchHistory, fetchWorkflowById } from "./services/api";

function App() {
  const [task, setTask] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | completed | failed
  const [agentLogs, setAgentLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [error, setError] = useState(null);

  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = await fetchHistory();
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history:", err.message);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleSubmit() {
    if (!task.trim()) return;

    setStatus("processing");
    setAgentLogs([]);
    setSummary(null);
    setStatistics(null);
    setError(null);
    setSelectedId(null);

    try {
      const result = await submitWorkflow(task);
      setAgentLogs(result.agentLogs || []);
      setSummary(result.summary);
      setStatistics(result.statistics);
      setStatus("completed");
      loadHistory();
    } catch (err) {
      setStatus("failed");
      setError(err.response?.data?.error || err.message || "Something went wrong.");
    }
  }

  async function handleSelectHistoryItem(id) {
    setSelectedId(id);
    try {
      const detail = await fetchWorkflowById(id);
      setTask(detail.workflow.userTask);
      setAgentLogs(detail.agentLogs || []);
      setSummary(detail.result?.finalSummary || null);
      setStatistics(detail.result?.statistics || null);
      setStatus(detail.workflow.status);
    } catch (err) {
      console.error("Failed to load workflow detail:", err.message);
    }
  }

  const completedAgents = agentLogs.map((log) => log.agentName);

  return (
    <div className="min-h-screen bg-base">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <h1 className="font-display text-2xl font-700 text-white">
            Intelligent Workflow Agent System
          </h1>
          <p className="text-sm text-muted mt-1">
            Multi-agent workflow automation powered by Google Gemini
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface border border-border rounded-xl p-6">
            <TaskInput value={task} onChange={setTask} disabled={status === "processing"} />
            <SubmitButton
              onClick={handleSubmit}
              loading={status === "processing"}
              disabled={!task.trim()}
            />
            {error && (
              <p className="text-sm text-danger mt-3">
                {error}
              </p>
            )}
          </div>

          <WorkflowProgress status={status} completedAgents={completedAgents} />

          <FinalSummary summary={summary} statistics={statistics} />

          <AgentLogs logs={agentLogs} />
        </div>

        <div className="lg:col-span-1">
          <WorkflowHistory history={history} onSelect={handleSelectHistoryItem} selectedId={selectedId} />
        </div>
      </main>
    </div>
  );
}

export default App;
