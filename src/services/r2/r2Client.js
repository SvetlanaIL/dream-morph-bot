import { S3Client } from '@aws-sdk/client-s3';

const bucket = process.env.R2_BUCKET;
const endpoint = process.env.R2_ENDPOINT;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const region = process.env.R2_REGION;

if (!bucket || !endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error('❌ Missing R2/Yandex env vars');
}

export const r2Client = new S3Client({
    region: region || 'auto',
    endpoint,
    credentials: {
        accessKeyId,
        secretAccessKey,
    },
});

console.log('✅ R2 client initialized for bucket:', bucket);