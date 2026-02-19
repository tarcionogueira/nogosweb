import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import db from "@/lib/db";
import Link from "next/link";
import {
    ClipboardList,
    Users,
    CheckSquare,
    AlertCircle,
    Clock,
    CheckCircle2,
    ArrowRight,
} from "lucide-react";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Buscar contadores reais do banco
    const totalOS = (db.prepare("SELECT COUNT(*) as count FROM ordens_servico").get() as any)?.count || 0;
    const osAbertas = (db.prepare("SELECT COUNT(*) as count FROM ordens_servico WHERE status = 'Aberto'").get() as any)?.count || 0;
    const osAndamento = (db.prepare("SELECT COUNT(*) as count FROM ordens_servico WHERE status = 'Em Andamento'").get() as any)?.count || 0;
    const totalClientes = (db.prepare("SELECT COUNT(*) as count FROM clientes").get() as any)?.count || 0;
    const totalTarefas = (db.prepare("SELECT COUNT(*) as count FROM tarefas WHERE status != 'Concluída'").get() as any)?.count || 0;
    const tarefasUrgentes = (db.prepare("SELECT COUNT(*) as count FROM tarefas WHERE prioridade = 'Alta' AND status != 'Concluída'").get() as any)?.count || 0;

    // Últimas OS
    const ultimasOS = db.prepare(`
        SELECT os.id, os.descricao_problema, os.status, os.data_criacao, c.nome_cliente
        FROM ordens_servico os
        LEFT JOIN clientes c ON os.cliente_id = c.id
        ORDER BY os.data_criacao DESC
        LIMIT 5
    `).all() as any[];

    const cards = [
        {
            title: "Ordens de Serviço",
            value: totalOS,
            subtitle: `${osAbertas} abertas · ${osAndamento} em andamento`,
            icon: ClipboardList,
            color: "from-cyan-500/20 to-blue-500/20",
            borderColor: "border-cyan-500/30",
            iconColor: "text-cyan-400",
            href: "/dashboard/ordens-servico",
        },
        {
            title: "Clientes",
            value: totalClientes,
            subtitle: "cadastrados",
            icon: Users,
            color: "from-emerald-500/20 to-green-500/20",
            borderColor: "border-emerald-500/30",
            iconColor: "text-emerald-400",
            href: "/dashboard/clientes",
        },
        {
            title: "Tarefas Pendentes",
            value: totalTarefas,
            subtitle: tarefasUrgentes > 0 ? `${tarefasUrgentes} urgentes` : "nenhuma urgente",
            icon: CheckSquare,
            color: "from-violet-500/20 to-purple-500/20",
            borderColor: "border-violet-500/30",
            iconColor: "text-violet-400",
            href: "/dashboard/tarefas",
        },
    ];

    const statusBadge = (status: string) => {
        const map: Record<string, string> = {
            "Aberto": "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
            "Em Andamento": "bg-blue-500/15 text-blue-400 border-blue-500/30",
            "Fechado": "bg-green-500/15 text-green-400 border-green-500/30",
        };
        return map[status] || "bg-gray-500/15 text-gray-400 border-gray-500/30";
    };

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">
                    Bem-vindo, <span className="text-[#00c6ff]">{session.user?.name}</span>
                </h1>
                <p className="text-gray-400 mt-1">Aqui está um resumo do seu sistema.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {cards.map((card) => (
                    <Link key={card.title} href={card.href}>
                        <div className={`
                            bg-gradient-to-br ${card.color} 
                            border ${card.borderColor}
                            rounded-xl p-6 backdrop-blur-sm
                            hover:scale-[1.02] transition-all duration-300
                            cursor-pointer group
                            shadow-lg hover:shadow-xl
                        `}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-400">{card.title}</p>
                                    <p className="text-4xl font-bold text-white mt-2">{card.value}</p>
                                    <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
                                </div>
                                <div className={`p-3 rounded-lg bg-white/5 ${card.iconColor} group-hover:scale-110 transition-transform`}>
                                    <card.icon className="w-6 h-6" />
                                </div>
                            </div>
                            <div className="flex items-center gap-1 mt-4 text-xs text-gray-500 group-hover:text-gray-300 transition-colors">
                                <span>Ver detalhes</span>
                                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Recent Service Orders */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white">Últimas Ordens de Serviço</h2>
                    <Link
                        href="/dashboard/ordens-servico"
                        className="text-sm text-[#00c6ff] hover:underline flex items-center gap-1"
                    >
                        Ver todas <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>

                {ultimasOS.length === 0 ? (
                    <div className="text-center py-8">
                        <ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500">Nenhuma ordem de serviço cadastrada ainda.</p>
                        <Link
                            href="/dashboard/ordens-servico/create"
                            className="inline-block mt-3 text-sm text-[#00c6ff] hover:underline"
                        >
                            Criar primeira OS →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {ultimasOS.map((os) => (
                            <div key={os.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#00c6ff]/10 flex items-center justify-center">
                                        <span className="text-xs font-bold text-[#00c6ff]">#{os.id}</span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm text-white truncate">{os.descricao_problema}</p>
                                        <p className="text-xs text-gray-500">{os.nome_cliente || "Cliente removido"}</p>
                                    </div>
                                </div>
                                <span className={`text-xs px-2 py-1 rounded-full border flex-shrink-0 ${statusBadge(os.status)}`}>
                                    {os.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
