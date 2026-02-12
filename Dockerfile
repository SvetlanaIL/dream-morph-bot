FROM node:20-slim

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем код
COPY . .

# Запуск
CMD ["node", "src/index.js"]
