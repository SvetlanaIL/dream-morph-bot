// import Replicate from 'replicate';
//
// const replicate = new Replicate({
//     auth: process.env.REPLICATE_API_TOKEN,
// });
//
// const logger = (msg) => console.log(`🎨 [FluxGenerator] ${msg}`);
//
// /**
//  * Генерация через FLUX Kontext Pro с input_image
//  */
// export async function generateWithFlux(params) {
//     const {
//         prompt,
//         referenceImageUrl,
//         negativePrompt = '',
//         width = 832,
//         height = 1152,
//         guidanceScale = 3.5
//     } = params;
//
//     try {
//         logger('🚀 Запускаю FLUX Kontext Pro...');
//         logger(`📸 Input image: ${referenceImageUrl}`);
//         logger(`📝 Prompt: ${prompt.substring(0, 100)}...`);
//
//         const output = await replicate.run(
//             "black-forest-labs/flux-kontext-pro",
//             {
//                 input: {
//                     prompt: prompt,
//                     input_image: referenceImageUrl, // ← ИСПРАВЛЕНО!
//                     // negative_prompt НЕ поддерживается в FLUX Kontext Pro
//                     // guidance_scale НЕ поддерживается, будет использовано значение по умолчанию
//                     output_format: "png",
//                     output_quality: 90,
//                     // aspect_ratio: "custom", // можно попробовать вместо width/height
//                     // НО width и height могут не поддерживаться
//                 }
//             }
//         );
//
//         // Output - это URL или массив URL
//         const resultUrl = Array.isArray(output) ? output[0] : output;
//
//         logger(`✅ Генерация завершена: ${resultUrl}`);
//         return resultUrl;
//
//     } catch (err) {
//         console.error('❌ FLUX generation error:', err.message);
//         console.error('Full error:', err);
//         throw err;
//     }
// }

import Replicate from 'replicate';

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

const logger = (msg) => console.log(`🎨 [FluxGenerator] ${msg}`);

/**
 * Генерация через InfiniteYou-FLUX (сохраняет лицо!)
 */
export async function generateWithFlux(params) {
    const {
        prompt,
        referenceImageUrl,
        negativePrompt = '',
        width = 832,
        height = 1152,
        guidanceScale = 3.5
    } = params;

    try {
        logger('🚀 Запускаю InfiniteYou-FLUX (face preservation)...');
        logger(`📸 ID image: ${referenceImageUrl}`);
        logger(`📝 Prompt: ${prompt.substring(0, 100)}...`);

        const output = await replicate.run(
            "zsxkib/infinite-you",
            {
                input: {
                    id_image: referenceImageUrl, // ← ТВОЁ СЕЛФИ
                    prompt: prompt, // ← ПРОМПТ СТИЛЯ
                    model_version: "aes_stage2", // лучшее качество
                    width: width,
                    height: height,
                    num_steps: 28,
                    guidance_scale: guidanceScale,
                    id_strength: 1.0, // насколько сохранять лицо (0.5-1.5)
                    enable_realism: true, // улучшает реалистичность
                    output_format: "png"
                }
            }
        );

        const resultUrl = Array.isArray(output) ? output[0] : output;

        logger(`✅ Генерация завершена: ${resultUrl}`);
        return resultUrl;

    } catch (err) {
        console.error('❌ InfiniteYou generation error:', err.message);
        console.error('Full error:', err);
        throw err;
    }
}

