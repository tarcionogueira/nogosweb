"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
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
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Users, Loader2 } from "lucide-react";

interface Client {
    id: number;
    nome_cliente: string;
    cnpj_cliente: string | null;
    email_cliente: string | null;
    telefone_cliente: string | null;
    celular_cliente: string | null;
    endereco: string | null;
    numero: string | null;
    bairro: string | null;
    cidade: string | null;
    estado: string | null;
    cep: string | null;
}

const emptyClient = {
    nome_cliente: "", cnpj_cliente: "", email_cliente: "",
    telefone_cliente: "", celular_cliente: "",
    endereco: "", numero: "", bairro: "", cidade: "", estado: "", cep: "",
};

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Client | null>(null);
    const [form, setForm] = useState(emptyClient);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchClients = useCallback(async () => {
        try {
            const res = await fetch(`/api/clientes?search=${encodeURIComponent(search)}`);
            const data = await res.json();
            setClients(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        fetchClients();
    }, [fetchClients]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyClient);
        setError("");
        setDialogOpen(true);
    };

    const openEdit = (client: Client) => {
        setEditing(client);
        setForm({
            nome_cliente: client.nome_cliente,
            cnpj_cliente: client.cnpj_cliente || "",
            email_cliente: client.email_cliente || "",
            telefone_cliente: client.telefone_cliente || "",
            celular_cliente: client.celular_cliente || "",
            endereco: client.endereco || "",
            numero: client.numero || "",
            bairro: client.bairro || "",
            cidade: client.cidade || "",
            estado: client.estado || "",
            cep: client.cep || "",
        });
        setError("");
        setDialogOpen(true);
    };

    const handleSave = async () => {
        if (!form.nome_cliente.trim()) {
            setError("Nome é obrigatório");
            return;
        }
        setSaving(true);
        setError("");
        try {
            const url = editing ? `/api/clientes/${editing.id}` : "/api/clientes";
            const method = editing ? "PUT" : "POST";
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Erro ao salvar");
                return;
            }
            setDialogOpen(false);
            fetchClients();
        } catch (e) {
            setError("Erro de conexão");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Tem certeza que deseja excluir este cliente?")) return;
        try {
            const res = await fetch(`/api/clientes/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || "Erro ao excluir");
                return;
            }
            fetchClients();
        } catch (e) {
            alert("Erro de conexão");
        }
    };

    const updateForm = (field: string, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Clientes</h1>
                    <p className="text-sm text-gray-400 mt-1">{clients.length} cliente(s) cadastrado(s)</p>
                </div>
                <Button
                    onClick={openCreate}
                    className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] hover:from-[#0072ff] hover:to-[#00c6ff] text-white font-semibold shadow-[0_0_15px_rgba(0,198,255,0.3)]"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Cliente
                </Button>
            </div>

            {/* Search */}
            <div className="relative mb-6">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                <Input
                    placeholder="Buscar por nome, CNPJ ou email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-[#00c6ff]"
                />
            </div>

            {/* Table */}
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden backdrop-blur-sm">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 animate-spin text-[#00c6ff]" />
                    </div>
                ) : clients.length === 0 ? (
                    <div className="text-center py-12">
                        <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500">Nenhum cliente encontrado</p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="border-white/10 hover:bg-transparent">
                                <TableHead className="text-gray-400">Nome</TableHead>
                                <TableHead className="text-gray-400 hidden md:table-cell">CNPJ</TableHead>
                                <TableHead className="text-gray-400 hidden md:table-cell">Email</TableHead>
                                <TableHead className="text-gray-400 hidden lg:table-cell">Telefone</TableHead>
                                <TableHead className="text-gray-400 hidden lg:table-cell">Cidade</TableHead>
                                <TableHead className="text-gray-400 w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {clients.map((client) => (
                                <TableRow key={client.id} className="border-white/5 hover:bg-white/5 transition-colors">
                                    <TableCell className="text-white font-medium">{client.nome_cliente}</TableCell>
                                    <TableCell className="text-gray-400 hidden md:table-cell">{client.cnpj_cliente || "—"}</TableCell>
                                    <TableCell className="text-gray-400 hidden md:table-cell">{client.email_cliente || "—"}</TableCell>
                                    <TableCell className="text-gray-400 hidden lg:table-cell">{client.telefone_cliente || client.celular_cliente || "—"}</TableCell>
                                    <TableCell className="text-gray-400 hidden lg:table-cell">{client.cidade ? `${client.cidade}/${client.estado}` : "—"}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="text-gray-500 hover:text-white hover:bg-white/10">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="bg-[#1a2332] border-white/10">
                                                <DropdownMenuItem onClick={() => openEdit(client)} className="text-gray-300 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer">
                                                    <Pencil className="w-4 h-4 mr-2" /> Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(client.id)} className="text-red-400 hover:text-red-300 focus:text-red-300 focus:bg-red-500/10 cursor-pointer">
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

            {/* Dialog Criar/Editar */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="bg-[#141e30] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-[#00c6ff]">{editing ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
                        <DialogDescription className="text-gray-400">
                            {editing ? "Atualize os dados do cliente." : "Preencha os dados para cadastrar um novo cliente."}
                        </DialogDescription>
                    </DialogHeader>

                    {error && (
                        <div className="bg-red-500/15 border border-red-500/50 text-red-400 px-4 py-2 rounded text-sm">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <Label className="text-gray-300">Nome *</Label>
                            <Input value={form.nome_cliente} onChange={(e) => updateForm("nome_cliente", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">CNPJ</Label>
                            <Input value={form.cnpj_cliente} onChange={(e) => updateForm("cnpj_cliente", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Email</Label>
                            <Input value={form.email_cliente} onChange={(e) => updateForm("email_cliente", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Telefone</Label>
                            <Input value={form.telefone_cliente} onChange={(e) => updateForm("telefone_cliente", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Celular</Label>
                            <Input value={form.celular_cliente} onChange={(e) => updateForm("celular_cliente", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div className="md:col-span-2">
                            <Label className="text-gray-300">Endereço</Label>
                            <Input value={form.endereco} onChange={(e) => updateForm("endereco", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Número</Label>
                            <Input value={form.numero} onChange={(e) => updateForm("numero", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Bairro</Label>
                            <Input value={form.bairro} onChange={(e) => updateForm("bairro", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Cidade</Label>
                            <Input value={form.cidade} onChange={(e) => updateForm("cidade", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">Estado</Label>
                            <Input value={form.estado} onChange={(e) => updateForm("estado", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                        <div>
                            <Label className="text-gray-300">CEP</Label>
                            <Input value={form.cep} onChange={(e) => updateForm("cep", e.target.value)} className="bg-white/5 border-white/10 text-white mt-1" />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400 hover:text-white hover:bg-white/10">
                            Cancelar
                        </Button>
                        <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] text-white">
                            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Salvando...</> : editing ? "Atualizar" : "Cadastrar"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
