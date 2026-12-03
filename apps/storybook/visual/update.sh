#!/bin/sh
# Takes the stories' reference pictures in Playwright's Linux image - the browser and fonts CI
# compares with, on amd64 like the CI runner (text renders a little differently on arm64) - so
# they never differ from CI by the machine they were made on.
# Run from the repository root after `pnpm --filter storybook build-storybook`:
#   pnpm --filter storybook screenshots:update
set -eu
cd "$(dirname "$0")/../../.."
VERSION=$(node -p "require('./apps/storybook/node_modules/@playwright/test/package.json').version")
docker run --rm --platform linux/amd64 --ipc=host -v "$PWD":/repo -w /repo/apps/storybook \
  -e CI=1 "mcr.microsoft.com/playwright:v$VERSION-noble" \
  sh -c "corepack enable >/dev/null 2>&1; npx playwright test --update-snapshots=all ${*:-}"
