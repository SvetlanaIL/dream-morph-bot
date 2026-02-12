import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { uploadToR2, getSignedGetUrl } from './src/services/r2/r2Storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function testUpload() {
    console.log('🧪 Testing Yandex Cloud Object Storage...\n');

    try {
        // Для теста создадим простой текстовый файл
        const testContent = Buffer.from('Test file from DreamMorph bot');
        const key = `tests/test-${Date.now()}.txt`;

        // Загружаем
        await uploadToR2(testContent, key, 'text/plain');

        // Генерируем ссылку
        const url = await getSignedGetUrl(key, 600);
        console.log('\n📎 Signed URL (действительна 10 минут):');
        console.log(url);
        console.log('\n✅ Test passed! R2 is working.\n');
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        process.exit(1);
    }
}

testUpload();
