import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET - Listar ordens de serviço
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status") || "";
        const search = searchParams.get("search") || "";

        let query = `
            SELECT os.*, c.nome_cliente 
            FROM ordens_servico os 
            LEFT JOIN clientes c ON os.cliente_id = c.id
            WHERE 1=1
        `;
        const queryParams: any[] = [];

        if (status) {
            query += " AND os.status = ?";
            queryParams.push(status);
        }

        if (search) {
            query += " AND (os.descricao_problema LIKE ? OR c.nome_cliente LIKE ? OR os.produto_equipamento LIKE ?)";
            queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        query += " ORDER BY os.data_criacao DESC";

        const orders = db.prepare(query).all(...queryParams);
        return NextResponse.json(orders);
    } catch (error) {
        console.error("Erro ao buscar OS:", error);
        return NextResponse.json({ error: "Erro ao buscar ordens de serviço" }, { status: 500 });
    }
}

// POST - Criar nova OS
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { cliente_id, produto_equipamento, marca_equipamento, modelo_equipamento, numero_serie, tipo_equipamento, descricao_problema, forma_de_pagamento, tipo } = body;

        if (!cliente_id || !descricao_problema) {
            return NextResponse.json({ error: "Cliente e descrição do problema são obrigatórios" }, { status: 400 });
        }

        // Verificar se cliente existe
        const clientExists = db.prepare("SELECT id FROM clientes WHERE id = ?").get(cliente_id);
        if (!clientExists) {
            return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
        }

        const stmt = db.prepare(`
            INSERT INTO ordens_servico (cliente_id, produto_equipamento, marca_equipamento, modelo_equipamento, numero_serie, tipo_equipamento, descricao_problema, forma_de_pagamento, tipo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(cliente_id, produto_equipamento || null, marca_equipamento || null, modelo_equipamento || null, numero_serie || null, tipo_equipamento || null, descricao_problema, forma_de_pagamento || null, tipo || "Ordem de Serviço");

        return NextResponse.json({ id: result.lastInsertRowid, message: "OS criada com sucesso" }, { status: 201 });
    } catch (error) {
        console.error("Erro ao criar OS:", error);
        return NextResponse.json({ error: "Erro ao criar ordem de serviço" }, { status: 500 });
    }
}
