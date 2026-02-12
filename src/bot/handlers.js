import { STATES, setState, getState, userPhotos } from './states.js';
import { mainMenuKeyboard, backMenuKeyboard, payKeyboard } from './keyboards.js';
import { getUserStats, isUnlimitedActive } from '../database.js';
// import { validateFace } from '../services/faceService.js';
import { uploadToR2 } from '../services/r2/r2Storage.js';
import { generate } from '../services/generator.js';
import { CONFIG } from '../config/constants.js';
import axios from 'axios';
import FormData from 'form-data';

export function registerHandlers(bot) {
    // /start
    bot.onText(/\/start/, async (msg) => {
        const chatId = msg.chat.id;
        setState(chatId, STATES.MAIN_MENU);

        await bot.sendMessage(
            chatId,
            '🌟 Привет! Я — DreamMorph\n\n' +
            '✨ Создам для тебя крутую фотосессию из селфи\n' +
            '📸 Выбери стиль → загрузи фото → получи результат за 1-2 минуты!',
            mainMenuKeyboard
        );
    });

    // Callback Query
    bot.on('callback_query', async (query) => {
        const chatId = query.message.chat.id;
        const messageId = query.message.message_id;
        const action = query.data;

        if (getState(chatId) === STATES.GENERATING) {
            await bot.answerCallbackQuery(query.id, {
                text: '⏳ Подожди, я уже создаю фото ✨',
                show_alert: false,
            });
            return;
        }

        await bot.answerCallbackQuery(query.id);

        // Общий обработчик всех style_*
        if (action.startsWith('style_')) {
            const sceneKey = action.replace('style_', '');
            const progressMsg = await bot.sendMessage(chatId, '⏳ Создаём фотосессию…');
            await generate(bot, chatId, sceneKey, progressMsg.message_id);
            return;
        }

        switch (action) {
            case 'start_generate':
                setState(chatId, STATES.WAITING_PHOTO);
                await bot.sendMessage(
                    chatId,
                    '📸 Загрузи селфи\n\n' +
                    '• одно лицо\n• без очков\n• хорошее освещение\n• без фильтров\n\n' +
                    '✨ Чем лучше селфи — тем круче результат',
                    backMenuKeyboard
                );
                break;

            case 'show_balance': {
                const stats = await getUserStats(chatId);
                const unlimited = await isUnlimitedActive(chatId);
                await bot.sendMessage(
                    chatId,
                    `💎 Баланс\n` +
                    `🎁 Бесплатные: ${stats.user.free_generations}\n` +
                    `💎 Платные: ${stats.user.paid_generations_left || 0}\n` +
                    `♾ Безлимит: ${unlimited ? 'активен' : 'нет'}\n` +
                    `📸 Всего создано: ${stats.user.total_generations}`,
                    backMenuKeyboard
                );
                break;
            }

            case 'show_about':
                await bot.sendMessage(
                    chatId,
                    '📸 Как это работает\n\n' +
                    '1️⃣ Загружаешь селфи\n' +
                    '2️⃣ Выбираешь стиль\n' +
                    '3️⃣ Я создаю фото за 1–2 минуты\n' +
                    '4️⃣ Получаешь результат ✨',
                    backMenuKeyboard
                );
                break;

            // case 'buy_10':
            //     await sendInvoice(
            //         chatId,
            //         '10 генераций',
            //         'Пакет из 10 фотосессий',
            //         299,
            //         'buy_10'
            //     );
            //     break;
            //
            // case 'buy_unlimited':
            //     await sendInvoice(
            //         chatId,
            //         'Безлимит',
            //         'Безлимитные генерации на 30 дней',
            //         699,
            //         'buy_unlimited'
            //     );
            //     break;


            case 'back_to_menu':
                setState(chatId, STATES.MAIN_MENU);
                await bot.editMessageText('📱 Главное меню', {
                    chat_id: chatId,
                    message_id: messageId,
                    ...mainMenuKeyboard,
                });
                break;
        }
    });

    // ============ ВАЛИДАЦИЯ СЕЛФИ ЧЕРЕЗ PYTHON ============
    async function validateSelfie(photoBuffer) {
        const form = new FormData();
        form.append('file', photoBuffer, {
            filename: 'selfie.jpg',
            contentType: 'image/jpeg'
        });

        try {
            const response = await axios.post(
                `${CONFIG.services.faceServiceUrl}/validate`,
                form,
                {
                    headers: {
                        ...form.getHeaders()
                    },
                    timeout: 15000
                }
            );

            console.log('🔍 Face validation:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ Face service error:', error.message);
            return {
                valid: false,
                error: 'Сервис проверки недоступен'
            };
        }
    }

    // Photo handler
    bot.on('photo', async (msg) => {
        const chatId = msg.chat.id;

        if (getState(chatId) !== STATES.WAITING_PHOTO) {
            return;
        }

        try {
            console.log(`📥 Скачиваю фото от ${chatId}...`);
            const fileId = msg.photo[msg.photo.length - 1].file_id;
            const file = await bot.getFile(fileId);
            const fileUrl = `https://api.telegram.org/file/bot${CONFIG.telegram.botToken}/${file.file_path}`;

            const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
            const photoBuffer = Buffer.from(response.data);

            console.log('🔍 Проверяю лицо...');
            const validation = await validateSelfie(photoBuffer);
            console.log('🔍 Face validation:', validation);

            if (!validation.valid) {
                await bot.sendMessage(chatId, `❌ ${validation.message}`, backMenuKeyboard);
                return;
            }

            console.log(`☁️ Загружаю в R2...`);
            const r2Key = `users/${chatId}/selfie/${Date.now()}.jpg`;
            await uploadToR2(photoBuffer, r2Key, 'image/jpeg');

            const imageUrl = `${CONFIG.storage.r2PublicBaseUrl}/${r2Key}`;

            userPhotos.set(chatId, {
                r2Key,
                imageUrl,
                validated: true,
                quality: validation.quality,
            });

            setState(chatId, STATES.CHOOSE_STYLE);

            await bot.sendMessage(
                chatId,
                '✅ Отлично, селфи получено!\n\n' +
                'Я запомнила твоё лицо и готова делать магию ✨\n' +
                'Открой меню фотосессий, чтобы выбрать стиль 👇',
                mainMenuKeyboard
            );
        } catch (err) {
            console.error('❌ Photo handler error:', err.message);
            await bot.sendMessage(chatId, '❌ Ошибка при обработке фото. Попробуй ещё раз.');
        }
    });
}
