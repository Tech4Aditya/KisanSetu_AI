# Security Policy

KisanSetu is developed by **AGILE**. We appreciate responsible reports that
help protect users and the project.

## Supported versions

Security fixes are currently considered for the latest version on the default
branch. This is an early-stage project and does not currently publish a formal
long-term support schedule.

| Version | Security updates |
|---|---|
| Latest default branch | Best effort |
| Older snapshots/releases | Not guaranteed |

## Reporting a vulnerability

**Please do not report exploitable security vulnerabilities in public issues,
pull requests or public discussions.**

Until a private security contact is configured, use GitHub's **Report a
vulnerability** feature in the repository's Security tab, if enabled. If that
feature is unavailable, contact the repository maintainers privately through
their GitHub profile and request a secure channel. Do not include exploit
details in a public message.

When reporting, include:

- A concise description and potential impact.
- Affected commit, version, endpoint or component.
- Reproduction steps or a minimal proof of concept.
- Relevant logs or screenshots, after removing secrets and personal data.
- Any suggested mitigation, if known.

Please allow maintainers reasonable time to investigate and coordinate a fix
before public disclosure.

## Scope and current security limitations

KisanSetu is an MVP/hackathon build. It is not currently represented as
production-hardened. In particular:

- Authentication and per-farmer authorization are not implemented.
- The latest farm profile workflow must not be treated as multi-tenant data
  isolation.
- Default environment values are for local development only.
- External API availability and returned data are outside this project's
  control.
- No formal penetration test or independent security audit is claimed.

Do not deploy this build with real or sensitive farmer data until appropriate
authentication, authorization, access controls, secure deployment settings,
backups, monitoring and privacy controls have been implemented and reviewed.

## Secret and data handling

- Never commit `.env`, credentials, tokens, private keys or database dumps.
- Rotate any credential that is accidentally exposed.
- Do not submit real farmer names, phone numbers, precise addresses, financial
  records or other personal data in public bug reports.
- Use synthetic data when creating issues, tests and screenshots.
- Keep dependencies updated and review security advisories for the stack.

## Acknowledgement

With the reporter's permission, AGILE may acknowledge responsible disclosures
in release notes or project documentation.
