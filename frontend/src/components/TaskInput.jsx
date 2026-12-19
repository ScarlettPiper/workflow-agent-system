const EXAMPLE_TASKS = [
  "Analyze customer feedback",
  "Summarize sales report",
  "Generate attendance report",
];

/**
 * Text input where the user types their task in natural language.
 *
 * Props:
 *   value: string
 *   onChange: (value: string) => void
 *   disabled: boolean
 */
function TaskInput({ value, onChange, disabled }) {
  return (
    <div>
      <label htmlFor="task-input" className="block text-sm font-medium text-muted mb-2">
        What do you need done?
      </label>
      <textarea
        id="task-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="e.g. Analyze customer feedback"
        rows={2}
        className="w-full bg-surfaceAlt border border-border rounded-lg px-4 py-3 text-white placeholder:text-muted/60 resize-none focus-visible:outline-none disabled:opacity-50"
      />
      <div className="flex flex-wrap gap-2 mt-3">
        {EXAMPLE_TASKS.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onChange(example)}
            disabled={disabled}
            className="text-xs px-3 py-1.5 rounded-full border border-border text-muted hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TaskInput;
