#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
DIST_DIR="${ROOT_DIR}/dist"
BUILD_DIR="${DIST_DIR}/package"

rm -rf "${BUILD_DIR}" "${DIST_DIR}/lambda.zip"
mkdir -p "${BUILD_DIR}"

uv pip install \
  --python-platform aarch64-manylinux2014 \
  --python-version 3.13 \
  --only-binary=:all: \
  --target "${BUILD_DIR}" \
  pydantic psycopg-binary

cp "${ROOT_DIR}/lambda_handlers.py" "${BUILD_DIR}/"
cp -R "${ROOT_DIR}/src" "${BUILD_DIR}/src"

(
  cd "${BUILD_DIR}"
  zip -r9 "${DIST_DIR}/lambda.zip" . -x "*/__pycache__/*" "*.pyc"
)

echo "Built ${DIST_DIR}/lambda.zip"
