import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET - Buscar cliente por ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const client = db.prepare("SELECT * FROM clientes WHERE id = ?").get(Number(id));
        if (!client) {
            return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
        }
        return NextResponse.json(client);
    } catch (error) {
        return NextResponse.json({ error: "Erro ao buscar cliente" }, { status: 500 });
    }
}

// PUT - Atualizar cliente
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { nome_cliente, cnpj_cliente, email_cliente, telefone_cliente, celular_cliente, endereco, numero, bairro, cidade, estado, cep } = body;

        if (!nome_cliente) {
            return NextResponse.json({ error: "Nome do cliente é obrigatório" }, { status: 400 });
        }

        const stmt = db.prepare(`
            UPDATE clientes SET 
                nome_cliente = ?, cnpj_cliente = ?, email_cliente = ?, telefone_cliente = ?,
                celular_cliente = ?, endereco = ?, numero = ?, bairro = ?, cidade = ?, estado = ?, cep = ?
            WHERE id = ?
        `);

        const result = stmt.run(nome_cliente, cnpj_cliente || null, email_cliente || null, telefone_cliente || null, celular_cliente || null, endereco || null, numero || null, bairro || null, cidade || null, estado || null, cep || null, Number(id));

        if (result.changes === 0) {
            return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
        }

        return NextResponse.json({ message: "Cliente atualizado com sucesso" });
    } catch (error: any) {
        if (error?.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return NextResponse.json({ error: "CNPJ já cadastrado em outro cliente" }, { status: 409 });
        }
        return NextResponse.json({ error: "Erro ao atualizar cliente" }, { status: 500 });
    }
}

// DELETE - Excluir cliente
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const result = db.prepare("DELETE FROM clientes WHERE id = ?").run(Number(id));
        if (result.changes === 0) {
            return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
        }
        return NextResponse.json({ message: "Cliente excluído com sucesso" });
    } catch (error: any) {
        if (error?.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return NextResponse.json({ error: "Não é possível excluir: cliente possui ordens de serviço vinculadas" }, { status: 409 });
        }
        return NextResponse.json({ error: "Erro ao excluir cliente" }, { status: 500 });
    }
}
