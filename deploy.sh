#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: $0 [stage] [region]"
  echo "  stage   default: dev"
  echo "  region  default: eu-west-1"
  echo
  echo "Optional environment variables:"
  echo "  VITE_API_URL          API base URL (default: HttpApiUrl output of gym-api-<stage>)"
  echo "  WEB_DOMAIN            custom domain, e.g. app.example.com"
  echo "  WEB_CERTIFICATE_ARN   ACM certificate in us-east-1 for WEB_DOMAIN"
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

STAGE="${1:-dev}"
REGION="${2:-eu-west-1}"
SERVICE="gym-web"
API_STACK="gym-api-${STAGE}"
WEB_STACK="${SERVICE}-${STAGE}"

cd "$(dirname "$0")"

for cmd in aws serverless npm; do
  if ! command -v "$cmd" >/dev/null; then
    echo "Error: '$cmd' not found in PATH" >&2
    exit 1
  fi
done

if [[ -n "${WEB_DOMAIN:-}" && -z "${WEB_CERTIFICATE_ARN:-}" ]]; then
  echo "Error: WEB_DOMAIN requires WEB_CERTIFICATE_ARN (an ACM certificate in us-east-1)" >&2
  exit 1
fi

stack_output() {
  aws cloudformation describe-stacks \
    --region "$REGION" \
    --stack-name "$1" \
    --query "Stacks[0].Outputs[?OutputKey=='$2'].OutputValue" \
    --output text
}

echo "==> Checking AWS credentials"
aws sts get-caller-identity --query Account --output text >/dev/null

if [[ -z "${VITE_API_URL:-}" ]]; then
  echo "==> Reading API URL from stack ${API_STACK}"
  VITE_API_URL="$(stack_output "$API_STACK" HttpApiUrl)"
  if [[ -z "$VITE_API_URL" || "$VITE_API_URL" == "None" ]]; then
    echo "Error: could not read HttpApiUrl from ${API_STACK}. Deploy the API first or set VITE_API_URL." >&2
    exit 1
  fi
fi
echo "    API: ${VITE_API_URL}"

echo "==> Deploying infrastructure (stage '${STAGE}', region '${REGION}')"
serverless deploy --stage "$STAGE" --region "$REGION"

BUCKET="$(stack_output "$WEB_STACK" WebBucketName)"
DISTRIBUTION_ID="$(stack_output "$WEB_STACK" WebDistributionId)"
WEB_URL="$(stack_output "$WEB_STACK" WebUrl)"

if [[ ! -d node_modules ]]; then
  echo "==> Installing dependencies"
  npm ci
fi

echo "==> Building"
VITE_API_URL="$VITE_API_URL" npm run build

echo "==> Uploading hashed assets"
aws s3 sync dist/assets "s3://${BUCKET}/assets" \
  --region "$REGION" \
  --cache-control "public, max-age=31536000, immutable"

echo "==> Uploading static files"
aws s3 sync dist "s3://${BUCKET}" \
  --region "$REGION" \
  --exclude "assets/*" \
  --exclude "index.html" \
  --exclude "sw.js" \
  --exclude "manifest.webmanifest" \
  --cache-control "public, max-age=86400" \
  --delete

echo "==> Uploading entry files"
aws s3 cp dist/sw.js "s3://${BUCKET}/sw.js" \
  --region "$REGION" \
  --cache-control "no-cache" \
  --content-type "text/javascript"
aws s3 cp dist/manifest.webmanifest "s3://${BUCKET}/manifest.webmanifest" \
  --region "$REGION" \
  --cache-control "no-cache" \
  --content-type "application/manifest+json"
aws s3 cp dist/index.html "s3://${BUCKET}/index.html" \
  --region "$REGION" \
  --cache-control "no-cache" \
  --content-type "text/html"

echo "==> Invalidating CloudFront cache"
aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "/index.html" "/sw.js" "/manifest.webmanifest" \
  --query "Invalidation.Id" \
  --output text >/dev/null

echo "==> Done: ${WEB_URL}"
echo "    Make sure ${WEB_URL} is in the API CORS origins for stage '${STAGE}'."
