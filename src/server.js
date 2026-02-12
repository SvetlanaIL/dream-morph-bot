import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiRouter } from './api/routes.js';
import { CONFIG } from './config/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createServer(bot) {
    const app = express();

    app.use(express.json());
    app.use(cors());

    // Статика для WebApp
    app.use(express.static(path.join(__dirname, '../public')));

    // API routes
    app.use('/api', createApiRouter(bot));

    // WebApp главная страница
    app.get('/photosessions', (req, res) => {
        res.sendFile(path.join(__dirname, '../public', 'photosessions.html'));
    });

    // Health check
    app.get('/', (req, res) => {
        res.json({ status: 'OK', bot: 'running' });
    });

    return app;
}

export function startServer(bot) {
    const app = createServer(bot);

    const PORT = CONFIG.server.port;
    app.listen(PORT, () => {
        console.log(`🌐 WebApp backend listening on http://localhost:${PORT}`);
    });
}
