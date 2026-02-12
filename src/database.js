import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DB_URL,
    ssl: { rejectUnauthorized: false }
});

export async function initDatabase() {
    try {
        // 1) users
        await pool.query(`
          CREATE TABLE IF NOT EXISTS users (
            chat_id BIGINT PRIMARY KEY,
            first_name VARCHAR(255),
            created_at TIMESTAMP DEFAULT NOW(),
    
            free_generations INTEGER DEFAULT 3,
            total_generations INTEGER DEFAULT 0,
    
            -- paid_generations = сколько платных ГЕНЕРАЦИЙ ИСПОЛЬЗОВАНО (статистика)
            paid_generations INTEGER DEFAULT 0,
    
            -- paid_generations_left = сколько купленных генераций ОСТАЛОСЬ
            paid_generations_left INTEGER DEFAULT 0,
    
            -- unlimited
            is_unlimited BOOLEAN DEFAULT false,
            unlimited_until TIMESTAMP NULL,
    
            last_generation TIMESTAMP
          )
        `);

        // 2) generations history
        await pool.query(`
          CREATE TABLE IF NOT EXISTS generations (
            id SERIAL PRIMARY KEY,
            chat_id BIGINT REFERENCES users(chat_id) ON DELETE CASCADE,
            style VARCHAR(255),
            r2_key VARCHAR(255),
            created_at TIMESTAMP DEFAULT NOW()
          )
        `);

        // 3) Миграции: если таблица была создана раньше
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS paid_generations_left INTEGER DEFAULT 0`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_unlimited BOOLEAN DEFAULT false`);
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS unlimited_until TIMESTAMP NULL`);

        console.log('✅ Neon PostgreSQL готов!');
    } catch (error) {
        console.error('❌ Database init error:', error);
    }
}

export async function getUser(chatId) {
    try {
        let res = await pool.query(
            'SELECT * FROM users WHERE chat_id = $1',
            [chatId]
        );

        if (res.rows.length === 0) {
            await pool.query(
                'INSERT INTO users (chat_id, first_name, free_generations) VALUES ($1, $2, 3)',
                [chatId, 'Пользователь']
            );
            res = await pool.query('SELECT * FROM users WHERE chat_id = $1', [chatId]);
        }

        return res.rows[0];
    } catch (error) {
        console.error('❌ getUser error:', error);
        return null;
    }
}

// ================== PAYMENTS HELPERS ==================

export async function addPaidGenerations(chatId, count) {
    try {
        await getUser(chatId);

        await pool.query(
            `UPDATE users
       SET paid_generations_left = paid_generations_left + $2
       WHERE chat_id = $1`,
            [chatId, count]
        );

        return { success: true };
    } catch (error) {
        console.error('❌ addPaidGenerations error:', error);
        return { success: false };
    }
}

export async function setUnlimited(chatId, days = 30) {
    try {
        await getUser(chatId);

        await pool.query(
            `UPDATE users
       SET is_unlimited = true,
           unlimited_until = NOW() + ($2 || ' days')::interval
       WHERE chat_id = $1`,
            [chatId, String(days)]
        );

        return { success: true };
    } catch (error) {
        console.error('❌ setUnlimited error:', error);
        return { success: false };
    }
}

export async function isUnlimitedActive(chatId) {
    try {
        const user = await getUser(chatId);
        if (!user) return false;

        if (!user.is_unlimited) return false;
        if (!user.unlimited_until) return false;

        return new Date(user.unlimited_until) > new Date();
    } catch (error) {
        console.error('❌ isUnlimitedActive error:', error);
        return false;
    }
}

// ================== GENERATIONS ==================

/**
 * Списывает 1 генерацию:
 * 1) если unlimited активен — не списывает free/paid, просто пишет историю
 * 2) иначе free_generations--
 * 3) иначе paid_generations_left--
 * 4) иначе ошибка "генерации закончились"
 *
 * paid_generations увеличиваем только если списали платную генерацию (для статистики)
 */
export async function useGeneration(chatId, style, r2Key) {
    try {
        const user = await getUser(chatId);
        if (!user) return { success: false, message: 'Пользователь не найден' };

        const unlimitedActive =
            user.is_unlimited &&
            user.unlimited_until &&
            new Date(user.unlimited_until) > new Date();

        if (unlimitedActive) {
            // unlimited: ничего не списываем
            await pool.query(
                `UPDATE users
         SET total_generations = total_generations + 1,
             last_generation = NOW()
         WHERE chat_id = $1`,
                [chatId]
            );
        } else if (user.free_generations > 0) {
            // free
            await pool.query(
                `UPDATE users
         SET free_generations = free_generations - 1,
             total_generations = total_generations + 1,
             last_generation = NOW()
         WHERE chat_id = $1`,
                [chatId]
            );
        } else if (user.paid_generations_left > 0) {
            // paid
            await pool.query(
                `UPDATE users
         SET paid_generations_left = paid_generations_left - 1,
             paid_generations = paid_generations + 1,
             total_generations = total_generations + 1,
             last_generation = NOW()
         WHERE chat_id = $1`,
                [chatId]
            );
        } else {
            return { success: false, message: 'Генерации закончились' };
        }

        await pool.query(
            'INSERT INTO generations (chat_id, style, r2_key) VALUES ($1, $2, $3)',
            [chatId, style || 'custom', r2Key || 'generated']
        );

        return { success: true };
    } catch (error) {
        console.error('❌ useGeneration error:', error);
        return { success: false, message: 'Ошибка списания генерации' };
    }
}

export async function getUserStats(chatId) {
    try {
        const user = await getUser(chatId);
        if (!user) return null;

        const res = await pool.query(
            'SELECT * FROM generations WHERE chat_id = $1 ORDER BY created_at DESC LIMIT 10',
            [chatId]
        );

        return { user, generations: res.rows };
    } catch (error) {
        console.error('❌ getUserStats error:', error);
        return null;
    }
}
