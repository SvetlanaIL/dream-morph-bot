# 🌟 DreamMorph Bot

Telegram бот для создания AI-фотосессий из селфи.

## 🚀 Возможности

- 📸 Загрузка селфи с валидацией лица
- 🎨 Генерация фотосессий в разных стилях (Midjourney)
- ✨ Постобработка через CodeFormer (upscale + enhance)
- ☁️ Хранение в Cloudflare R2
- 💎 Система платежей и балансов
- 🌐 Telegram WebApp для выбора стилей

## 🛠 Технологии

- **Backend**: Node.js, Express
- **AI**: GenAPI.ru (Midjourney, Flux-PuLID), Replicate (CodeFormer)
- **Face validation**: Python FastAPI microservice
- **Storage**: Cloudflare R2
- **Database**: PostgreSQL (Neon)
- **Bot**: node-telegram-bot-api

## 📦 Установка

### 1. Клонируй репозиторий

\`\`\`bash
git clone https://github.com/ваш-username/dream-morph-bot.git
cd dream-morph-bot
\`\`\`

### 2. Установи зависимости

\`\`\`bash
npm install
\`\`\`

### 3. Настрой переменные окружения

Скопируй \`.env.example\` в \`.env\` и заполни:

\`\`\`bash
cp .env.example .env
\`\`\`

### 4. Запусти Face Service (Python)

\`\`\`bash
cd face-service
python -m venv venv
source venv/bin/activate  # на Windows: venv\\Scripts\\activate
pip install -r requirements.txt
python main.py
\`\`\`

### 5. Запусти бота

\`\`\`bash
node src/index.js
\`\`\`

## 🌐 WebApp

WebApp доступен по адресу \`/photosessions\`.

Для локальной разработки используй ngrok:

\`\`\`bash
ngrok http 3000
\`\`\`

## 🔧 Структура проекта

\`\`\`
dream-morph-bot/
├── src/
│   ├── services/       # Логика генерации, storage, database
│   ├── bot/            # Handlers, keyboards, states
│   ├── api/            # Express API routes
│   ├── config/         # Конфигурация
│   ├── server.js       # Express сервер
│   └── index.js        # Точка входа
├── face-service/       # Python микросервис для валидации
├── public/             # WebApp фронт
├── .env.example        # Пример переменных окружения
└── package.json
\`\`\`

## 📝 License

MIT
