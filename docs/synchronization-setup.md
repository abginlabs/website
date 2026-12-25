# Website synchronization

The private handoff receiver accepts the Core `abgin-website-handoff` repository dispatch envelope at schema 2. The dispatch envelope and the handoff manifest are versioned separately. The receiver verifies documentation manifests at schemas 1 and 2, including schema 2 updates to an already verified stable, prerelease, or archived context. A schema 1 release manifest can enter the local synthetic fixture path only. Public npm versions use the release workflow below.

The live pair is `abginlabs/abgin` (repository ID `1480513076`) and `abginlabs/website` (repository ID `1480514377`). Their Git histories start at their official initial commits. The existing private candidate lock preserves its recorded package, documentation and archive identities. It remains usable for local Website development until the replacement context is reviewed.

## Prepare a replacement candidate

After independent acceptance of an immutable Core commit, generate the candidate ZIP in Core and obtain its expected SHA-256 independently. Run the following in a disposable Website checkout. Use a new path for the lock and verifier outputs.

```sh
node scripts/prepare-candidate.mjs --archive <candidate-zip> --sha256 <approved-sha256> --core <reviewed-core-checkout> --revision <approved-core-sha> --mode official --out .review/proposed-framework.lock.json
node scripts/sync/verifier-pin.mjs --core <reviewed-core-checkout> --revision <approved-core-sha> --mode official --out .review/proposed-core-verifier.json
```

These commands produce review inputs outside the active configuration. Review the lock, verifier closure digests and approval record before copying the proposed lock to `framework.lock.json` in the disposable checkout. Prepare the six exact tarballs from the ZIP and use the pinned npm version. Refresh `package-lock.json` and check its tarball integrity against `framework.lock.json`. If npm keeps an old integrity value for an unchanged tarball path, regenerate the npm lockfile in the disposable checkout and review the dependency changes. `npm ci` replaces the installed dependencies before verifying the new candidate.

```sh
npm run candidate:prepare -- <candidate-zip>
npm install --package-lock-only --ignore-scripts
npm ci --ignore-scripts
npm run candidate:verify-installed
npm run content:prepare -- --core <reviewed-core-checkout>
npm run verify
npm run versions:verify
npm run changelog:verify
npm run search:verify
npm run test:browser -- --project chromium
```

Review the regenerated lock and snapshot together. Accept the new candidate only after confirming the verified archive and matching package, documentation, and source proof. Install the independently reviewed verifier record in `contracts/core-verifier.json` after that Core commit is accessible from the official GitHub repository. The hosted receiver checks the committed pin and the official candidate before retrieval. Subsequent documentation-only updates still require the exact approved predecessor and package identities.

For an offline rehearsal, use `--mode rehearsal` in both preparation commands and enable `ABGIN_CANDIDATE_REHEARSAL=1` only in the isolated local Website checkout. Its source references identify local Git objects and use a reserved domain until the official immutable revision is available on GitHub. Hosted verification rejects a rehearsal candidate or verifier pin.

## Protected inputs

The Website verifies the exact successful `abginlabs/abgin` preparation run and its attempt independently of the object in private `abginlabs/artifacts` release storage. The approved payload binds the Core repository and workflow IDs, exact workflow revision, approval and manifest digests, and private asset ID, digest, size, and context. Hosted dispatch accepts documentation updates only.

Set these inputs for the `website-sync-verification` environment on `main` and restrict access to reviewed runs.

| Input                               | Type            | Purpose                                                                                      |
| ----------------------------------- | --------------- | -------------------------------------------------------------------------------------------- |
| `ABGIN_SYNC_ENABLED`                | Variable        | Explicit `true` enables private proposal preparation.                                        |
| `ABGIN_ARTIFACTS_RELEASE_ID`        | Variable        | Numeric private storage release ID.                                                          |
| `ABGIN_SYNC_TRUST_SHA256`           | Variable        | Independently approved SHA-256 of exact trust record bytes.                                  |
| `ABGIN_SYNC_TRUST_JSON`             | Secret          | Exact generated trust record with schema version 2 and approved payload.                     |
| `ABGIN_SYNC_APPROVAL_JSON`          | Secret          | Exact approved Core review record bytes.                                                     |
| `ABGIN_CANDIDATE_REFERENCE_JSON`    | Secret          | Approved private candidate reference. Its SHA-256 must match the Website lock.               |
| `ABGIN_RETAINED_REFERENCES_JSON`    | Optional secret | Map from retained archive SHA-256 to private reference for registered released contexts.     |
| `ABGIN_ARTIFACT_READER_PRIVATE_KEY` | Secret          | Artifact Reader key. Retrieval mints separate Core Actions and private Contents read tokens. |
| `ABGIN_ARTIFACT_WRITER_PRIVATE_KEY` | Secret          | Artifact Writer key. Only the storage step uses it after verification.                       |

Public pull requests run the credential-free contribution check. Full protected verification runs on official `main`. The trusted synchronization workflow also runs the full Website checks against the exact generated proposal before storing it. Reviewers should confirm the draft head still matches the privately approved tree. Additional changes require another independently verified proposal or an authorized maintainer verification on a trusted branch.

## Review and deliver a stored proposal

The `Prepare Website synchronization` workflow accepts the protected dispatch JSON in a manual run or receives it from the approved Dispatcher App. Its public log shows only the private asset and release IDs. Review the private proposal and its exact base. This helper produces a pending delivery record and prints its SHA-256, source run and proposed tree. Provide the authorized Artifact Reader key in the local review process and set `ABGIN_ARTIFACTS_RELEASE_ID` to the approved numeric release ID. The public Website run lookup works without a separate credential.

```sh
node scripts/sync/cli.mjs review-proposal --asset-id <verified-private-asset-id> --out .review/proposed-delivery.json
```

After independent acceptance, set `ABGIN_SYNC_DELIVERY_JSON` (secret) and `ABGIN_SYNC_DELIVERY_SHA256` (variable) to those exact bytes and digest in `website-sync-delivery`. Add the Artifact Reader key as `ABGIN_ARTIFACT_READER_PRIVATE_KEY` and the separate Website Bot key as `ABGIN_WEBSITE_BOT_PRIVATE_KEY`. Enable `ABGIN_SYNC_DELIVERY_ENABLED=true` only for authorized delivery. Run **Deliver Website synchronization draft** on `main` under its protected review gate.

Delivery reads the private archive, verifies the successful Website preparation attempt, and reconstructs the exact proposed tree from its approved base without checking out or executing the proposal. The Website Bot may create the deterministic synchronization branch and its draft PR. If the operation is interrupted, review the existing branch and draft before retrying the same exact approved record. A changed base or conflicting branch requires a new reviewed proposal.

## Public npm releases

After Core publishes a stable version, its npm workflow checks the coordinated package set and sends
`abgin-npm-release` to this repository. If that message is lost, the Website finds the release itself: it looks once a
day, and at once when somebody starts "Update Website to a release of Abgin" by hand on the Actions page. A release that
is found goes through the same checks as one that is sent.

The Website verifies the successful publishing job, the Core tag and its commit, and the registry identities. A tag
needs no signature, but one that is there has to be valid. The Website pins every public package of that release, new
ones included, and generates the documentation from the same commit. It takes only the pages that are new or changed
(see [Pages](../README.md#pages)), then builds the Website and runs its unit and browser tests. Tests that know the
words of a single page have the tag `@page` and only warn, because every release may change its pages. When the others
pass, the Website Bot opens one pull request per version with exactly the tested files, and merges it. Required checks
of the repository are waited for. If GitHub refuses the merge, the run fails and the pull request stays open, so
somebody can look at it.

Initial GitHub setup uses the existing Dispatcher and Website Bot Apps. Create the Core
`website-release-notification` environment with `ABGIN_DISPATCHER_PRIVATE_KEY` and restrict it to
release tags matching `v*`. Create the Website `website-release-delivery` environment with
`ABGIN_WEBSITE_BOT_PRIVATE_KEY` and restrict it to `main`. These two environments use automatic checks
and have no required reviewers or wait timer. The private handoff environments have their own rules
and credentials for private candidates.

The public workflow keeps the last release of every minor version readable: `0.5.1` takes the place of `0.5.0`, and
`0.6.0` leaves `0.5.1` at `/docs/0.5.1/`. A rerun reuses the release pull request or skips a version already represented
by Website `main`.
