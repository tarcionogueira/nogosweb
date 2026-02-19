import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// PUT - Atualizar tarefa
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { descricao, setor, prioridade, status, atribuido_a } = body;

        const updates: string[] = [];
        const values: any[] = [];

        if (descricao !== undefined) { updates.push("descricao = ?"); values.push(descricao); }
        if (setor !== undefined) { updates.push("setor = ?"); values.push(setor); }
        if (prioridade !== undefined) { updates.push("prioridade = ?"); values.push(prioridade); }
        if (atribuido_a !== undefined) { updates.push("atribuido_a = ?"); values.push(atribuido_a); }
        if (status !== undefined) {
            updates.push("status = ?");
            values.push(status);
            if (status === "Concluída") {
                updates.push("data_conclusao = CURRENT_TIMESTAMP");
            }
        }

        if (updates.length === 0) {
            return NextResponse.json({ error: "Nenhum campo para atualizar" }, { status: 400 });
        }

        const query = `UPDATE tarefas SET ${updates.join(", ")} WHERE id = ?`;
        values.push(Number(id));

        const result = db.prepare(query).run(...values);
        if (result.changes === 0) {
            return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
        }

        return NextResponse.json({ message: "Tarefa atualizada" });
    } catch (error) {
        return NextResponse.json({ error: "Erro ao atualizar tarefa" }, { status: 500 });
    }
}

// DELETE - Excluir tarefa
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const result = db.prepare("DELETE FROM tarefas WHERE id = ?").run(Number(id));
        if (result.changes === 0) {
            return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
        }
        return NextResponse.json({ message: "Tarefa excluída" });
    } catch (error) {
        return NextResponse.json({ error: "Erro ao excluir tarefa" }, { status: 500 });
    }
}
