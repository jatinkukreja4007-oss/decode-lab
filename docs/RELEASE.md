# Maintainer release checklist and GitHub Pages

**No remote operation has been performed.** The package is private in npm to prevent accidental publication. This does not prevent a public source repository. The proposed owner is `jatinkukreja4007-oss` and repository name is `decode-lab`.

## 1. Local review

- [ ] Extract to a new folder, read the source, review the MIT license and third-party notices and confirm all included material is approved for public release.
- [ ] Follow the README clean setup. Run schema checks, lint, tests, Java examples, typecheck and the production build. Inspect screenshots and QA limitations. Regenerate sheets for changes.
- [ ] Confirm the title, canonical base, local icon, Open Graph image and intended URLs. Test deep links on a subpath, print styles, mobile navigation, storage-disabled fallback and reset.
- [ ] Resolve critical defects and advisories. Check there are no private files, API keys or personal progress exports. Review optional CI tool versions, GitHub Actions permissions, hosting terms and current account quotas. Keep services disabled if cost or permissions are unclear.

To preview with public metadata without publishing, use a configured HTTPS base ending in a slash. In PowerShell use the following.

```powershell
$env:PUBLIC_URL = "https://jatinkukreja4007-oss.github.io/decode-lab/"
npm run build
Remove-Item Env:PUBLIC_URL
npm run preview
```

On macOS or Linux use `PUBLIC_URL=https://jatinkukreja4007-oss.github.io/decode-lab/ npm run build`. Open [local subpath](http://127.0.0.1:4173/decode-lab/#/notes/recursion) and reload. Only the root HTML is included in the sitemap. Hash fragments are client-side views.

## 2. Local Git commands

Only run in your extracted source directory after checking that it is outside any other checkout. The source package contains no hidden Git history.

```sh
git init -b main
git status --short
git add .
git diff --cached --stat
git diff --cached --check
git commit -m "Prepare Decode Lab 1.0.0 release candidate"
```

Review staged files before committing. Use your own identity and current date. Keep `dist/`, `drafts/`, local secrets and QA dependencies untracked.

## 3. Future owner-authorized upload

These commands contact GitHub. Only use them if you decide to publish and have created an **empty** repository with the intended owner, name, audience and Actions settings. Check that a repository does not already contain work. Do not force-push.

```sh
git remote add origin https://github.com/jatinkukreja4007-oss/decode-lab.git
git remote -v
git push -u origin main
```

Before making the repository public, confirm its visibility and private reporting settings. CI triggers on push, pull requests and manual runs when enabled. Deployment is manual. Adjust or disable Actions before upload if necessary.

## 4. Future deployment and verification

1. Enable Pages with **GitHub Actions** as its source in the repository’s Pages settings. Allow the github-pages environment to deploy from main and set any desired approvals.
2. Wait for the verification workflow on the exact commit. Check the reviewed main branch, then manually run **Publish reviewed Pages build**. The workflow uses the base provided by Pages and uploads only `dist/`.
3. Confirm the URL reported by GitHub. The intended URL is `https://jatinkukreja4007-oss.github.io/decode-lab/`, pending deployment. Open a private window, verify a copied note link, direct reload, social image and PDF, and run the student walkthrough.
4. Only after a successful review, update pending links in the site, changelog and evidence log. Record the real date and commit. Tag the actual reviewed revision if desired, e.g. `git tag -a v1.0.0-rc.1 -m "Decode Lab release candidate"` followed by `git push origin v1.0.0-rc.1`. Write release notes with known limits and verification results. Approval for a repository does not automatically approve promotion or integrations.
5. If a release breaks a journey, revert the offending change in a new commit, review CI, then rerun the manual deployment. Preserve prior tags and never rewrite shared history.
