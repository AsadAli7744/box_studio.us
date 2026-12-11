import { GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

let client;

export function s3Configured() {
  // Credentials may come from env keys, shared profile, or host IAM role.
  return Boolean(process.env.AWS_S3_BUCKET && process.env.AWS_REGION);
}

export function s3Bucket() {
  return process.env.AWS_S3_BUCKET || '';
}

export function getS3Client() {
  if (!s3Configured()) {
    throw new Error('Set AWS_S3_BUCKET, AWS_REGION, and AWS credentials to store quote artwork.');
  }
  if (!client) {
    client = new S3Client({
      region: process.env.AWS_REGION,
      credentials:
        process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
          ? {
              accessKeyId: process.env.AWS_ACCESS_KEY_ID,
              secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
              ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {}),
            }
          : undefined,
    });
  }
  return client;
}

export async function putS3Object({ key, body, contentType }) {
  const s3 = getS3Client();
  await s3.send(
    new PutObjectCommand({
      Bucket: s3Bucket(),
      Key: key,
      Body: body,
      ContentType: contentType || 'application/octet-stream',
    }),
  );
  return key;
}

export async function getS3ObjectText(key) {
  const s3 = getS3Client();
  const response = await s3.send(
    new GetObjectCommand({
      Bucket: s3Bucket(),
      Key: key,
    }),
  );
  return response.Body.transformToString('utf-8');
}

export async function getS3ObjectBuffer(key) {
  const s3 = getS3Client();
  const response = await s3.send(
    new GetObjectCommand({
      Bucket: s3Bucket(),
      Key: key,
    }),
  );
  const bytes = await response.Body.transformToByteArray();
  return {
    buffer: Buffer.from(bytes),
    contentType: response.ContentType || 'application/octet-stream',
  };
}

export async function listS3Keys(prefix) {
  const s3 = getS3Client();
  const keys = [];
  let token;
  do {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: s3Bucket(),
        Prefix: prefix,
        ContinuationToken: token,
      }),
    );
    for (const item of response.Contents || []) {
      if (item.Key) keys.push(item.Key);
    }
    token = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

export async function signedS3Url(key, expiresIn = 60 * 15) {
  const s3 = getS3Client();
  return getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: s3Bucket(),
      Key: key,
    }),
    { expiresIn },
  );
}

export function s3CmsPrefix() {
  const prefix = String(process.env.AWS_S3_CMS_PREFIX || 'cms').replace(/^\/+|\/+$/g, '');
  return prefix || 'cms';
}

/** Public base URL for objects (CloudFront or public S3 website/base). */
export function s3PublicBaseUrl() {
  const configured = String(process.env.AWS_S3_PUBLIC_BASE_URL || '').replace(/\/+$/, '');
  if (configured) return configured;
  const bucket = s3Bucket();
  const region = process.env.AWS_REGION || 'us-east-1';
  if (!bucket) return '';
  return `https://${bucket}.s3.${region}.amazonaws.com`;
}

export function s3PublicObjectUrl(key) {
  const base = s3PublicBaseUrl();
  const cleanKey = String(key || '').replace(/^\/+/, '');
  if (!base || !cleanKey) return '';
  return `${base}/${cleanKey}`;
}

export async function putCmsImage({ body, contentType, extension }) {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  const key = `${s3CmsPrefix()}/home/${stamp}-${rand}.${extension}`;
  await putS3Object({ key, body, contentType });
  const src = s3PublicObjectUrl(key);
  if (!src) {
    throw new Error('Set AWS_S3_PUBLIC_BASE_URL (or bucket + region) so CMS images have a public URL.');
  }
  return { key, src };
}
