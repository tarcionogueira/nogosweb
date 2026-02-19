"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Plus, Search, MoreHorizontal, Eye, Pencil, Trash2, ClipboardList, Loader2, Filter } from "lucide-react";

interface ServiceOrder {
    id: number;
    cliente_id: number;
    nome_cliente: string;
    produto_equipamento: string | null;
    marca_equipamento: string | null;
    modelo_equipamento: string | null;
    descricao_problema: string;
    status: string;
    tipo: string;
    data_criacao: string;
}

export default function ServiceOrdersPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (statusFilter && statusFilter !== "all") params.set("status", statusFilter);
            const res = await fetch(`/api/ordens-servico?${params.toString()}`);
            const data = await res.json();
            setOrders(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleDelete = async (id: number) => {
        if (!confirm("Excluir esta OS?")) return;
        try {
            const res = await fetch(`/api/ordens-servico/${id}`, { method: "DELETE" });
            if (res.ok) fetchOrders();
            else alert("Erro ao excluir");
        } catch (e) {
            alert("Erro de conexão");
        }
    };

    const handleStatusChange = async (id: number, newStatus: string) => {
        try {
            await fetch(`/api/ordens-servico/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            fetchOrders();
        } catch (e) {
            alert("Erro ao atualizar status");
        }
    };

    const statusBadgeClass = (status: string) => {
        const map: Record<string, string> = {
            "Aberto": "bg-yellow-500/15 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/25",
            "Em Andamento": "bg-blue-500/15 text-blue-400 border-blue-500/30 hover:bg-blue-500/25",
            "Fechado": "bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500/25",
        };
        return map[status] || "bg-gray-500/15 text-gray-400 border-gray-500/30";
    };

    const formatDate = (d: string) => {
        if (!d) return "—";
        return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
    };

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Ordens de Serviço</h1>
                    <p className="text-sm text-gray-400 mt-1">{orders.length} ordem(ns) encontrada(s)</p>
                </div>
                <Link href="/dashboard/service-orders/create">
                    <Button className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] hover:from-[#0072ff] hover:to-[#00c6ff] text-white font-semibold shadow-[0_0_15px_rgba(0,198,255,0.3)]">
                        <Plus className="w-4 h-4 mr-2" />
                        Nova OS
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <Input
                        placeholder="Buscar por descrição, cliente ou equipamento..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-[#00c6ff]"
                    />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10 text-white">
                        <Filter className="w-4 h-4 mr-2 text-gray-500" />
                        <SelectValue placeholder="Filtrar status" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2332] border-white/10">
                        <SelectItem value="all" className="text-gray-300 focus:text-white focus:bg-white/10">Todos</SelectItem>
                        <SelectItem value="Aberto" className="text-yellow-400 focus:text-yellow-300 focus:bg-yellow-500/10">Aberto</SelectItem>
                        <SelectItem value="Em Andamento" className="text-blue-400 focus:text-blue-300 focus:bg-blue-500/10">Em Andamento</SelectItem>
                        <SelectItem value="Fechado" className="text-green-400 focus:text-green-300 focus:bg-green-500/10">Fechado</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Table */}
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden backdrop-blur-sm">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 animate-spin text-[#00c6ff]" />
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-12">
                        <ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500">Nenhuma ordem de serviço encontrada</p>
                        <Link href="/dashboard/service-orders/create" className="inline-block mt-3 text-sm text-[#00c6ff] hover:underline">
                            Criar primeira OS →
                        </Link>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="border-white/10 hover:bg-transparent">
                                <TableHead className="text-gray-400 w-16">#</TableHead>
                                <TableHead className="text-gray-400">Cliente</TableHead>
                                <TableHead className="text-gray-400 hidden md:table-cell">Equipamento</TableHead>
                                <TableHead className="text-gray-400 hidden lg:table-cell">Problema</TableHead>
                                <TableHead className="text-gray-400">Status</TableHead>
                                <TableHead className="text-gray-400">Tipo</TableHead>
                                <TableHead className="text-gray-400 hidden md:table-cell">Data</TableHead>
                                <TableHead className="text-gray-400 w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order) => (
                                <TableRow key={order.id} className="border-white/5 hover:bg-white/5 transition-colors">
                                    <TableCell className="text-[#00c6ff] font-mono font-bold">{order.id}</TableCell>
                                    <TableCell className="text-white font-medium">{order.nome_cliente || "—"}</TableCell>
                                    <TableCell className="text-gray-400 hidden md:table-cell">
                                        {order.produto_equipamento || "—"}
                                        {order.marca_equipamento && <span className="text-gray-600 ml-1">({order.marca_equipamento})</span>}
                                    </TableCell>
                                    <TableCell className="text-gray-400 hidden lg:table-cell max-w-xs truncate">{order.descricao_problema}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${statusBadgeClass(order.status)}`}>
                                                    {order.status}
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent className="bg-[#1a2332] border-white/10">
                                                <DropdownMenuItem onClick={() => handleStatusChange(order.id, "Aberto")} className="text-yellow-400 focus:text-yellow-300 focus:bg-yellow-500/10 cursor-pointer">Aberto</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleStatusChange(order.id, "Em Andamento")} className="text-blue-400 focus:text-blue-300 focus:bg-blue-500/10 cursor-pointer">Em Andamento</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleStatusChange(order.id, "Fechado")} className="text-green-400 focus:text-green-300 focus:bg-green-500/10 cursor-pointer">Fechado</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={order.tipo === "Chamado" ? "border-purple-500/50 text-purple-400 bg-purple-500/5" : "border-blue-500/50 text-blue-400 bg-blue-500/5"}>
                                            {order.tipo}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-gray-500 hidden md:table-cell">{formatDate(order.data_criacao)}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="text-gray-500 hover:text-white hover:bg-white/10">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="bg-[#1a2332] border-white/10">
                                                <DropdownMenuItem onClick={() => router.push(`/dashboard/service-orders/${order.id}`)} className="text-gray-300 focus:text-white focus:bg-white/10 cursor-pointer">
                                                    <Eye className="w-4 h-4 mr-2" /> Ver detalhes
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => router.push(`/dashboard/service-orders/${order.id}/edit`)} className="text-gray-300 focus:text-white focus:bg-white/10 cursor-pointer">
                                                    <Pencil className="w-4 h-4 mr-2" /> Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(order.id)} className="text-red-400 focus:text-red-300 focus:bg-red-500/10 cursor-pointer">
                                                    <Trash2 className="w-4 h-4 mr-2" /> Excluir
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>
        </div>
    );
}
