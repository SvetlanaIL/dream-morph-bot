import TelegramBot from 'node-telegram-bot-api';
import { CONFIG } from './config/constants.js';
import { initDatabase } from './database.js';
import { registerHandlers } from './bot/handlers.js';
import { startServer } from './server.js';

const bot = new TelegramBot(CONFIG.telegram.botToken, { polling: true });

await initDatabase();
console.log('✅ Database initialized');

registerHandlers(bot);
console.log('✅ Bot handlers registered');

startServer(bot);
console.log('✅ WebApp server started');

console.log('🤖 DreamMorph bot is running...');


// import TelegramBot from 'node-telegram-bot-api';
// import axios from 'axios';
// import 'dotenv/config';
// import { uploadToR2 } from './services/r2/r2Storage.js';
// import {
//     initDatabase,
//     getUser,
//     useGeneration,
//     getUserStats,
//     addPaidGenerations,
//     setUnlimited,
//     isUnlimitedActive
// } from './database.js';
// import FormData from 'form-data';
//
// const token = process.env.TG_BOT_TOKEN;
// const FACE_SERVICE_URL = process.env.FACE_SERVICE_URL || 'http://localhost:8000';
// const PROVIDER_TOKEN = process.env.TEST_PROVIDER_TOKEN;
// const GENAPI_TOKEN = process.env.GENAPI_TOKEN;
// const GENAPI_BASE_URL = 'https://api.gen-api.ru/api/v1';
// const R2_PUBLIC_BASE_URL = process.env.R2_PUBLIC_BASE_URL;
//
// const bot = new TelegramBot(token, { polling: true });
//
// await initDatabase();
// console.log('✅ Database initialized');
//
// // ================== STATES ==================
// const STATES = {
//     IDLE: 'IDLE',
//     MAIN_MENU: 'MAIN_MENU',
//     WAITING_PHOTO: 'WAITING_PHOTO',
//     CHOOSE_STYLE: 'CHOOSE_STYLE',
//     GENERATING: 'GENERATING',
//     PAYWALL: 'PAYWALL'
// };
//
// const userState = new Map();
// const userPhotos = new Map();
//
// const setState = (userId, state) => userState.set(userId, state);
// const getState = (userId) => userState.get(userId) || STATES.IDLE;
//
// // ================== STYLES ==================
// const SCENE_PROMPTS = {
//     hipster: {
//         name: '📸 Hipster Candid',
//         prompt:
//             'hipster candid portrait of the same person, wearing glasses, sitting on a bed against a plain light wall, wearing a simple white t-shirt and high-waisted jeans, professional point-and-shoot flash photography, natural relaxed pose, neutral expression, minimal makeup, natural skin texture with visible pores and small imperfections, realistic human proportions, 35mm film photo, slight film grain, high contrast, slightly desaturated colors, instagram hipster aesthetic, centered composition, shot on 35mm lens, unretouched natural skin texture with visible pores and freckles, original lip color and shape, keep eyeglasses exactly as in reference, NOT beauty filtered, NOT smoothed skin, high contrast natural look, slight film grain',
//         negativePrompt:
//             'glamour, studio beauty lighting, heavy makeup, skin smoothing, airbrushed skin, beauty filter, glossy or plastic look, enlarged lips, anime, cartoon, painting, illustration, CGI, fantasy background, bokeh, soft-focus glow, overly saturated colors, tilt-shift, wide-angle distortion, fisheye, extreme retouching, unrealistic body proportions, changed face, different person, smooth skin, beauty filter, skin smoothing, altered lips, removed glasses, glossy plastic look, airbrushed, heavy makeup, CGI, unrealistic, anime, cartoon, painting, glamour, studio lighting, beauty retouch, oversaturated',
//         previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
//     },
//     pinkGlam: {
//         name: 'Pink Glam',
//         prompt: 'A woman with light skin and long flowing hair, dressed in a voluminous pink dress that resembles a cloud, with large ruffled layers of fabric. She walks confidently toward the camera, her dress billowing and moving with each step. The camera captures the fluid motion of the dress, with kinetic motion blur accentuating the dynamic movement of the ruffles. Soft light illuminates the dress, enhancing its ethereal quality, while the background remains softly blurred, emphasizing the surreal and fashion-forward aesthetic of the scene. The shot is taken from a low angle, Canon EOS R5 with an 85mm lens',
//         negativePrompt: 'changed face, different person, altered facial features, smooth plastic skin, beauty filter, airbrushed, fake skin, enlarged lips, changed lip shape, removed glasses, changed eye shape, changed nose, cartoon, anime, painting, CGI, illustration, heavy makeup, glamour retouch, face morph, face swap, different identity, beauty app filter, instagram filter, TikTok filter, FaceTune, smooth skin filter, pore removal, skin smoothing, facial surgery look, injected lips, fake eyelashes, heavy contouring, unnatural proportions, exaggerated features',
//         previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
//     },
//     ModernGlam: {
//         name: 'Modern Glam',
//         prompt: 'Create an ultra-realistic portrait of a captivating woman with long, flowing hair partially covering one eye. She is styled glamorously, wearing a chic black blazer over a black bra, with a silver chain belt accentuating her waist.\n' +
//             'Her makeup features dramatic winged eyeliner, shimmering eyeshadow, and glossy, full lips. She poses confidently, gazing directly at the viewer with an intense, magnetic look, creating a powerful and modern portrait.\n' +
//             'The background is a dark minimalist photo studio with subtle backlighting forming a soft halo around her head.\n' +
//             'Preserve her exact face without any changes.',
//         negativePrompt: 'changed face, different person, altered facial features, smooth plastic skin, beauty filter, airbrushed, fake skin, enlarged lips, changed lip shape, removed glasses, changed eye shape, changed nose, cartoon, anime, painting, CGI, illustration, heavy makeup, glamour retouch, face morph, face swap, different identity, beauty app filter, instagram filter, TikTok filter, FaceTune, smooth skin filter, pore removal, skin smoothing, facial surgery look, injected lips, fake eyelashes, heavy contouring, unnatural proportions, exaggerated features',
//         previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
//     },
//     sunKissed: {
//         name: 'Sun Kissed',
//         prompt: 'Ultra-realistic iPhone 15 selfie of the same person from the reference photo, sun-kissed skin with a warm golden glow, slicked-back hair with a few loose tendrils around the ears, dreamy gaze and natural glossy lips. They are wearing sculptural gold earrings shaped like ginkgo leaves, with fluid folded texture, organic curves and a high-polish shine that catches the sunlight, creating an elegant statement piece. A white satin top with thin straps, soft daylight illuminating the face, visible peach fuzz and cinematic softness, quiet luxury mood, warm golden tones and Mediterranean femininity. Shot on iPhone 15 Pro Max, hyper-detailed, Vogue magazine style, editorial aesthetic. Keep the face 100% identical to the reference selfie, preserve all facial features and overall identity.',
//         negativePrompt: 'changed face, different person, altered facial features, smooth plastic skin, beauty filter, airbrushed, fake skin, enlarged lips, changed lip shape, removed glasses, changed eye shape, changed nose, cartoon, anime, painting, CGI, illustration, heavy makeup, glamour retouch, face morph, face swap, different identity, beauty app filter, instagram filter, TikTok filter, FaceTune, smooth skin filter, pore removal, skin smoothing, facial surgery look, injected lips, fake eyelashes, heavy contouring, unnatural proportions, exaggerated features',
//         previewUrl: 'https://storage.yandexcloud.net/dreammorph-images/1770480456_69876348b8960.png'
//     },
// };
//
// async function sendStylesMenu(chatId) {
//     for (const [key, scene] of Object.entries(SCENE_PROMPTS)) {
//         if (!scene.previewUrl) continue;
//
//         await bot.sendPhoto(chatId, scene.previewUrl, {
//             caption: `📸 ${scene.name}`,
//             reply_markup: {
//                 inline_keyboard: [
//                     [{ text: 'Сгенерировать', callback_data: `style_${key}` }]
//                 ]
//             }
//         });
//     }
// }
//
// // ================== KEYBOARDS ==================
// const mainMenuKeyboard = {
//     reply_markup: {
//         inline_keyboard: [
//             [{ text: '🚀 Создать фотосессию', callback_data: 'start_generate' }],
//             [{ text: '📊 Баланс', callback_data: 'show_balance' }],
//             [{ text: 'ℹ️ Как это работает', callback_data: 'show_about' }]
//         ]
//     }
// };
//
// // const styleKeyboard = {
// //     reply_markup: {
// //         inline_keyboard: [
// //             [{ text: '📸 Modern Glam', callback_data: 'style_ModernGlam' }],
// //             [{ text: '📸 Pink Glam', callback_data: 'style_pinkGlam' }],
// //             [{ text: '📸 Hipster Candid', callback_data: 'style_hipster' }],
// //             [{ text: '⬅️ В меню', callback_data: 'back_to_menu' }]
// //         ]
// //     }
// // };
//
// const backMenuKeyboard = {
//     reply_markup: {
//         inline_keyboard: [[{ text: '⬅️ В меню', callback_data: 'back_to_menu' }]]
//     }
// };
//
// const payKeyboard = {
//     reply_markup: {
//         inline_keyboard: [
//             [{ text: '💳 Купить 10 генераций — 299₽', callback_data: 'buy_10' }],
//             [{ text: '💎 Купить безлимит — 699₽', callback_data: 'buy_unlimited' }],
//             [{ text: '⬅️ В меню', callback_data: 'back_to_menu' }]
//         ]
//     }
// };
//
// // // ================== TELEGRAM STARS ==================
// // async function sendStarsInvoice(chatId, title, description, stars, payload) {
// //     await bot.sendInvoice(
// //         chatId,
// //         title,
// //         description,
// //         payload,
// //         '',          // provider_token — ПУСТО для Stars
// //         'XTR',       // currency
// //         [{ label: title, amount: stars }]
// //     );
// // }
//
// //Тестовые платежи
// async function sendInvoice(chatId, title, description, priceRub, payload) {
//     const amountInKopecks = priceRub * 100; // Telegram требует копейки
//     await bot.sendInvoice(
//         chatId,
//         title,
//         description,
//         payload,
//         PROVIDER_TOKEN, // токен тестового провайдера
//         'RUB',         // валюта
//         [{ label: title, amount: priceRub * 100 }]
//     );
// }
//
//
// // ============ ВАЛИДАЦИЯ СЕЛФИ ЧЕРЕЗ PYTHON ============
// async function validateSelfie(photoBuffer) {
//     const form = new FormData();
//     form.append('file', photoBuffer, {
//         filename: 'selfie.jpg',
//         contentType: 'image/jpeg'
//     });
//
//     try {
//         const response = await axios.post(
//             `${FACE_SERVICE_URL}/validate`,
//             form,
//             {
//                 headers: {
//                     ...form.getHeaders()
//                 },
//                 timeout: 15000
//             }
//         );
//
//         console.log('🔍 Face validation:', response.data);
//         return response.data;
//     } catch (error) {
//         console.error('❌ Face service error:', error.message);
//         return {
//             valid: false,
//             error: 'Сервис проверки недоступен'
//         };
//     }
// }
//
// // ================== /START ==================
// bot.onText(/\/start/, async (msg) => {
//     const chatId = msg.chat.id;
//     await getUser(chatId);
//     setState(chatId, STATES.MAIN_MENU);
//
//     await bot.sendMessage(
//         chatId,
//         '🌟 Привет! Я DreamMorph\n\n' +
//         'Я создаю фотосессии по твоему селфи ✨\n\n' +
//         '🎁 У тебя есть 3 бесплатные генерации\n\n' +
//         'Начнём?',
//         mainMenuKeyboard
//     );
// });
//
// // ================== CALLBACKS ==================
// bot.on('callback_query', async (query) => {
//     const chatId = query.message.chat.id;
//     const messageId = query.message.message_id;
//     const action = query.data;
//
//     if (getState(chatId) === STATES.GENERATING) {
//         await bot.answerCallbackQuery(query.id, {
//             text: '⏳ Подожди, я уже создаю фото ✨',
//             show_alert: false
//         });
//         return;
//     }
//
//     await bot.answerCallbackQuery(query.id);
//
//     // общий обработчик всех style_*
//     if (action.startsWith('style_')) {
//         const sceneKey = action.replace('style_', ''); // 'style_hipster' -> 'hipster'
//
//         // отправляем отдельное сообщение-прогресс,
//         // его message_id передаём в generate
//         const progressMsg = await bot.sendMessage(
//             chatId,
//             '⏳ Создаём фотосессию…'
//         );
//
//         await generate(chatId, sceneKey, progressMsg.message_id);
//         return;
//     }
//
//     switch (action) {
//         case 'start_generate':
//             setState(chatId, STATES.WAITING_PHOTO);
//             await bot.sendMessage(
//                 chatId,
//                 '📸 Загрузи селфи\n\n' +
//                 '• одно лицо\n• без очков\n• хорошее освещение\n• без фильтров\n\n' +
//                 '✨ Чем лучше селфи — тем круче результат',
//                 backMenuKeyboard
//             );
//             break;
//
//         case 'menu_styles':
//             setState(chatId, STATES.CHOOSE_STYLE);
//             await bot.editMessageText(
//                 '🎨 Выбери стиль фотосессии:',
//                 { chat_id: chatId, message_id: messageId }
//             );
//             await sendStylesMenu(chatId);
//             break;
//
//         case 'show_balance': {
//             const stats = await getUserStats(chatId);
//             const unlimited = await isUnlimitedActive(chatId);
//             await bot.sendMessage(
//                 chatId,
//                 `💎 Баланс\n` +
//                 `🎁 Бесплатные: ${stats.user.free_generations}\n` +
//                 `💎 Платные: ${stats.user.paid_generations_left || 0}\n` +
//                 `♾ Безлимит: ${unlimited ? 'активен' : 'нет'}\n` +
//                 `📸 Всего создано: ${stats.user.total_generations}`,
//                 backMenuKeyboard
//             );
//             break;
//         }
//
//         case 'show_about':
//             await bot.sendMessage(
//                 chatId,
//                 '📸 Как это работает\n\n' +
//                 '1️⃣ Загружаешь селфи\n' +
//                 '2️⃣ Выбираешь стиль\n' +
//                 '3️⃣ Я создаю фото за 1–2 минуты\n' +
//                 '4️⃣ Получаешь результат ✨',
//                 backMenuKeyboard
//             );
//             break;
//
//         case 'buy_10':
//             await sendInvoice(
//                 chatId,
//                 '10 генераций',
//                 'Пакет из 10 фотосессий',
//                 299,
//                 'buy_10'
//             );
//             break;
//
//         case 'buy_unlimited':
//             await sendInvoice(
//                 chatId,
//                 'Безлимит',
//                 'Безлимитные генерации на 30 дней',
//                 699,
//                 'buy_unlimited'
//             );
//             break;
//
//         case 'back_to_menu':
//             setState(chatId, STATES.MAIN_MENU);
//             await bot.editMessageText(
//                 '📱 Главное меню',
//                 { chat_id: chatId, message_id: messageId, ...mainMenuKeyboard }
//             );
//             break;
//     }
// });
//
// // ================== SUCCESSFUL PAYMENT ==================
// bot.on('successful_payment', async (msg) => {
//     const chatId = msg.chat.id;
//     const payload = msg.successful_payment.invoice_payload;
//
//     if (payload === 'buy_10') {
//         await addPaidGenerations(chatId, 10);
//         await bot.sendMessage(chatId, '🎉 Начислено 10 генераций!');
//     }
//
//     if (payload === 'buy_unlimited') {
//         await setUnlimited(chatId);
//         await bot.sendMessage(chatId, '💎 Безлимит активирован на 30 дней!');
//     }
// });
//
// // ============ ОБРАБОТКА ФОТО ============
//
// bot.on('photo', async (msg) => {
//     const chatId = msg.chat.id
//     const state = getState(chatId)
//
//     if (state !== STATES.WAITING_PHOTO) {
//         return
//     }
//
//     const photo = msg.photo[msg.photo.length - 1];
//
//     try {
//         await bot.sendChatAction(chatId, 'upload_photo');
//
//         // 1️⃣ Скачиваем фото из Telegram
//         console.log(`📥 Скачиваю фото от ${chatId}...`);
//         const fileObj = await bot.getFile(photo.file_id);
//         const fileUrl = `https://api.telegram.org/file/bot${token}/${fileObj.file_path}`;
//         const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
//         const photoBuffer = Buffer.from(response.data);
//
//         // 2️⃣ ВАЛИДИРУЕМ ЧЕРЕЗ PYTHON
//         console.log(`🔍 Проверяю лицо...`);
//         const validation = await validateSelfie(photoBuffer);
//
//         if (!validation.valid) {
//             return bot.sendMessage(
//                 chatId,
//                 `❌ Селфи не прошло проверку:\n\n${validation.error || validation.message}\n\n` +
//                 `Убедись что:\n` +
//                 `✓ На фото одно лицо\n` +
//                 `✓ Лицо хорошо видно\n` +
//                 `✓ Фото не размыто\n\n` +
//                 `Пришли ещё фото 📸`,
//                 backMenuKeyboard
//             );
//         }
//
//         // 3️⃣ Загружаем в R2
//         console.log(`☁️ Загружаю в R2...`);
//         const r2Key = `users/${chatId}/selfie/${Date.now()}.jpg`;
//         await uploadToR2(photoBuffer, r2Key, 'image/jpeg');
//
//         // Сохраняем в памяти
//         const imageUrl = `${R2_PUBLIC_BASE_URL}/${r2Key}`;
//
//         userPhotos.set(chatId, {
//             r2Key,
//             imageUrl,
//             validated: true,
//             quality: validation.quality
//         });
//
//         setState(chatId, STATES.CHOOSE_STYLE)
//
//         await bot.sendMessage(
//             chatId,
//             '✅ Отлично, селфи получено!\n\n' +
//             'Я запомнила твоё лицо и готова делать магию ✨\n' +
//             'Выбери стиль 👇'
//         );
//         await sendStylesMenu(chatId);
//
//     } catch (error) {
//         console.error('❌ Photo handler error:', error.message);
//         await bot.sendMessage(chatId, `😞 Ошибка при обработке фото: ${error.message}`);
//     }
// });
//
// // ================== GENERATION ==================
// async function generate(chatId, sceneKey, messageId) {
//     console.log('🔹 Запуск генерации для', chatId, 'со стилем', sceneKey);
//     if (getState(chatId) === STATES.GENERATING) {
//         await bot.answerCallbackQuery(messageId, {
//             text: '⏳ Я уже создаю фото, подожди чуть-чуть ✨',
//             show_alert: false
//         });
//         return;
//     }
//
//     const stats = await getUserStats(chatId);
//     console.log('DEBUG: user stats', stats);
//     // console.log('DEBUG: user stats', stats.user);
//
//     // if (stats.user.free_generations <= 0) {
//     //     setState(chatId, STATES.PAYWALL);
//     //     await bot.sendMessage(
//     //         chatId,
//     //         '😔 Бесплатные генерации закончились\n\n' +
//     //         '💎 Хочешь продолжить создавать фотосессии?',
//     //         payKeyboard
//     //     );
//     //     return;
//     // }
//
//     const photo = userPhotos.get(chatId);
//     if (!photo?.imageUrl) {
//         console.error('❌ Селфи не найдено в памяти');
//         await bot.sendMessage(chatId, '❌ Селфи не найдено, пришли его заново');
//         return;
//     }
//
//     const scene = SCENE_PROMPTS[sceneKey];
//     if (!scene) {
//         console.error('❌ Неверный ключ сцены', sceneKey);
//         return bot.sendMessage(chatId, '❌ Ошибка: неизвестный стиль');
//     }
//
//     setState(chatId, STATES.GENERATING);
//
//     try {
//         await bot.editMessageText(
//             '⏳ Создаём фотосессию\n\n🧠 Анализируем лицо…',
//             { chat_id: chatId, message_id: messageId }
//         );
//     } catch (err) {
//         console.error('⚠️ Ошибка при обновлении статуса генерации', err.message);
//     }
//
//     const progressSteps = [
//         '🧠 Анализируем лицо…',
//         '🎨 Применяем стиль…',
//         '✨ Финальные штрихи…'
//     ];
//
//     let step = 0;
//     let lastProgressText = '';
//
//     const progressInterval = setInterval(async () => {
//         try {
//             const text = `🎨 ${progressSteps[step]} ${step}/${progressSteps.length}`;
//
//             // Не обновляем, если текст не изменился
//             if (text === lastProgressText) return;
//             lastProgressText = text;
//
//             await bot.editMessageText(text, {
//                 chat_id: chatId,
//                 message_id: messageId
//             });
//
//             step++;
//         } catch (err) {
//             // Игнорируем ошибку "message is not modified"
//             if (!err.message.includes('message is not modified')) {
//                 console.error('⚠️ Ошибка обновления прогресса:', err.message);
//             }
//         }
//     }, 4000);
//
//     try {
//         console.log('🔹 Отправляем запрос на генерацию в Midjourney (GenAPI)');
//
//         const startResp = await axios.post(
//             `${GENAPI_BASE_URL}/networks/midjourney`,
//             {
//                 prompt: scene.prompt,
//                 model: '7.0',
//                 aspectRatio: '9:16',           // ближе к твоим 832x1152
//                 characterReference: photo.imageUrl, // ← селфи как референс персонажа
//                 translate_input: false,
//                 upgrade_prompt: false,
//                 chaos: 10,
//                 quality: "1",
//                 stop: 100,
//                 stylize: 250,
//             },
//             {
//                 headers: {
//                     Authorization: `Bearer ${GENAPI_TOKEN}`,
//                     'Content-Type': 'application/json'
//                 }
//             }
//         );
//
//         console.log('🔹 Midjourney ответил:', startResp.data);
//
//         const requestId = startResp.data.request_id;
//         if (!requestId) throw new Error('❌ request_id не получен');
//
//         let resultUrl = null;
//
//         for (let i = 0; i < 360; i++) {
//             const status = await axios.get(
//                 `${GENAPI_BASE_URL}/request/get/${requestId}`,
//                 { headers: { Authorization: `Bearer ${GENAPI_TOKEN}` } }
//             );
//
//             console.log(`🔹 Статус Midjourney [${i}]:`, status.data);
//
//             if (status.data.status === 'success') {
//                 console.log('SUCCESS RAW:', JSON.stringify(status.data, null, 2));
//
//                 // вариант 1 — из result (массив строк-URL)
//                 const result = status.data.result;
//                 // вариант 2 — из full_response (массив объектов с url)
//                 const full = status.data.full_response;
//
//                 resultUrl =
//                     full?.[0]?.url ||      // сначала из full_response
//                     result?.[0] ||         // или из result
//                     null;
//
//                 break;
//             } else if (status.data.status === 'failed' || status.data.status === 'error') {
//                 throw new Error('❌ Midjourney: генерация завершилась с ошибкой на сервере');
//             }
//
//             await new Promise(r => setTimeout(r, 1000));
//         }
//
//         console.log('🔹 Итоговый resultUrl:', resultUrl);
//         if (!resultUrl) throw new Error('Timeout: Midjourney не ответил за 360 секунд');
//
//         // console.log('🔹 Отправляем запрос на генерацию в GenAPI');
//         // const response = await axios.post(
//         //     `${GENAPI_BASE_URL}/networks/flux-pulid`,
//         //     {
//         //         image: photo.imageUrl,
//         //         prompt: scene.prompt,
//         //         negative_prompt: scene.negativePrompt,
//         //         id_weight: 1,
//         //         width: 832,
//         //         height: 1152,
//         //         num_inference_steps: 28,
//         //         guidance_scale: 7.5,
//         //         start_step: 0,
//         //         true_cfg: 1.2,
//         //         max_sequence_length: '128',
//         //         enable_safety_checker: false,
//         //         translate_input: false
//         //     },
//         //     {
//         //         headers: {
//         //             Authorization: `Bearer ${GENAPI_TOKEN}`,
//         //             'Content-Type': 'application/json'
//         //         }
//         //     }
//         // );
//         //
//         // console.log('🔹 GenAPI ответил:', response.data);
//         //
//         // const requestId = response.data.request_id;
//         // if (!requestId) throw new Error('❌ request_id не получен');
//         //
//         // let resultUrl = null;
//         //
//         // for (let i = 0; i < 360; i++) {
//         //     const status = await axios.get(
//         //         `${GENAPI_BASE_URL}/request/get/${requestId}`,
//         //         // ^^^ request_id в пути, а не в params!
//         //         { headers: { Authorization: `Bearer ${GENAPI_TOKEN}` } }
//         //     );
//         //
//         //     console.log(`🔹 Статус генерации [${i}]:`, status.data);
//         //
//         //     if (status.data.status === 'success') {
//         //         // дальше зависит от структуры ответа для flux-pulid
//         //         // временно можно просто посмотреть, что там приходит
//         //         console.log('SUCCESS RAW:', JSON.stringify(status.data, null, 2));
//         //
//         //         // если flux-pulid возвращает url прямо в result:
//         //         resultUrl = status.data.result?.[0]?.url
//         //             || status.data.result?.url
//         //             || status.data.result;
//         //         break;
//         //     } else if (status.data.status === 'failed' || status.data.status === 'error') {
//         //         throw new Error('❌ Генерация завершилась с ошибкой на сервере');
//         //     }
//         //
//         //     await new Promise(r => setTimeout(r, 1000));
//         // }
//         //
//         // if (!resultUrl) throw new Error('Timeout: генерация не завершилась за 360 секунд');
//
//         let finalImageUrl = resultUrl;
//
//         try {
//             await bot.editMessageText(
//                 `⏳ Создаём фотосессию\n\n✨ Финальная обработка (апскейл + улучшение)…`,
//                 { chat_id: chatId, message_id: messageId }
//             );
//
//             console.log('🎨 Начинаю постобработку через Replicate...');
//             const { processPortrait } = await import('./services/imageProcessor.js');
//
//             // Обрабатываем через CodeFormer (enhance + upscale x2)
//             finalImageUrl = await processPortrait(resultUrl);
//
//             console.log('✅ Постобработка завершена:', finalImageUrl);
//         } catch (err) {
//             console.warn('⚠️ Постобработка не удалась, используем исходное:', err.message);
//             finalImageUrl = resultUrl;
//         }
//
//         // Скачиваем финальное изображение
//         console.log('📥 Скачиваю обработанное изображение...');
//         const imgResponse = await axios.get(finalImageUrl, {
//             responseType: 'arraybuffer',
//             timeout: 30000
//         });
//         const finalBuffer = Buffer.from(imgResponse.data);
//         console.log(`✅ Скачал фото (${finalBuffer.length} bytes)`);
//
//         // ⭐ ЗАГРУЖАЕМ В R2
//         console.log('☁️ Загружаю в Cloudflare R2...');
//         const r2Key = `users/${chatId}/generated/${Date.now()}_${sceneKey}.png`;
//         await uploadToR2(finalBuffer, r2Key, 'image/png');
//         const publicUrl = `${R2_PUBLIC_BASE_URL}/${r2Key}`;
//         console.log('🔹 Ссылка R2:', publicUrl);
//
//         // ⭐ ОЧИЩАЕМ ПРОГРЕСС И ОТПРАВЛЯЕМ ФОТО
//         clearInterval(progressInterval);
//         await bot.deleteMessage(chatId, messageId);
//
//         console.log('🔹 Отправляем результат в Telegram');
//
//         await bot.sendPhoto(chatId, publicUrl, {
//             caption:
//                 `✨ Готово!\n\n` +
//                 `Твоя фотосессия в стиле ${scene.name}\n\n` +
//                 `Хочешь попробовать другой стиль?`,
//             reply_markup: {
//                 inline_keyboard: [
//                     [{ text: '🎨 Другой стиль', callback_data: 'menu_styles' }],
//                     [{ text: '📸 Новое селфи', callback_data: 'start_generate' }]
//                 ]
//             }
//         });
//
//         console.log('🔹 Генерация завершена успешно');
//         // await useGeneration(chatId);
//     } catch (err) {
//         clearInterval(progressInterval);
//         console.error('❌ Ошибка во время генерации:', err.response?.data || err.message);
//         await bot.sendMessage(chatId, '❌ Не удалось создать изображение. Попробуй ещё раз.');
//     } finally {
//         setState(chatId, STATES.CHOOSE_STYLE);
//     }
// }


