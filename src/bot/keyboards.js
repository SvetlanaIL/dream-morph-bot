export const mainMenuKeyboard = {
    reply_markup: {
        inline_keyboard: [
            [{ text: '📸 Фотосессии', web_app: { url: process.env.WEBAPP_URL || 'http://localhost:3000/photosessions' } }],
            [{ text: '📊 Баланс', callback_data: 'show_balance' }],
            [{ text: 'ℹ️ Как это работает', callback_data: 'show_about' }],
        ],
    },
};

export const backMenuKeyboard = {
    reply_markup: {
        inline_keyboard: [
            [{ text: '⬅️ В меню', callback_data: 'back_to_menu' }],
        ],
    },
};

export const payKeyboard = {
    reply_markup: {
        inline_keyboard: [
            [{ text: '💎 Купить 10 генераций (299₽)', callback_data: 'buy_10' }],
            [{ text: '♾ Безлимит на месяц (699₽)', callback_data: 'buy_unlimited' }],
            [{ text: '⬅️ Назад', callback_data: 'back_to_menu' }],
        ],
    },
};
