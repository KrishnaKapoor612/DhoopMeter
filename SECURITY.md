# Security
Report issues privately via a maintainer-confirmed contact; never post keys or personal data in issues.
- Never commit .env, private keys, credentials or subscriber addresses. Rotate previously shared IoT keys.
- Use SDK credential provider chain and scoped IAM/IoT policies; verify identity/region.
- Local guard on chat/speak/cloud-demo/demo-alert and SNS origin checks is not production security. Don't expose Flask dev server publicly.
- Earlier state/forecast API public per supplied template; voice IAM protected. Configure cost limits and access before public use.
- SNS single configured subscriber; no per-user routing. Use consenting confirmed operator inbox.
- Treat AI and client context as untrusted. Minimize personal data and logging.
- Raw data ignored from Git by default; third-party terms apply.
