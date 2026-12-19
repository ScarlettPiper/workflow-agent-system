# MongoDB Schema Notes

MongoDB itself runs as a separate process (local `mongod` or Atlas) — this file just documents the shape of each collection used by the backend. The actual schemas live in `backend/src/models/`.

## `workflows`

One document per user task submission.

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Auto-generated workflow id |
| `userTask` | String | The raw task text the user submitted |
| `status` | String | `pending` \| `processing` \| `completed` \| `failed` |
| `executionTimeMs` | Number | Total time taken, set once the workflow finishes |
| `timestamp` | Date | Defaults to creation time |

Indexed on `timestamp` (descending) for the `GET /history` sort.

## `agent_logs`

One document per agent execution within a workflow (4 per completed workflow).

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workflowId` | ObjectId | References `workflows._id` |
| `agentName` | String | `TaskAgent` \| `DecisionAgent` \| `ExecutionAgent` \| `SummaryAgent` |
| `input` | Mixed | Whatever JSON that agent received |
| `output` | Mixed | Whatever JSON that agent returned |
| `timestamp` | Date | |

Indexed on `workflowId` for fast lookups via `GET /workflow/:id`.

## `results`

One document per completed workflow — the final output.

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `workflowId` | ObjectId | References `workflows._id` |
| `finalSummary` | String | Gemini-written business summary |
| `statistics` | Mixed | Structured stats computed by ExecutionAgent |
| `timestamp` | Date | |

Indexed on `workflowId` for fast lookups via `GET /workflow/:id`.
