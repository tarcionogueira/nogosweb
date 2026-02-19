import Database from 'better-sqlite3';
import path from 'path';

// Determina o caminho do banco de dados
const dbPath = path.join(process.cwd(), 'antigravity.db');

// Singleton para o banco de dados
let db: Database.Database;

if (process.env.NODE_ENV === 'production') {
    db = new Database(dbPath);
    db.pragma('foreign_keys = ON');
} else {
    // Em desenvolvimento, use uma variável global para manter a conexão
    // Isso evita criar múltiplas conexões com HMR (Hot Module Replacement)
    if (!(global as any).db) {
        (global as any).db = new Database(dbPath);
        (global as any).db.pragma('foreign_keys = ON');
    }
    db = (global as any).db;
}

export default db;
