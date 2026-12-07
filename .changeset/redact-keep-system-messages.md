---
'@spences10/pi-redact': patch
---

Stop breaking the prompt cache. Redaction of request messages now runs
only in `context_with_system`, keeps messages with nothing to redact as
the same objects, and returns nothing when no message changed. The old
`context` handler made Pi merge its system messages on every request,
so each `tool_search` load rewrote the cached prompt prefix. Thanks
@tekumara for the report and the analysis (#716, #717).
