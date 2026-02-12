FROM python:3.11-slim

WORKDIR /app

# Системные зависимости для OpenCV, dlib, и компиляции
RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    git \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    libglib2.0-0 \
    libgl1 \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Копируем requirements
COPY requirements.txt .

# Устанавливаем Python зависимости
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Создаём папку для моделей
RUN mkdir -p /root/.cache/weights

# Копируем код
COPY main.py .

# Порт
EXPOSE 5000

# Запуск
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000"]
