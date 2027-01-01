# Firebase

The game will move from GitHub Pages to Firebase Hosting. Until `projects.env` is filled in, the Firebase workflows deploy nothing and GitHub Pages stays the live site.

## One-time setup

1. Sign in at https://console.firebase.google.com and accept the terms if asked.
2. Open https://shell.cloud.google.com and run `firebase/setup.sh` from a clone of this repository.
3. Put the four lines it prints into `projects.env` in a pull request.

## What deploys when

| Change | Where it goes |
|---|---|
| Pull request | A preview link in the test project, posted on the pull request |
| Merge to `main` | The live project |
| `firestore.rules` or `firestore.indexes.json` | Nowhere by itself. After John approves, run the "Firebase save rules" workflow from `main` |

GitHub signs in to Google without a stored key. The live project accepts only workflows running on `main`.

## Testing the save rules

`cd firebase && npm install && npm test` (needs Java 25)

## For cloud saves later

Both patterns `**/.*` and `**/.*/**` in `firebase.json` are needed. Without the second, the deploy would publish the `.git` folder.

On Firebase Hosting and its previews, `/__/firebase/init.json` returns the right project's settings, so no config belongs in the code. Set `authDomain` to `location.hostname` so redirect sign-in works in current browsers.
