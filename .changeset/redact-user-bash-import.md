---
'@spences10/pi-redact': patch
---

Fix `!` commands failing with "Cannot find package
'@earendil-works/pi-coding-agent'" when pi-redact is installed with
`pi install`. The `user_bash` handler now imports Pi's bash operations
statically, so Pi's extension loader supplies the package. Thanks
@gadenbuie for the report and the diagnosis (#711).
