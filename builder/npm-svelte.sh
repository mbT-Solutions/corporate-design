#!/usr/bin/env bash
set -e -o pipefail

APPLICATION_NAME="corporate-design"
BUILDER_EXPORT_ARCHIVE="${BUILDER_EXPORT_ARCHIVE:-true}"
DEPENDENCIES=(docker)
PULL_POLICY="${PULL_POLICY:-always}"
REPOSITORY_NAME="corporate-design"
CONTAINER_NAME="${REPOSITORY_NAME}-npm-build-$BASHPID"
SCRIPT_DIR="$(dirname "$(realpath "$0")")"


# help message
for ARGUMENT in "$@"; do
    if [ "$ARGUMENT" == "-h" ] || [ "$ARGUMENT" == "--help" ]; then
        echo "usage: $(basename "$0")"
        echo "Build npm project in docker."
        exit
    fi
done

# check dependencies
for CMD in "${DEPENDENCIES[@]}"; do
    if [[ -z "$(which "$CMD")" ]]; then
        echo "\"${CMD}\" is missing!"
        exit 1
    fi
done

function cleanup {
    docker stop "$CONTAINER_NAME" &> /dev/null || true
    rm -f -r "$WORKING_DIR"
}
trap cleanup EXIT

# check arguments
while [[ -n "$1" ]]; do
    if [[ "$1" = "--update-base" ]]; then
        exit
    fi
    shift
done

PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"
VERSION="$(cat Version.txt)"
mkdir --parents builds

docker run --name "$CONTAINER_NAME" --pull "$PULL_POLICY" --rm \
    --env BUILDER_OUTPUT_DIR="${WORKING_DIR}/${APPLICATION_NAME}-${VERSION}" \
    --volume "${PROJECT_DIR}:/media/workdir" \
    --workdir /media/workdir/svelte \
    docker.io/madebytimo/nodejs \
    bash -c "set -e -o pipefail
    npm --prefix ../svelte install
    npm --prefix ../svelte run build
    npm install
    npm version '$VERSION' --allow-same-version --ignore-scripts --no-git-tag-version
    npm pack --pack-destination /media/workdir/builds
    "
