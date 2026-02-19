const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(process.cwd(), 'antigravity.db');
const db = new Database(dbPath, { verbose: console.log });

console.log('Semeando banco de dados...');

// Função para criar hash de senha
const salt = bcrypt.genSaltSync(10);
const passwordHash = bcrypt.hashSync('123', salt);

const adminUser = {
    name: 'Administrador',
    email: 'admin@nogos.com.br',
    username: 'admin',
    password: passwordHash, // Senha hasheada
    role: 'Administrador'
};

try {
    // Verificar se já existe
    const stmtCheck = db.prepare('SELECT id FROM usuarios WHERE username = ?');
    const existing = stmtCheck.get(adminUser.username);

    if (!existing) {
        const stmtInsert = db.prepare(`
            INSERT INTO usuarios (name, email, username, password, role)
            VALUES (@name, @email, @username, @password, @role)
        `);

        stmtInsert.run(adminUser);
        console.log('Usuário admin criado com sucesso!');
        console.log('Login: admin');
        console.log('Senha: 123');
    } else {
        console.log('Usuário admin já existe.');

        // Opcional: Atualizar senha se já existir para garantir acesso
        const stmtUpdate = db.prepare('UPDATE usuarios SET password = ? WHERE username = ?');
        stmtUpdate.run(passwordHash, adminUser.username);
        console.log('Senha do admin resetada para: 123');
    }
} catch (error) {
    console.error('Erro ao semear:', error);
} finally {
    db.close();
}
