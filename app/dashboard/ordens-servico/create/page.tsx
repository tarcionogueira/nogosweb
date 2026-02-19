"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";

interface Client {
    id: number;
    nome_cliente: string;
}

export default function CreateServiceOrderPage() {
    const router = useRouter();
    const [clients, setClients] = useState<Client[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({
        cliente_id: "",
        produto_equipamento: "",
        marca_equipamento: "",
        modelo_equipamento: "",
        numero_serie: "",
        tipo_equipamento: "",
        descricao_problema: "",
        forma_de_pagamento: "",
        tipo: "Ordem de Serviço",
    });

    useEffect(() => {
        fetch("/api/clientes").then((r) => r.json()).then(setClients).catch(console.error);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.cliente_id || !form.descricao_problema.trim()) {
            setError("Cliente e descrição do problema são obrigatórios");
            return;
        }
        setSaving(true);
        setError("");
        try {
            const res = await fetch("/api/ordens-servico", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, cliente_id: Number(form.cliente_id) }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Erro ao criar OS");
                return;
            }
            router.push("/dashboard/ordens-servico");
        } catch (e) {
            setError("Erro de conexão");
        } finally {
            setSaving(false);
        }
    };

    const update = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

    return (
        <div className="max-w-3xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Link href="/dashboard/ordens-servico">
                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-white">Nova Ordem de Serviço</h1>
                    <p className="text-sm text-gray-400 mt-1">Preencha os dados para abrir uma nova OS</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-500/15 border border-red-500/50 text-red-400 px-4 py-2 rounded text-sm">{error}</div>
                )}

                {/* Cliente */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white">Cliente</h2>
                    <div>
                        <Label className="text-gray-300">Selecione o Cliente *</Label>
                        <Select value={form.cliente_id} onValueChange={(v) => update("cliente_id", v)}>
                            <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                <SelectValue placeholder="Escolha um cliente..." />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a2332] border-white/10">
                                {clients.map((c) => (
                                    <SelectItem key={c.id} value={String(c.id)} className="text-gray-300 focus:text-white focus:bg-white/10">
                                        {c.nome_cliente}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {clients.length === 0 && (
                            <p className="text-xs text-yellow-500 mt-1">
                                Nenhum cliente cadastrado. <Link href="/dashboard/clients" className="underline">Cadastre um primeiro</Link>.
                            </p>
                        )}
                    </div>
                </div>

                {/* Tipo de Atendimento */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white">Tipo de Atendimento</h2>
                    <div>
                        <Label className="text-gray-300">Escolha o tipo *</Label>
                        <Select value={form.tipo} onValueChange={(v) => update("tipo", v)}>
                            <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                <SelectValue placeholder="Selecione o tipo..." />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a2332] border-white/10">
                                <SelectItem value="Ordem de Serviço" className="text-gray-300 focus:text-white focus:bg-white/10">Ordem de Serviço (Clientes Avulsos)</SelectItem>
                                <SelectItem value="Chamado" className="text-gray-300 focus:text-white focus:bg-white/10">Chamado (Contratos)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Equipamento */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white">Equipamento</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label className="text-gray-300">Produto/Equipamento</Label>
                            <Input value={form.produto_equipamento} onChange={(e) => update("produto_equipamento", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" placeholder="Ex: Notebook, Impressora..." />
                        </div>
                        <div>
                            <Label className="text-gray-300">Marca</Label>
                            <Input value={form.marca_equipamento} onChange={(e) => update("marca_equipamento", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" placeholder="Ex: Dell, HP, Samsung..." />
                        </div>
                        <div>
                            <Label className="text-gray-300">Modelo</Label>
                            <Input value={form.modelo_equipamento} onChange={(e) => update("modelo_equipamento", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Nº de Série</Label>
                            <Input value={form.numero_serie} onChange={(e) => update("numero_serie", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Tipo</Label>
                            <Select value={form.tipo_equipamento} onValueChange={(v) => update("tipo_equipamento", v)}>
                                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent className="bg-[#1a2332] border-white/10">
                                    <SelectItem value="Computador" className="text-gray-300 focus:text-white focus:bg-white/10">Computador</SelectItem>
                                    <SelectItem value="Notebook" className="text-gray-300 focus:text-white focus:bg-white/10">Notebook</SelectItem>
                                    <SelectItem value="Impressora" className="text-gray-300 focus:text-white focus:bg-white/10">Impressora</SelectItem>
                                    <SelectItem value="Monitor" className="text-gray-300 focus:text-white focus:bg-white/10">Monitor</SelectItem>
                                    <SelectItem value="Celular" className="text-gray-300 focus:text-white focus:bg-white/10">Celular</SelectItem>
                                    <SelectItem value="Outro" className="text-gray-300 focus:text-white focus:bg-white/10">Outro</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Problema e Pagamento */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold text-white">Detalhes</h2>
                    <div>
                        <Label className="text-gray-300">Descrição do Problema *</Label>
                        <Textarea
                            value={form.descricao_problema}
                            onChange={(e) => update("descricao_problema", e.target.value)}
                            rows={4}
                            className="bg-white/5 border-white/10 text-white mt-1 resize-none"
                            placeholder="Descreva o problema relatado pelo cliente..."
                        />
                    </div>
                    <div>
                        <Label className="text-gray-300">Forma de Pagamento</Label>
                        <Select value={form.forma_de_pagamento} onValueChange={(v) => update("forma_de_pagamento", v)}>
                            <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a2332] border-white/10">
                                <SelectItem value="Dinheiro" className="text-gray-300 focus:text-white focus:bg-white/10">Dinheiro</SelectItem>
                                <SelectItem value="Pix" className="text-gray-300 focus:text-white focus:bg-white/10">Pix</SelectItem>
                                <SelectItem value="Cartão de Crédito" className="text-gray-300 focus:text-white focus:bg-white/10">Cartão de Crédito</SelectItem>
                                <SelectItem value="Cartão de Débito" className="text-gray-300 focus:text-white focus:bg-white/10">Cartão de Débito</SelectItem>
                                <SelectItem value="Boleto" className="text-gray-300 focus:text-white focus:bg-white/10">Boleto</SelectItem>
                                <SelectItem value="A combinar" className="text-gray-300 focus:text-white focus:bg-white/10">A combinar</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 justify-end">
                    <Link href="/dashboard/service-orders">
                        <Button variant="ghost" type="button" className="text-gray-400 hover:text-white hover:bg-white/10">
                            Cancelar
                        </Button>
                    </Link>
                    <Button type="submit" disabled={saving} className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] text-white font-semibold shadow-[0_0_15px_rgba(0,198,255,0.3)]">
                        {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Salvando...</> : <><Save className="w-4 h-4 mr-2" />Criar OS</>}
                    </Button>
                </div>
            </form>
        </div>
    );
}
