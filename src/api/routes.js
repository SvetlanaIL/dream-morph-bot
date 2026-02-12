import express from 'express';
import { generate, SCENE_PROMPTS } from '../services/generator.js';

export function createApiRouter(bot) {
    const router = express.Router();

    // GET /api/styles — список стилей для WebApp
    router.get('/styles', (req, res) => {
        const styles = Object.entries(SCENE_PROMPTS).map(([key, scene]) => ({
            key,
            name: scene.name,
            preview: scene.previewUrl,
        }));

        res.json({ styles });
    });

    // POST /api/generate — запуск генерации из WebApp
    router.post('/generate', async (req, res) => {
        try {
            const { chatId, sceneKey } = req.body;

            if (!chatId || !sceneKey) {
                return res.status(400).json({ error: 'Missing chatId or sceneKey' });
            }

            console.log(`🔹 WebApp запросил генерацию: chatId=${chatId}, style=${sceneKey}`);

            const msg = await bot.sendMessage(chatId, '⏳ Создаём фотосессию…');

            generate(bot, chatId, sceneKey, msg.message_id).catch((err) => {
                console.error('❌ Генерация ошибка:', err);
                bot.sendMessage(chatId, '❌ Ошибка при генерации. Попробуй ещё раз.');
            });

            res.json({ ok: true, message: 'Generation started' });
        } catch (err) {
            console.error('❌ POST /api/generate ошибка:', err.message);
            res.status(500).json({ error: err.message });
        }
    });

    return router;
}
