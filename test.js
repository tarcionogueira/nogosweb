const Database = require('better-sqlite3');
const db = new Database('test.db', { verbose: console.log });
db.exec("CREATE TABLE IF NOT EXISTS test (id INTEGER PRIMARY KEY, content TEXT)");
const stmt = db.prepare("INSERT INTO test (content) VALUES (?)");
const info = stmt.run("hello world");
console.log(info.changes);
