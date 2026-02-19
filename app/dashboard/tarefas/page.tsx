"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, CheckSquare, Loader2, Filter, AlertTriangle, Clock, ArrowUp } from "lucide-react";

interface Task {
    id: number;
    cliente_id: number;
    nome_cliente: string;
    descricao: string;
    setor: string | null;
    prioridade: string | null;
    responsavel_nome: string;
    criador_nome: string;
    status: string;
    data_criacao: string;
}

interface Client {
    id: number;
    nome_cliente: string;
}

interface User {
    id: number;
    name: string;
}

export default function TasksPage() {
    const { data: session } = useSession();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [statusFilter, setStatusFilter] = useState("all");
    const [prioridadeFilter, setPrioridadeFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({
        cliente_id: "",
        descricao: "",
        setor: "",
        prioridade: "Média",
        atribuido_a: "",
    });

    const fetchTasks = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (statusFilter && statusFilter !== "all") params.set("status", statusFilter);
            if (prioridadeFilter && prioridadeFilter !== "all") params.set("prioridade", prioridadeFilter);
            const res = await fetch(`/api/tarefas?${params.toString()}`);
            const data = await res.json();
            setTasks(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, prioridadeFilter]);

    useEffect(() => {
        fetchTasks();
        fetch("/api/clientes").then(r => r.json()).then(setClients).catch(console.error);
    }, [fetchTasks]);

    const handleSave = async () => {
        if (!form.cliente_id || !form.descricao.trim() || !form.atribuido_a) {
            setError("Cliente, descrição e responsável são obrigatórios");
            return;
        }
        setSaving(true);
        setError("");
        try {
            const res = await fetch("/api/tarefas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    cliente_id: Number(form.cliente_id),
                    atribuido_a: Number(form.atribuido_a),
                    usuario_criador: session?.user?.id || 1,
                }),
            });
            if (!res.ok) {
                const data = await res.json();
                setError(data.error || "Erro ao criar tarefa");
                return;
            }
            setDialogOpen(false);
            setForm({ cliente_id: "", descricao: "", setor: "", prioridade: "Média", atribuido_a: "" });
            fetchTasks();
        } catch (e) {
            setError("Erro de conexão");
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (id: number, newStatus: string) => {
        try {
            await fetch(`/api/tarefas/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            fetchTasks();
        } catch (e) {
            alert("Erro ao atualizar");
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Excluir esta tarefa?")) return;
        try {
            const res = await fetch(`/api/tarefas/${id}`, { method: "DELETE" });
            if (res.ok) fetchTasks();
        } catch (e) {
            alert("Erro");
        }
    };

    const prioridadeBadge = (p: string | null) => {
        const map: Record<string, string> = {
            "Alta": "bg-red-500/15 text-red-400 border-red-500/30",
            "Média": "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
            "Baixa": "bg-green-500/15 text-green-400 border-green-500/30",
        };
        return map[p || ""] || "bg-gray-500/15 text-gray-400 border-gray-500/30";
    };

    const statusBadge = (s: string) => {
        const map: Record<string, string> = {
            "Aberta": "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
            "Em Andamento": "bg-blue-500/15 text-blue-400 border-blue-500/30",
            "Concluída": "bg-green-500/15 text-green-400 border-green-500/30",
        };
        return map[s] || "bg-gray-500/15 text-gray-400 border-gray-500/30";
    };

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Tarefas</h1>
                    <p className="text-sm text-gray-400 mt-1">{tasks.length} tarefa(s)</p>
                </div>
                <Button
                    onClick={() => { setError(""); setDialogOpen(true); }}
                    className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] hover:from-[#0072ff] hover:to-[#00c6ff] text-white font-semibold shadow-[0_0_15px_rgba(0,198,255,0.3)]"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Tarefa
                </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10 text-white">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2332] border-white/10">
                        <SelectItem value="all" className="text-gray-300 focus:text-white focus:bg-white/10">Todos</SelectItem>
                        <SelectItem value="Aberta" className="text-yellow-400 focus:text-yellow-300 focus:bg-yellow-500/10">Aberta</SelectItem>
                        <SelectItem value="Em Andamento" className="text-blue-400 focus:text-blue-300 focus:bg-blue-500/10">Em Andamento</SelectItem>
                        <SelectItem value="Concluída" className="text-green-400 focus:text-green-300 focus:bg-green-500/10">Concluída</SelectItem>
                    </SelectContent>
                </Select>
                <Select value={prioridadeFilter} onValueChange={setPrioridadeFilter}>
                    <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10 text-white">
                        <SelectValue placeholder="Prioridade" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2332] border-white/10">
                        <SelectItem value="all" className="text-gray-300 focus:text-white focus:bg-white/10">Todas</SelectItem>
                        <SelectItem value="Alta" className="text-red-400 focus:text-red-300 focus:bg-red-500/10">Alta</SelectItem>
                        <SelectItem value="Média" className="text-yellow-400 focus:text-yellow-300 focus:bg-yellow-500/10">Média</SelectItem>
                        <SelectItem value="Baixa" className="text-green-400 focus:text-green-300 focus:bg-green-500/10">Baixa</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Tasks List */}
            <div className="space-y-3">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 animate-spin text-[#00c6ff]" />
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="text-center py-12 bg-white/5 border border-white/10 rounded-xl">
                        <CheckSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500">Nenhuma tarefa encontrada</p>
                    </div>
                ) : (
                    tasks.map((task) => (
                        <div key={task.id} className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/[0.07] transition-colors group">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${prioridadeBadge(task.prioridade)}`}>
                                            {task.prioridade || "—"}
                                        </span>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button className={`text-xs px-2 py-0.5 rounded-full border cursor-pointer transition-colors ${statusBadge(task.status)}`}>
                                                    {task.status}
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent className="bg-[#1a2332] border-white/10">
                                                <DropdownMenuItem onClick={() => handleStatusChange(task.id, "Aberta")} className="text-yellow-400 focus:bg-yellow-500/10 cursor-pointer">Aberta</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleStatusChange(task.id, "Em Andamento")} className="text-blue-400 focus:bg-blue-500/10 cursor-pointer">Em Andamento</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleStatusChange(task.id, "Concluída")} className="text-green-400 focus:bg-green-500/10 cursor-pointer">Concluída</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        {task.setor && <span className="text-xs text-gray-600">• {task.setor}</span>}
                                    </div>
                                    <p className="text-white text-sm font-medium">{task.descricao}</p>
                                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                                        <span>Cliente: {task.nome_cliente}</span>
                                        <span>•</span>
                                        <span>Resp: {task.responsavel_nome}</span>
                                        <span>•</span>
                                        <span>{new Date(task.data_criacao).toLocaleDateString("pt-BR")}</span>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(task.id)}
                                    className="text-gray-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Dialog Nova Tarefa */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="bg-[#141e30] border-white/10 text-white max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-[#00c6ff]">Nova Tarefa</DialogTitle>
                        <DialogDescription className="text-gray-400">Crie uma nova tarefa</DialogDescription>
                    </DialogHeader>

                    {error && (
                        <div className="bg-red-500/15 border border-red-500/50 text-red-400 px-4 py-2 rounded text-sm">{error}</div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <Label className="text-gray-300">Cliente *</Label>
                            <Select value={form.cliente_id} onValueChange={(v) => setForm(p => ({ ...p, cliente_id: v }))}>
                                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent className="bg-[#1a2332] border-white/10">
                                    {clients.map((c) => (
                                        <SelectItem key={c.id} value={String(c.id)} className="text-gray-300 focus:text-white focus:bg-white/10">{c.nome_cliente}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label className="text-gray-300">Descrição *</Label>
                            <Textarea
                                value={form.descricao}
                                onChange={(e) => setForm(p => ({ ...p, descricao: e.target.value }))}
                                rows={3}
                                className="bg-white/5 border-white/10 text-white mt-1 resize-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-300">Setor</Label>
                                <Input
                                    value={form.setor}
                                    onChange={(e) => setForm(p => ({ ...p, setor: e.target.value }))}
                                    className="bg-white/5 border-white/10 text-white mt-1"
                                    placeholder="Ex: TI, Vendas..."
                                />
                            </div>
                            <div>
                                <Label className="text-gray-300">Prioridade</Label>
                                <Select value={form.prioridade} onValueChange={(v) => setForm(p => ({ ...p, prioridade: v }))}>
                                    <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-[#1a2332] border-white/10">
                                        <SelectItem value="Alta" className="text-red-400">Alta</SelectItem>
                                        <SelectItem value="Média" className="text-yellow-400">Média</SelectItem>
                                        <SelectItem value="Baixa" className="text-green-400">Baixa</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div>
                            <Label className="text-gray-300">Responsável *</Label>
                            <Select value={form.atribuido_a} onValueChange={(v) => setForm(p => ({ ...p, atribuido_a: v }))}>
                                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent className="bg-[#1a2332] border-white/10">
                                    {session?.user?.id && (
                                        <SelectItem value={String(session.user.id)} className="text-gray-300 focus:text-white focus:bg-white/10">
                                            {session.user.name} (eu)
                                        </SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400 hover:text-white hover:bg-white/10">Cancelar</Button>
                        <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] text-white">
                            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Criando...</> : "Criar Tarefa"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
