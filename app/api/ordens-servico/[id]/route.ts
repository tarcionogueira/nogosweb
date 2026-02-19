import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET - Buscar OS por ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const order = db.prepare(`
            SELECT os.*, c.nome_cliente, c.telefone_cliente, c.celular_cliente, c.email_cliente
            FROM ordens_servico os 
            LEFT JOIN clientes c ON os.cliente_id = c.id
            WHERE os.id = ?
        `).get(Number(id));

        if (!order) {
            return NextResponse.json({ error: "OS não encontrada" }, { status: 404 });
        }
        return NextResponse.json(order);
    } catch (error) {
        return NextResponse.json({ error: "Erro ao buscar OS" }, { status: 500 });
    }
}

// PUT - Atualizar OS
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { cliente_id, produto_equipamento, marca_equipamento, modelo_equipamento, numero_serie, tipo_equipamento, descricao_problema, status, forma_de_pagamento, tipo } = body;

        let query = `UPDATE ordens_servico SET `;
        const updates: string[] = [];
        const values: any[] = [];

        if (cliente_id !== undefined) { updates.push("cliente_id = ?"); values.push(cliente_id); }
        if (produto_equipamento !== undefined) { updates.push("produto_equipamento = ?"); values.push(produto_equipamento); }
        if (marca_equipamento !== undefined) { updates.push("marca_equipamento = ?"); values.push(marca_equipamento); }
        if (modelo_equipamento !== undefined) { updates.push("modelo_equipamento = ?"); values.push(modelo_equipamento); }
        if (numero_serie !== undefined) { updates.push("numero_serie = ?"); values.push(numero_serie); }
        if (tipo_equipamento !== undefined) { updates.push("tipo_equipamento = ?"); values.push(tipo_equipamento); }
        if (descricao_problema !== undefined) { updates.push("descricao_problema = ?"); values.push(descricao_problema); }
        if (forma_de_pagamento !== undefined) { updates.push("forma_de_pagamento = ?"); values.push(forma_de_pagamento); }
        if (tipo !== undefined) { updates.push("tipo = ?"); values.push(tipo); }
        if (status !== undefined) {
            updates.push("status = ?");
            values.push(status);
            if (status === "Fechado") {
                updates.push("data_fechamento = CURRENT_TIMESTAMP");
            }
        }

        if (updates.length === 0) {
            return NextResponse.json({ error: "Nenhum campo para atualizar" }, { status: 400 });
        }

        query += updates.join(", ") + " WHERE id = ?";
        values.push(Number(id));

        const result = db.prepare(query).run(...values);
        if (result.changes === 0) {
            return NextResponse.json({ error: "OS não encontrada" }, { status: 404 });
        }

        return NextResponse.json({ message: "OS atualizada com sucesso" });
    } catch (error) {
        console.error("Erro ao atualizar OS:", error);
        return NextResponse.json({ error: "Erro ao atualizar OS" }, { status: 500 });
    }
}

// DELETE - Excluir OS
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const result = db.prepare("DELETE FROM ordens_servico WHERE id = ?").run(Number(id));
        if (result.changes === 0) {
            return NextResponse.json({ error: "OS não encontrada" }, { status: 404 });
        }
        return NextResponse.json({ message: "OS excluída com sucesso" });
    } catch (error) {
        return NextResponse.json({ error: "Erro ao excluir OS" }, { status: 500 });
    }
}
