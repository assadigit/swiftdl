# Checkpoint, Push and Release Policy

- At the end of every session: run tests, update changelog/progress/session report, create a descriptive commit and push the working branch to `origin`.
- Never force-push, rewrite shared history or push directly to a protected branch. If remote access fails, keep the local commit and record the exact failure; do not claim a push succeeded.
- Create annotated milestone tags after Sessions 03, 06 and 09, after checking tag collisions. Recommended tags: `toolbar-refinement-s03`, `toolbar-refinement-s06`, `toolbar-refinement-s09`. Push tags.
- Treat milestone tags as durable checkpoints. Do not create a public semantic GitHub release before final tests, VLM acceptance, repository version-policy review and any required owner approval. If a public release is not appropriate, create a clearly named release-candidate tag and document why.
- At each handoff, include branch, commit SHA, push status, tag status, test outcomes, VLM verdict, remaining risks and the full next-session prompt.
