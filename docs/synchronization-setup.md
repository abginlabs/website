# Website synchronization

The Website receiver accepts the Core `abgin-website-handoff` repository dispatch envelope at schema 1. The dispatch envelope and the handoff manifest are versioned separately. The receiver verifies documentation manifests at schemas 1 and 2, including schema 2 updates to an already verified stable, prerelease, or archived context. A schema 1 release manifest can enter the local synthetic fixture path only. Production release verification requires a separately approved live publication evidence adapter.

The live pair is `abginlabs/abgin` (repository ID `1480513076`) and `abginlabs/website` (repository ID `1480514377`). Their Git histories start at their official initial commits. The existing private candidate lock preserves its recorded package, documentation and archive identities. It remains usable for local Website development until the replacement context is reviewed.

## Prepare a replacement candidate

After independent acceptance of an immutable Core commit, generate the candidate ZIP in Core and obtain its expected SHA-256 independently. Run the following in a disposable Website checkout. Use a new path for the lock and verifier outputs.

```sh
node scripts/prepare-candidate.mjs --archive <candidate-zip> --sha256 <approved-sha256> --core <reviewed-core-checkout> --revision <approved-core-sha> --mode official --out .review/proposed-framework.lock.json
node scripts/sync/verifier-pin.mjs --core <reviewed-core-checkout> --revision <approved-core-sha> --mode official --out .review/proposed-core-verifier.json
```

These commands produce review inputs outside the active configuration. Review the lock, verifier closure digests and approval record before copying the proposed lock to `framework.lock.json` in the disposable checkout. Prepare the six exact tarballs from the ZIP and use the pinned pnpm version. Regenerate `pnpm-lock.yaml` for the changed tarball integrity and install with an empty `node_modules` and virtual store. The previous installation can contain different bytes at the same package version and path.

```sh
pnpm candidate:prepare <candidate-zip>
pnpm install --lockfile-only --no-frozen-lockfile
pnpm install --frozen-lockfile
pnpm candidate:verify-installed
pnpm content:prepare --core <reviewed-core-checkout>
pnpm verify
pnpm versions:verify
pnpm changelog:verify
pnpm search:verify
pnpm test:browser --project chromium
```

Review the regenerated lock and snapshot together. Accept the new candidate only after confirming the verified archive and matching package, documentation, and source proof. Install the independently reviewed verifier record in `contracts/core-verifier.json` after that Core commit is accessible from the official GitHub repository. The hosted receiver checks the committed pin and the official candidate before retrieval. Subsequent documentation-only updates still require the exact approved predecessor and package identities.

For an offline rehearsal, use `--mode rehearsal` in both preparation commands and enable `ABGIN_CANDIDATE_REHEARSAL=1` only in the isolated local Website checkout. Its source references identify local Git objects and use a reserved domain until the official immutable revision is available on GitHub. Hosted verification rejects a rehearsal candidate or verifier pin.

## Protected inputs

Configure the `website-sync-verification` GitHub Actions environment for the Website repository with required maintainer review, restricted deployment branches, and self-review disabled where supported. The environment and its rules need to be configured and checked in GitHub before an authorized rehearsal.

| Name                              | Location                                   | Value                                                                                                          |
| --------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `ABGIN_SYNC_CORE_READ_TOKEN`      | Environment secret                         | Short-lived credential scoped to `abginlabs/abgin` with Actions and Contents read access.                      |
| `ABGIN_SYNC_TRUST_JSON`           | Environment secret                         | The independently approved exact JSON for this run, matching the fields below.                                 |
| `ABGIN_SYNC_TRUST_SHA256`         | Environment variable                       | Lowercase SHA-256 of those exact trust record bytes, supplied through the protected maintainer process.        |
| `ABGIN_SYNC_APPROVAL_JSON`        | Environment secret                         | Exact bytes of the approved Core approval record. The trust record pins their SHA-256 and the approval ID.     |
| `ABGIN_CANDIDATE_ARCHIVE_URL`     | Environment secret and existing CI secret  | Read-only HTTPS location for the original private candidate ZIP pinned by the Website framework lock.          |
| `ABGIN_SYNC_RETAINED_ARCHIVE_URL` | Environment secret when needed             | Read-only HTTPS location for the original publication ZIP independently bound to an existing released context. |
| `ABGIN_RELEASED_ARCHIVE_BASE_URL` | Variable for verification jobs when needed | Durable HTTPS base URL for retained archives of registered released contexts.                                  |

Use the protected Core approval process and independently verified Core workflow run data to assemble the Website trust record. Copy the original approval record without changing whitespace or line endings. Protect the record, its digest, and the approval bytes with maintainer-controlled configuration. The dispatch and uploaded artifact provide corroborating inputs.

Required trust keys are `repositoryId`, `workflowId`, `workflowRevision`, `runId`, `runAttempt`, `artifactId`, `artifactSha256`, `manifestDigest`, `approvalId`, and `approvalSha256`. For released documentation, add `publicationSha256`. GitHub identifiers are decimal strings, the attempt is a positive integer, and the authorized workflow revision is a full lowercase commit SHA. The receiver verifies the Core workflow path and the exact successful workflow attempt against the GitHub API. Then it checks artifact ownership, expiration and digests before verifying the Core approval and portable source evidence. [GitHub workflow runs API](https://docs.github.com/en/rest/actions/workflow-runs) · [GitHub Actions artifacts API](https://docs.github.com/en/rest/actions/artifacts)

The release-context registry also records each context's original publication identity. For builds and normal Website CI, store each retained ZIP at `<ABGIN_RELEASED_ARCHIVE_BASE_URL>/<sha256>.zip`, where the filename is the original approved ZIP SHA-256. The Website verifies the ZIP and the original manifest, evidence, and six package archives against the context lock. Keep durable storage access and historical build retention independent from the seven-day Core Actions artifact.

## Verification and review

The hosted manual path accepts the exact Core dispatch JSON and runs the same protected retrieval and verification as repository dispatch. Keep the sender in its accepted dry-run mode during local development. Run the following only with a protected, independently pinned input bundle, the original private package archive held by that bundle, and the reviewed Core checkout. Set the approved trust digest in the environment. Store inputs and output in private directories outside the public Website paths.

```sh
pnpm sync:verify --bundle <private-input-directory> --core <reviewed-core-checkout>
pnpm sync:prepare --bundle <private-input-directory> --core <reviewed-core-checkout> --out <new-private-proposal-directory>
pnpm sync:dry-run --proposal <private-proposal-directory>/proposal.json
```

In the workflow, `sync:receive` prepares this bundle from an authenticated Core Actions run. Verify and prepare read exact immutable files from the independently pinned Core verifier revision and check every file digest before importing code. The current public repositories require approved private artifact storage before an authorized hosted rehearsal. Normal Website builds use the prepared content snapshot and its locked packages independently of the Core checkout.

Review the patch, proposal metadata, and draft pull request description against the current Website base. Apply an approved patch only on a trusted review branch and run normal Website verification against the latest target branch. The current workflow prepares a private review artifact and a dry-run request description. The local delivery adapter accepts an injected test transport.

For a future authorized delivery job, use a separate GitHub App installation limited to the Website repository with Contents write and Pull requests write. Scope installation tokens to branch and draft PR operations, and keep the delivery job separate from retrieval, installation, and build steps. Use a same-repository head branch so the existing `pull_request` workflow can access the approved candidate archive. Trigger subsequent runs through an authorized App where required and confirm the normal **Verify Website** check before merge. GitHub restricts workflow chaining from the default `GITHUB_TOKEN` and may require approval for workflow runs triggered by such a token on pull requests. [GitHub token and workflow events](https://docs.github.com/en/actions/concepts/security/github_token) · [GitHub pull requests API](https://docs.github.com/en/rest/pulls/pulls)

Complete a separately authorized hosted rehearsal before enabling remote delivery. Confirm the protected environment rules, event identity, temporary artifact access, private proposal retention, stale-base rejection, and the normal pull request checks in GitHub.
