import 'dotenv/config';

export const CONFIG = {
    telegram: {
        botToken: process.env.TG_BOT_TOKEN,
        providerToken: process.env.TEST_PROVIDER_TOKEN,
    },
    services: {
        faceServiceUrl: process.env.FACE_SERVICE_URL || 'http://localhost:8000',
        genapiToken: process.env.GENAPI_TOKEN,
        genapiBaseUrl: 'https://api.gen-api.ru/api/v1',
    },
    storage: {
        r2PublicBaseUrl: process.env.R2_PUBLIC_BASE_URL,
    },
    server: {
        port: process.env.PORT || 3000,
    },
};
