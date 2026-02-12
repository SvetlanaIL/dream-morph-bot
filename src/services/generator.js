import axios from 'axios';
import { STATES, setState, getState, userPhotos } from '../bot/states.js';
import { getUserStats } from '../database.js';
import { uploadToR2 } from './r2/r2Storage.js';
import { CONFIG } from '../config/constants.js';

// Достаём переменные из CONFIG
const { genapiToken: GENAPI_TOKEN, genapiBaseUrl: GENAPI_BASE_URL } = CONFIG.services;
const { r2PublicBaseUrl: R2_PUBLIC_BASE_URL } = CONFIG.storage;

export const SCENE_PROMPTS = {
    hipster: {
        name: '📸 Hipster Candid',
        prompt:
            'hipster candid portrait of the same person, wearing glasses, sitting on a bed against a plain light wall, wearing a simple white t-shirt and high-waisted jeans, professional point-and-shoot flash photography, natural relaxed pose, neutral expression, minimal makeup, natural skin texture with visible pores and small imperfections, realistic human proportions, 35mm film photo, slight film grain, high contrast, slightly desaturated colors, instagram hipster aesthetic, centered composition, shot on 35mm lens, unretouched natural skin texture with visible pores and freckles, original lip color and shape, keep eyeglasses exactly as in reference, NOT beauty filtered, NOT smoothed skin, high contrast natural look, slight film grain',
        negativePrompt:
            'glamour, studio beauty lighting, heavy makeup, skin smoothing, airbrushed skin, beauty filter, glossy or plastic look, enlarged lips, anime, cartoon, painting, illustration, CGI, fantasy background, bokeh, soft-focus glow, overly saturated colors, tilt-shift, wide-angle distortion, fisheye, extreme retouching, unrealistic body proportions, changed face, different person, smooth skin, beauty filter, skin smoothing, altered lips, removed glasses, glossy plastic look, airbrushed, heavy makeup, CGI, unrealistic, anime, cartoon, painting, glamour, studio lighting, beauty retouch, oversaturated',
        previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
    },
    pinkGlam: {
        name: 'Pink Glam',
        prompt: 'A woman with light skin and long flowing hair, dressed in a voluminous pink dress that resembles a cloud, with large ruffled layers of fabric. She walks confidently toward the camera, her dress billowing and moving with each step. The camera captures the fluid motion of the dress, with kinetic motion blur accentuating the dynamic movement of the ruffles. Soft light illuminates the dress, enhancing its ethereal quality, while the background remains softly blurred, emphasizing the surreal and fashion-forward aesthetic of the scene. The shot is taken from a low angle, Canon EOS R5 with an 85mm lens',
        negativePrompt: 'changed face, different person, altered facial features, smooth plastic skin, beauty filter, airbrushed, fake skin, enlarged lips, changed lip shape, removed glasses, changed eye shape, changed nose, cartoon, anime, painting, CGI, illustration, heavy makeup, glamour retouch, face morph, face swap, different identity, beauty app filter, instagram filter, TikTok filter, FaceTune, smooth skin filter, pore removal, skin smoothing, facial surgery look, injected lips, fake eyelashes, heavy contouring, unnatural proportions, exaggerated features',
        previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
    },
    ModernGlam: {
        name: 'Modern Glam',
        prompt: 'Create an ultra-realistic portrait of a captivating woman with long, flowing hair partially covering one eye. She is styled glamorously, wearing a chic black blazer over a black bra, with a silver chain belt accentuating her waist.\n' +
            'Her makeup features dramatic winged eyeliner, shimmering eyeshadow, and glossy, full lips. She poses confidently, gazing directly at the viewer with an intense, magnetic look, creating a powerful and modern portrait.\n' +
            'The background is a dark minimalist photo studio with subtle backlighting forming a soft halo around her head.\n' +
            'Preserve her exact face without any changes.',
        negativePrompt: 'changed face, different person, altered facial features, smooth plastic skin, beauty filter, airbrushed, fake skin, enlarged lips, changed lip shape, removed glasses, changed eye shape, changed nose, cartoon, anime, painting, CGI, illustration, heavy makeup, glamour retouch, face morph, face swap, different identity, beauty app filter, instagram filter, TikTok filter, FaceTune, smooth skin filter, pore removal, skin smoothing, facial surgery look, injected lips, fake eyelashes, heavy contouring, unnatural proportions, exaggerated features',
        previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
    },
    sunKissed: {
        name: 'Sun Kissed',
        prompt: 'Ultra-realistic iPhone 15 selfie of the same person from the reference photo, sun-kissed skin with a warm golden glow, slicked-back hair with a few loose tendrils around the ears, dreamy gaze and natural glossy lips. They are wearing sculptural gold earrings shaped like ginkgo leaves, with fluid folded texture, organic curves and a high-polish shine that catches the sunlight, creating an elegant statement piece. A white satin top with thin straps, soft daylight illuminating the face, visible peach fuzz and cinematic softness, quiet luxury mood, warm golden tones and Mediterranean femininity. Shot on iPhone 15 Pro Max, hyper-detailed, Vogue magazine style, editorial aesthetic. Keep the face 100% identical to the reference selfie, preserve all facial features and overall identity.',
        negativePrompt: 'changed face, different person, altered facial features, smooth plastic skin, beauty filter, airbrushed, fake skin, enlarged lips, changed lip shape, removed glasses, changed eye shape, changed nose, cartoon, anime, painting, CGI, illustration, heavy makeup, glamour retouch, face morph, face swap, different identity, beauty app filter, instagram filter, TikTok filter, FaceTune, smooth skin filter, pore removal, skin smoothing, facial surgery look, injected lips, fake eyelashes, heavy contouring, unnatural proportions, exaggerated features',
        previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
    },
};

export async function generate(bot, chatId, sceneKey, messageId) {
    console.log('🔹 Запуск генерации для', chatId, 'со стилем', sceneKey);
    if (getState(chatId) === STATES.GENERATING) {
        await bot.answerCallbackQuery(messageId, {
            text: '⏳ Я уже создаю фото, подожди чуть-чуть ✨',
            show_alert: false
        });
        return;
    }

    const stats = await getUserStats(chatId);
    console.log('DEBUG: user stats', stats);
    // console.log('DEBUG: user stats', stats.user);

    // if (stats.user.free_generations <= 0) {
    //     setState(chatId, STATES.PAYWALL);
    //     await bot.sendMessage(
    //         chatId,
    //         '😔 Бесплатные генерации закончились\n\n' +
    //         '💎 Хочешь продолжить создавать фотосессии?',
    //         payKeyboard
    //     );
    //     return;
    // }

    const photo = userPhotos.get(chatId);
    if (!photo?.imageUrl) {
        console.error('❌ Селфи не найдено в памяти');
        await bot.sendMessage(chatId, '❌ Селфи не найдено, пришли его заново');
        return;
    }

    const scene = SCENE_PROMPTS[sceneKey];
    if (!scene) {
        console.error('❌ Неверный ключ сцены', sceneKey);
        return bot.sendMessage(chatId, '❌ Ошибка: неизвестный стиль');
    }

    setState(chatId, STATES.GENERATING);

    try {
        await bot.editMessageText(
            '⏳ Создаём фотосессию\n\n🧠 Анализируем лицо…',
            { chat_id: chatId, message_id: messageId }
        );
    } catch (err) {
        console.error('⚠️ Ошибка при обновлении статуса генерации', err.message);
    }

    const progressSteps = [
        '🧠 Анализируем лицо…',
        '🎨 Применяем стиль…',
        '✨ Финальные штрихи…'
    ];

    let step = 0;
    let lastProgressText = '';

    const progressInterval = setInterval(async () => {
        try {
            const text = `🎨 ${progressSteps[step]} ${step}/${progressSteps.length}`;

            // Не обновляем, если текст не изменился
            if (text === lastProgressText) return;
            lastProgressText = text;

            await bot.editMessageText(text, {
                chat_id: chatId,
                message_id: messageId
            });

            step++;
        } catch (err) {
            // Игнорируем ошибку "message is not modified"
            if (!err.message.includes('message is not modified')) {
                console.error('⚠️ Ошибка обновления прогресса:', err.message);
            }
        }
    }, 4000);

    try {
        console.log('🔹 Отправляем запрос на генерацию в Midjourney (GenAPI)');

        const startResp = await axios.post(
            `${GENAPI_BASE_URL}/networks/midjourney`,
            {
                prompt: scene.prompt,
                model: '7.0',
                aspectRatio: '9:16',           // ближе к твоим 832x1152
                characterReference: photo.imageUrl, // ← селфи как референс персонажа
                translate_input: false,
                upgrade_prompt: false,
                chaos: 10,
                quality: "1",
                stop: 100,
                stylize: 250,
            },
            {
                headers: {
                    Authorization: `Bearer ${GENAPI_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('🔹 Midjourney ответил:', startResp.data);

        const requestId = startResp.data.request_id;
        if (!requestId) throw new Error('❌ request_id не получен');

        let resultUrl = null;

        for (let i = 0; i < 360; i++) {
            const status = await axios.get(
                `${GENAPI_BASE_URL}/request/get/${requestId}`,
                { headers: { Authorization: `Bearer ${GENAPI_TOKEN}` } }
            );

            console.log(`🔹 Статус Midjourney [${i}]:`, status.data);

            if (status.data.status === 'success') {
                console.log('SUCCESS RAW:', JSON.stringify(status.data, null, 2));

                // вариант 1 — из result (массив строк-URL)
                const result = status.data.result;
                // вариант 2 — из full_response (массив объектов с url)
                const full = status.data.full_response;

                resultUrl =
                    full?.[0]?.url ||      // сначала из full_response
                    result?.[0] ||         // или из result
                    null;

                break;
            } else if (status.data.status === 'failed' || status.data.status === 'error') {
                throw new Error('❌ Midjourney: генерация завершилась с ошибкой на сервере');
            }

            await new Promise(r => setTimeout(r, 1000));
        }

        console.log('🔹 Итоговый resultUrl:', resultUrl);
        if (!resultUrl) throw new Error('Timeout: Midjourney не ответил за 360 секунд');

        // console.log('🔹 Отправляем запрос на генерацию в GenAPI');
        // const response = await axios.post(
        //     `${GENAPI_BASE_URL}/networks/flux-pulid`,
        //     {
        //         image: photo.imageUrl,
        //         prompt: scene.prompt,
        //         negative_prompt: scene.negativePrompt,
        //         id_weight: 1,
        //         width: 832,
        //         height: 1152,
        //         num_inference_steps: 28,
        //         guidance_scale: 7.5,
        //         start_step: 0,
        //         true_cfg: 1.2,
        //         max_sequence_length: '128',
        //         enable_safety_checker: false,
        //         translate_input: false
        //     },
        //     {
        //         headers: {
        //             Authorization: `Bearer ${GENAPI_TOKEN}`,
        //             'Content-Type': 'application/json'
        //         }
        //     }
        // );
        //
        // console.log('🔹 GenAPI ответил:', response.data);
        //
        // const requestId = response.data.request_id;
        // if (!requestId) throw new Error('❌ request_id не получен');
        //
        // let resultUrl = null;
        //
        // for (let i = 0; i < 360; i++) {
        //     const status = await axios.get(
        //         `${GENAPI_BASE_URL}/request/get/${requestId}`,
        //         // ^^^ request_id в пути, а не в params!
        //         { headers: { Authorization: `Bearer ${GENAPI_TOKEN}` } }
        //     );
        //
        //     console.log(`🔹 Статус генерации [${i}]:`, status.data);
        //
        //     if (status.data.status === 'success') {
        //         // дальше зависит от структуры ответа для flux-pulid
        //         // временно можно просто посмотреть, что там приходит
        //         console.log('SUCCESS RAW:', JSON.stringify(status.data, null, 2));
        //
        //         // если flux-pulid возвращает url прямо в result:
        //         resultUrl = status.data.result?.[0]?.url
        //             || status.data.result?.url
        //             || status.data.result;
        //         break;
        //     } else if (status.data.status === 'failed' || status.data.status === 'error') {
        //         throw new Error('❌ Генерация завершилась с ошибкой на сервере');
        //     }
        //
        //     await new Promise(r => setTimeout(r, 1000));
        // }
        //
        // if (!resultUrl) throw new Error('Timeout: генерация не завершилась за 360 секунд');

        let finalImageUrl = resultUrl;

        try {
            await bot.editMessageText(
                `⏳ Создаём фотосессию\n\n✨ Финальная обработка (апскейл + улучшение)…`,
                { chat_id: chatId, message_id: messageId }
            );

            console.log('🎨 Начинаю постобработку через Replicate...');
            const { processPortrait } = await import('./imageProcessor.js');

            // Обрабатываем через CodeFormer (enhance + upscale x2)
            finalImageUrl = await processPortrait(resultUrl);

            console.log('✅ Постобработка завершена:', finalImageUrl);
        } catch (err) {
            console.warn('⚠️ Постобработка не удалась, используем исходное:', err.message);
            finalImageUrl = resultUrl;
        }

        // Скачиваем финальное изображение
        console.log('📥 Скачиваю обработанное изображение...');
        const imgResponse = await axios.get(finalImageUrl, {
            responseType: 'arraybuffer',
            timeout: 30000
        });
        const finalBuffer = Buffer.from(imgResponse.data);
        console.log(`✅ Скачал фото (${finalBuffer.length} bytes)`);

        // ⭐ ЗАГРУЖАЕМ В R2
        console.log('☁️ Загружаю в Cloudflare R2...');
        const r2Key = `users/${chatId}/generated/${Date.now()}_${sceneKey}.png`;
        await uploadToR2(finalBuffer, r2Key, 'image/png');
        const publicUrl = `${R2_PUBLIC_BASE_URL}/${r2Key}`;
        console.log('🔹 Ссылка R2:', publicUrl);

        // ⭐ ОЧИЩАЕМ ПРОГРЕСС И ОТПРАВЛЯЕМ ФОТО
        clearInterval(progressInterval);
        await bot.deleteMessage(chatId, messageId);

        console.log('🔹 Отправляем результат в Telegram');

        await bot.sendPhoto(chatId, publicUrl, {
            caption:
                `✨ Готово!\n\n` +
                `Твоя фотосессия в стиле ${scene.name}\n\n` +
                `Хочешь попробовать другой стиль?`,
            reply_markup: {
                inline_keyboard: [
                    [{ text: '🎨 Другой стиль', callback_data: 'menu_styles' }],
                    [{ text: '📸 Новое селфи', callback_data: 'start_generate' }]
                ]
            }
        });

        console.log('🔹 Генерация завершена успешно');
        // await useGeneration(chatId);
    } catch (err) {
        clearInterval(progressInterval);
        console.error('❌ Ошибка во время генерации:', err.response?.data || err.message);
        await bot.sendMessage(chatId, '❌ Не удалось создать изображение. Попробуй ещё раз.');
    } finally {
        setState(chatId, STATES.CHOOSE_STYLE);
    }
}