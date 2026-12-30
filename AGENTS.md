# Agent rules for todo-api

- Never edit anything under `.github/workflows/`; a person owns the pipelines.
- Never open or update a pull request from automation, and never push a branch: a person does both.
- Our CI runs only when a pull request is ready for review: do not rely on checks for draft pull requests.
- Keep the Worker free of dependencies: the code uses only the standard Worker APIs.
