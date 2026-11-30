# ORIN Commerce Orchestration Demo

Follow a simulated commerce task through a queue, a specialist worker, and human review.

## Run locally

Clone or download this repository and open `index.html` in a browser. The demo runs locally with fictional data. Refresh the page to reset the sample state.

## Try the workflow

1. Run the sample job to see the planner and worker prepare a dry-run result.
2. Approve or requeue the result and check the event trail.
3. Queue a new job in External write request mode to see the guard block it before worker execution.

## Demo scope

Agent roles, permissions, worker output, and human approvals are simulated with local rules.
