import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET - Listar tarefas
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status") || "";
        const prioridade = searchParams.get("prioridade") || "";

        let query = `
            SELECT t.*, c.nome_cliente, 
                   u1.name as responsavel_nome, 
                   u2.name as criador_nome
            FROM tarefas t
            LEFT JOIN clientes c ON t.cliente_id = c.id
            LEFT JOIN usuarios u1 ON t.atribuido_a = u1.id
            LEFT JOIN usuarios u2 ON t.usuario_criador = u2.id
            WHERE 1=1
        `;
        const queryParams: any[] = [];

        if (status) {
            query += " AND t.status = ?";
            queryParams.push(status);
        }
        if (prioridade) {
            query += " AND t.prioridade = ?";
            queryParams.push(prioridade);
        }

        query += " ORDER BY t.data_criacao DESC";

        const tasks = db.prepare(query).all(...queryParams);
        return NextResponse.json(tasks);
    } catch (error) {
        console.error("Erro ao buscar tarefas:", error);
        return NextResponse.json({ error: "Erro ao buscar tarefas" }, { status: 500 });
    }
}

// POST - Criar tarefa
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { cliente_id, descricao, setor, prioridade, atribuido_a, usuario_criador } = body;

        if (!cliente_id || !descricao || !atribuido_a || !usuario_criador) {
            return NextResponse.json({ error: "Campos obrigatórios faltando" }, { status: 400 });
        }

        const stmt = db.prepare(`
            INSERT INTO tarefas (cliente_id, descricao, setor, prioridade, atribuido_a, usuario_criador)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(cliente_id, descricao, setor || null, prioridade || "Média", atribuido_a, usuario_criador);
        return NextResponse.json({ id: result.lastInsertRowid, message: "Tarefa criada" }, { status: 201 });
    } catch (error) {
        console.error("Erro ao criar tarefa:", error);
        return NextResponse.json({ error: "Erro ao criar tarefa" }, { status: 500 });
    }
}
