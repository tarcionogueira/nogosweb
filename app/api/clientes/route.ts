import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET - Listar todos os clientes
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";

        let clients;
        if (search) {
            clients = db.prepare(`
                SELECT * FROM clientes 
                WHERE nome_cliente LIKE ? OR cnpj_cliente LIKE ? OR email_cliente LIKE ?
                ORDER BY nome_cliente ASC
            `).all(`%${search}%`, `%${search}%`, `%${search}%`);
        } else {
            clients = db.prepare("SELECT * FROM clientes ORDER BY nome_cliente ASC").all();
        }

        return NextResponse.json(clients);
    } catch (error) {
        console.error("Erro ao buscar clientes:", error);
        return NextResponse.json({ error: "Erro ao buscar clientes" }, { status: 500 });
    }
}

// POST - Criar novo cliente
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nome_cliente, cnpj_cliente, email_cliente, telefone_cliente, celular_cliente, endereco, numero, bairro, cidade, estado, cep } = body;

        if (!nome_cliente) {
            return NextResponse.json({ error: "Nome do cliente é obrigatório" }, { status: 400 });
        }

        const stmt = db.prepare(`
            INSERT INTO clientes (nome_cliente, cnpj_cliente, email_cliente, telefone_cliente, celular_cliente, endereco, numero, bairro, cidade, estado, cep)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(nome_cliente, cnpj_cliente || null, email_cliente || null, telefone_cliente || null, celular_cliente || null, endereco || null, numero || null, bairro || null, cidade || null, estado || null, cep || null);

        return NextResponse.json({ id: result.lastInsertRowid, message: "Cliente criado com sucesso" }, { status: 201 });
    } catch (error: any) {
        if (error?.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return NextResponse.json({ error: "CNPJ já cadastrado" }, { status: 409 });
        }
        console.error("Erro ao criar cliente:", error);
        return NextResponse.json({ error: "Erro ao criar cliente" }, { status: 500 });
    }
}
