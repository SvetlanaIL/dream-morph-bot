import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { r2Client } from './r2Client.js';

const bucket = process.env.R2_BUCKET;

/**
 * Загружает файл (Buffer) в Yandex Cloud Object Storage
 * @param {Buffer} buffer - содержимое файла
 * @param {string} key - путь в бакете (например, "users/123/original/abc.jpg")
 * @param {string} contentType - тип файла (по умолчанию image/jpeg)
 * @returns {Promise<{bucket, key}>}
 */
export async function uploadToR2(buffer, key, contentType = 'image/jpeg') {
    const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
    });

    await r2Client.send(command);

    const publicUrl = `${process.env.R2_PUBLIC_BASE_URL}/${key}`;

    return { bucket, key, publicUrl };
}

/**
 * Генерирует временную подписанную ссылку для скачивания файла
 * @param {string} key - путь в бакете
 * @param {number} expiresInSeconds - время жизни ссылки в секундах (по умолчанию 10 минут)
 * @returns {Promise<string>} - подписанная URL
 */
export async function getSignedGetUrl(key, expiresInSeconds = 600) {
    try {
        const command = new GetObjectCommand({
            Bucket: bucket,
            Key: key,
        });

        const url = await getSignedUrl(r2Client, command, {
            expiresIn: expiresInSeconds,
        });

        console.log(`✅ Generated signed URL for: ${key}`);
        return url;
    } catch (error) {
        console.error(`❌ Error generating signed URL:`, error);
        throw error;
    }
}
