---
'@spences10/pi-redact': patch
---

Keep the scheme and host readable when masking URL credentials, so
`https://user:pass@host` becomes `https://[REDACTED:…]@host`. Name the
credential when a sensitive field holds a recognised one, such as
`[REDACTED:JWT]` instead of `[REDACTED:Generic Password Field]`.
Thanks @HyeAnn-Lee for reporting both and suggesting fixes (#753,
#754).
