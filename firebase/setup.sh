#!/usr/bin/env bash
# One-time Firebase setup. Run it in Google Cloud Shell (https://shell.cloud.google.com).
# It creates a test and a live project on the free plan, their databases and Google sign-in,
# and lets this repository's GitHub workflows deploy to them without a stored key.
# It is safe to run again: whatever already exists is kept.
set -euo pipefail
cd "$(dirname "$0")/.."

REPO_ID=1514588686   # jyuen-git/romance-of-three-kingdoms on GitHub
REGION=northamerica-northeast2   # Toronto. Can't be changed once a database exists.
BASE=${BASE:-rotk-three-kingdoms}   # The live address becomes https://$BASE.web.app
STATE=${STATE:-$HOME/.rotk-firebase}

say() { printf '\n== %s\n' "$*"; }
stop() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }

# New accounts and roles take a while to be visible everywhere, so retry.
retry() {
  local n
  for n in 1 2 3 4 5 6; do
    "$@" && return 0
    [ "$n" = 6 ] || sleep "${RETRY_WAIT:-10}"
  done
  return 1
}

ACCOUNT=$(gcloud config get-value account 2>/dev/null || true)
[ -n "$ACCOUNT" ] || stop "Not signed in to Google. Run this in Cloud Shell."
touch "$STATE"

# Prints the project id for "live" or "test", creating the project if needed.
project_for() {
  local kind=$1 want id
  id=$(sed -n "s/^$kind=//p" "$STATE" | tail -1)
  if [ -n "$id" ]; then echo "$id"; return; fi
  want=$BASE; [ "$kind" = live ] || want=$BASE-$kind
  id=$want
  for _ in 1 2 3; do
    if gcloud projects describe "$id" >/dev/null 2>&1 ||
       gcloud projects create "$id" --name="ROTK $kind" >&2; then
      echo "$kind=$id" >> "$STATE"
      echo "$id"
      return
    fi
    id=$want-$((RANDOM % 9000 + 1000))   # project ids are unique across all of Google
  done
  return 1
}

setup() {
  local kind=$1 condition=$2 id number sa pool member role
  id=$(project_for "$kind") || stop "Google didn't create the $kind project. See the message above."
  number=$(gcloud projects describe "$id" --format='value(projectNumber)')
  say "$kind project: $id"

  retry gcloud services enable firebase.googleapis.com firestore.googleapis.com firebaserules.googleapis.com \
    firebasehosting.googleapis.com identitytoolkit.googleapis.com iam.googleapis.com iamcredentials.googleapis.com \
    sts.googleapis.com cloudresourcemanager.googleapis.com serviceusage.googleapis.com --project="$id"

  if ! firebase apps:list WEB --project="$id" --non-interactive >/dev/null 2>&1; then
    firebase projects:addfirebase "$id" --non-interactive ||
      stop "Open https://console.firebase.google.com, accept the terms, then run this again."
  fi
  if ! grep -q '"appId"' <<<"$(firebase apps:list WEB --project="$id" --json --non-interactive)"; then
    firebase apps:create WEB "ROTK $kind" --project="$id" --non-interactive
  fi
  if ! grep -q "/sites/$id\"" <<<"$(firebase hosting:sites:list --project="$id" --json --non-interactive)"; then
    firebase hosting:sites:create "$id" --project="$id" --non-interactive
  fi

  if ! gcloud firestore databases describe --database='(default)' --project="$id" >/dev/null 2>&1; then
    gcloud firestore databases create --location="$REGION" --delete-protection --project="$id"
  fi
  retry firebase deploy --only firestore --project="$id" --non-interactive

  # Uses the signed-in account as the support email, so it stays out of the public repository.
  local config=.firebase-auth-setup.json
  printf '{"auth":{"providers":{"googleSignIn":{"oAuthBrandDisplayName":"Romance of the Three Kingdoms","supportEmail":"%s"}}}}\n' "$ACCOUNT" > "$config"
  if ! firebase deploy --only auth --config "$config" --project="$id" --non-interactive; then
    TODO+=("Turn on Google sign-in here: https://console.firebase.google.com/project/$id/authentication/providers")
  fi
  rm -f "$config"

  # A deploy account that only this repository's workflows can use. No key is created.
  sa=github-deploy@$id.iam.gserviceaccount.com
  gcloud iam service-accounts describe "$sa" --project="$id" >/dev/null 2>&1 ||
    gcloud iam service-accounts create github-deploy --display-name="GitHub deploys" --project="$id"
  for role in firebasehosting.admin firebaseauth.admin firebaserules.admin datastore.indexAdmin \
              serviceusage.serviceUsageConsumer serviceusage.apiKeysViewer; do
    retry gcloud projects add-iam-policy-binding "$id" --member="serviceAccount:$sa" \
      --role="roles/$role" --condition=None --quiet >/dev/null
  done
  gcloud iam workload-identity-pools describe github --location=global --project="$id" >/dev/null 2>&1 ||
    gcloud iam workload-identity-pools create github --location=global --display-name="GitHub" --project="$id"
  gcloud iam workload-identity-pools providers describe rotk --workload-identity-pool=github --location=global --project="$id" >/dev/null 2>&1 ||
    retry gcloud iam workload-identity-pools providers create-oidc rotk --workload-identity-pool=github \
      --location=global --project="$id" --issuer-uri=https://token.actions.githubusercontent.com \
      --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
      --attribute-condition="$condition"
  pool=projects/$number/locations/global/workloadIdentityPools/github
  member=principalSet://iam.googleapis.com/$pool/attribute.repository_id/$REPO_ID
  retry gcloud iam service-accounts add-iam-policy-binding "$sa" --member="$member" \
    --role=roles/iam.workloadIdentityUser --project="$id" --quiet >/dev/null

  RESULT+=("${kind^^}_PROJECT=$id" "${kind^^}_NUMBER=$number")
}

RESULT=()
TODO=()
setup test "assertion.repository_id == '$REPO_ID'"
# Only code already merged to main can deploy to the live project.
setup live "assertion.repository_id == '$REPO_ID' && assertion.ref == 'refs/heads/main'"

say "Done. Copy these four lines into the project chat (they are not secrets):"
printf '%s\n' "${RESULT[@]}"
if [ "${#TODO[@]}" -gt 0 ]; then
  say "One thing is left for you:"
  printf '%s\n' "${TODO[@]}"
fi
