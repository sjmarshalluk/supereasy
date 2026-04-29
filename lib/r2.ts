import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  type GetObjectCommandOutput,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

const bucket = process.env.R2_BUCKET ?? "shmmm-designer";
const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL;

let _client: S3Client | null = null;
function getClient(): S3Client {
  if (_client) return _client;
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2 not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY in .env.",
    );
  }
  _client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
  return _client;
}

export interface PresignPutArgs {
  key: string;
  contentType: string;
  contentLength?: number;
  expiresIn?: number;
}

export async function presignPut({
  key,
  contentType,
  contentLength,
  expiresIn = 600,
}: PresignPutArgs): Promise<string> {
  const cmd = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: contentLength,
  });
  return getSignedUrl(getClient(), cmd, { expiresIn });
}

export async function presignGet(key: string, expiresIn = 600): Promise<string> {
  const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(getClient(), cmd, { expiresIn });
}

export async function putObject(args: {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType: string;
  cacheControl?: string;
}): Promise<void> {
  const cmd = new PutObjectCommand({
    Bucket: bucket,
    Key: args.key,
    Body: args.body,
    ContentType: args.contentType,
    CacheControl: args.cacheControl,
  });
  await getClient().send(cmd);
}

export async function getObject(key: string): Promise<GetObjectCommandOutput> {
  const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getClient().send(cmd);
}

export async function getObjectBuffer(key: string): Promise<Buffer> {
  const out = await getObject(key);
  if (!out.Body) throw new Error(`R2 object ${key} has no body`);
  const arr = await out.Body.transformToByteArray();
  return Buffer.from(arr);
}

export function publicUrl(key: string): string {
  if (!publicBaseUrl) {
    throw new Error("R2_PUBLIC_BASE_URL is not set; cannot build a public URL.");
  }
  return `${publicBaseUrl.replace(/\/$/, "")}/${key}`;
}

export const r2Bucket = bucket;
