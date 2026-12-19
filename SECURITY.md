# Security

The current candidate is the review target. No public security advisory channel has been confirmed. Avoid posting exploit details, private examples, backups, credentials or tokens in public issues. After repository setup, enable GitHub private vulnerability reporting and use the private report action if available. Until then, send a brief request for a private reporting channel to [the creator](https://www.instagram.com/decodewith.jatin/) without sensitive details.

On an agreed private channel, include the affected release, route, minimal benign reproduction, user impact and browser. The maintainer should reproduce in an isolated checkout, minimize collected data, assess scope, coordinate a fix and regression test, and communicate when an update is available. If a real secret is exposed, revoke it at its issuer and remove it from distributed artifacts.

## Release review

- Read changed build scripts, code examples and CI inputs before executing them. Java and Python checks run repository examples locally. Use isolated, unprivileged CI for untrusted patches. Never add secrets or pull_request_target to a code-executing PR job.
- Check changed manifests, lockfiles, action references, provenance and asset licenses. The production manifest currently has zero dependencies. Lint rejects unexpected lock entries and scans common secret signatures. Review the whole diff as well.
- Where approved for future network use, check advisories, use npm audit for any new dependency tree, review development tooling separately and pin actions to reviewed immutable revisions. Record the result and date. For critical findings, hold release, remove or update the affected component, rebuild and retest from a clean checkout.
- Keep runtime inputs bounded and escaped. Review new rendering code, share links, imports, JSON keys and any new network request. Never run learner code in the browser or in a release job.
