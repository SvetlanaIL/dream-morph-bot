// import axios from 'axios';
//
// const REPLICATE_TOKEN = process.env.REPLICATE_API_TOKEN;
//
// const logger = (msg) => console.log(`📤 [ImageProcessor] ${msg}`);
//
// /**
//  * Универсальная функция для Replicate API
//  */
// async function runReplicate(version, input) {
//     const startResponse = await axios.post(
//         'https://api.replicate.com/v1/predictions',
//         { version, input },
//         {
//             headers: {
//                 'Authorization': `Token ${REPLICATE_TOKEN}`,
//                 'Content-Type': 'application/json'
//             }
//         }
//     );
//
//     let prediction = startResponse.data;
//
//     // Polling до завершения
//     while (!['succeeded', 'failed', 'canceled'].includes(prediction.status)) {
//         await new Promise(r => setTimeout(r, 1000));
//
//         const statusResponse = await axios.get(
//             `https://api.replicate.com/v1/predictions/${prediction.id}`,
//             { headers: { 'Authorization': `Token ${REPLICATE_TOKEN}` } }
//         );
//         prediction = statusResponse.data;
//     }
//
//     if (prediction.status !== 'succeeded') {
//         throw new Error(prediction.error || `Prediction failed: ${prediction.status}`);
//     }
//
//     return prediction.output;
// }
//
// /**
//  * Апскейлинг через RealESRGAN (бесплатно)
//  */
// export async function upscaleImage(imageUrl) {
//     try {
//         logger('📤 Отправляю на апскейл (RealESRGAN x4)...');
//
//         const output = await runReplicate(
//             '42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b', // nightmareai/real-esrgan
//             {
//                 image: imageUrl,
//                 scale: 4,
//                 face_enhance: false
//             }
//         );
//
//         logger(`✅ Апскейлено: ${output}`);
//         return output; // URL результата
//
//     } catch (err) {
//         console.error('❌ Upscale error:', err.message);
//         throw err;
//     }
// }
//
// /**
//  * Улучшение лица через CodeFormer (бесплатно)
//  */
// export async function enhanceFace(imageUrl) {
//     try {
//         logger('📤 Отправляю на улучшение лица (CodeFormer)...');
//
//         const output = await runReplicate(
//             '7de2ea26c616d5bf2245ad0d5e24f0ff9a6204578a5c876db53142edd9d2cd56', // sczhou/codeformer
//             {
//                 image: imageUrl,
//                 codeformer_fidelity: 0.7, // 0-1, выше = ближе к оригиналу
//                 upscale: 2,
//                 face_upsample: true,
//                 background_enhance: true
//             }
//         );
//
//         logger('✅ Лицо улучшено');
//         return output; // URL результата
//
//     } catch (err) {
//         console.error('❌ Enhance error:', err.message);
//         throw err;
//     }
// }
//
// /**
//  * Альтернатива: GFPGAN (бесплатно)
//  */
// export async function enhanceFaceGFPGAN(imageUrl) {
//     try {
//         logger('📤 Отправляю на улучшение лица (GFPGAN)...');
//
//         const output = await runReplicate(
//             '9283608cc6b7be6b65a8e44983db012355fde4132009bf99d976b2f0896856a3', // tencentarc/gfpgan
//             {
//                 img: imageUrl,
//                 version: 'v1.4',
//                 scale: 2
//             }
//         );
//
//         logger('✅ Лицо улучшено (GFPGAN)');
//         return output; // URL результата
//
//     } catch (err) {
//         console.error('❌ Enhance error:', err.message);
//         throw err;
//     }
// }
//
// /**
//  * Полный пайплайн: CodeFormer (с встроенным upscale)
//  */
// export async function processPortrait(imageUrl, options = {}) {
//     try {
//         logger('🎨 ОБРАБОТКА ПОРТРЕТА');
//         logger('━'.repeat(40));
//
//         // CodeFormer уже делает upscale x2 + face enhancement
//         logger('Шаг 1️⃣ Улучшение лица + апскейл x2...');
//         let processedUrl = await enhanceFace(imageUrl);
//
//         // Опционально: дополнительный апскейл x4 (итого x8)
//         // logger('Шаг 2️⃣ Дополнительный апскейл x4...');
//         // processedUrl = await upscaleImage(processedUrl);
//
//         logger('━'.repeat(40));
//         logger('✅ ГОТОВО!');
//
//         return processedUrl;
//
//     } catch (err) {
//         console.error('❌ Processing error:', err.message);
//         throw err;
//     }
// }


import Replicate from 'replicate';

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

const logger = (msg) => console.log(`📤 [ImageProcessor] ${msg}`);

/**
 * Апскейлинг через RealESRGAN (бесплатно)
 */
export async function upscaleImage(imageUrl) {
    try {
        logger('📤 Отправляю на апскейл (RealESRGAN x4)...');

        const output = await replicate.run(
            "nightmareai/real-esrgan",
            {
                input: {
                    image: imageUrl,
                    scale: 4,
                    face_enhance: false
                }
            }
        );

        const resultUrl = Array.isArray(output) ? output[0].url() : output.url();
        logger(`✅ Апскейлено: ${resultUrl}`);
        return resultUrl;

    } catch (err) {
        console.error('❌ Upscale error:', err.message);
        throw err;
    }
}

/**
 * Улучшение лица через CodeFormer с retry при rate limit
 */
export async function enhanceFace(imageUrl, retries = 3) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            logger(`📤 Отправляю на улучшение лица (CodeFormer), попытка ${attempt}/${retries}...`);

            const output = await replicate.run(
                "sczhou/codeformer",
                {
                    input: {
                        image: imageUrl,
                        codeformer_fidelity: "0.7",
                        upscale: 2,
                        face_upsample: true,
                        background_enhance: true
                    }
                }
            );

            const resultUrl = Array.isArray(output) ? output[0] : output;
            logger('✅ Лицо улучшено');
            return resultUrl;

        } catch (err) {
            // Проверяем rate limit
            if (err.message && err.message.includes('429') && attempt < retries) {
                const waitTime = 5000; // 5 секунд
                logger(`⚠️ Rate limit (429), жду ${waitTime/1000} секунд перед повтором...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
                continue; // Пробуем снова
            }

            // Если не rate limit или закончились попытки - выбрасываем ошибку
            console.error('❌ Enhance error:', err.message);
            throw err;
        }
    }
}

/**
 * Полный пайплайн: CodeFormer (с встроенным upscale)
 */
export async function processPortrait(imageUrl) {
    try {
        logger('🎨 ОБРАБОТКА ПОРТРЕТА');
        logger('━'.repeat(40));

        // CodeFormer уже делает upscale x2 + face enhancement
        logger('Шаг 1️⃣ Улучшение лица + апскейл x2...');
        let processedUrl = await enhanceFace(imageUrl, 3); // 3 попытки с retry

        logger('━'.repeat(40));
        logger('✅ ГОТОВО!');

        return processedUrl;

    } catch (err) {
        console.error('❌ Processing error:', err.message);
        throw err;
    }
}


