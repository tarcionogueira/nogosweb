import db from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import {
    ClipboardList,
    Users,
    CheckSquare,
    TrendingUp,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Calendar,
} from "lucide-react";

export default async function ReportsPage() {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/login");

    // Estatísticas gerais
    const totalOS = (db.prepare("SELECT COUNT(*) as c FROM ordens_servico").get() as any)?.c || 0;
    const osAbertas = (db.prepare("SELECT COUNT(*) as c FROM ordens_servico WHERE status = 'Aberto'").get() as any)?.c || 0;
    const osAndamento = (db.prepare("SELECT COUNT(*) as c FROM ordens_servico WHERE status = 'Em Andamento'").get() as any)?.c || 0;
    const osFechadas = (db.prepare("SELECT COUNT(*) as c FROM ordens_servico WHERE status = 'Fechado'").get() as any)?.c || 0;

    const totalClientes = (db.prepare("SELECT COUNT(*) as c FROM clientes").get() as any)?.c || 0;

    const totalTarefas = (db.prepare("SELECT COUNT(*) as c FROM tarefas").get() as any)?.c || 0;
    const tarefasConcluidas = (db.prepare("SELECT COUNT(*) as c FROM tarefas WHERE status = 'Concluída'").get() as any)?.c || 0;
    const tarefasPendentes = totalTarefas - tarefasConcluidas;

    // OS por mês (últimos 6 meses)
    const osPorMes = db.prepare(`
        SELECT strftime('%Y-%m', data_criacao) as mes, COUNT(*) as total
        FROM ordens_servico
        WHERE data_criacao >= datetime('now', '-6 months')
        GROUP BY mes
        ORDER BY mes ASC
    `).all() as any[];

    // Top clientes por quantidade de OS
    const topClientes = db.prepare(`
        SELECT c.nome_cliente, COUNT(os.id) as total_os
        FROM clientes c
        LEFT JOIN ordens_servico os ON os.cliente_id = c.id
        GROUP BY c.id
        HAVING total_os > 0
        ORDER BY total_os DESC
        LIMIT 5
    `).all() as any[];

    // Equipamentos mais comuns
    const topEquipamentos = db.prepare(`
        SELECT tipo_equipamento, COUNT(*) as total
        FROM ordens_servico
        WHERE tipo_equipamento IS NOT NULL AND tipo_equipamento != ''
        GROUP BY tipo_equipamento
        ORDER BY total DESC
        LIMIT 5
    `).all() as any[];

    // Formas de pagamento
    const pagamentos = db.prepare(`
        SELECT forma_de_pagamento, COUNT(*) as total
        FROM ordens_servico
        WHERE forma_de_pagamento IS NOT NULL AND forma_de_pagamento != ''
        GROUP BY forma_de_pagamento
        ORDER BY total DESC
    `).all() as any[];

    const formatMonth = (m: string) => {
        const [year, month] = m.split("-");
        const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
        return `${months[parseInt(month) - 1]}/${year.slice(2)}`;
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Relatórios</h1>
                <p className="text-sm text-gray-400 mt-1">Visão geral do desempenho do sistema</p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                    { label: "Total OS", value: totalOS, icon: ClipboardList, color: "text-cyan-400" },
                    { label: "Clientes", value: totalClientes, icon: Users, color: "text-emerald-400" },
                    { label: "Tarefas Pendentes", value: tarefasPendentes, icon: AlertTriangle, color: "text-yellow-400" },
                    { label: "Tarefas Concluídas", value: tarefasConcluidas, icon: CheckCircle2, color: "text-green-400" },
                ].map((stat) => (
                    <div key={stat.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                        <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                        <p className="text-xs text-gray-500">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status das OS */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Status das Ordens de Serviço</h2>
                    <div className="space-y-3">
                        {[
                            { label: "Abertas", value: osAbertas, color: "bg-yellow-500", pct: totalOS ? Math.round((osAbertas / totalOS) * 100) : 0 },
                            { label: "Em Andamento", value: osAndamento, color: "bg-blue-500", pct: totalOS ? Math.round((osAndamento / totalOS) * 100) : 0 },
                            { label: "Fechadas", value: osFechadas, color: "bg-green-500", pct: totalOS ? Math.round((osFechadas / totalOS) * 100) : 0 },
                        ].map((item) => (
                            <div key={item.label}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-400">{item.label}</span>
                                    <span className="text-white font-medium">{item.value} ({item.pct}%)</span>
                                </div>
                                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${item.pct}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* OS por mês */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">OS por Mês</h2>
                    {osPorMes.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Sem dados suficientes</p>
                    ) : (
                        <div className="flex items-end gap-2 h-40">
                            {osPorMes.map((item) => {
                                const maxVal = Math.max(...osPorMes.map((i: any) => i.total));
                                const height = maxVal ? (item.total / maxVal) * 100 : 0;
                                return (
                                    <div key={item.mes} className="flex-1 flex flex-col items-center gap-1">
                                        <span className="text-xs text-white font-bold">{item.total}</span>
                                        <div className="w-full bg-gradient-to-t from-[#00c6ff] to-[#0072ff] rounded-t transition-all duration-500" style={{ height: `${height}%`, minHeight: 4 }} />
                                        <span className="text-[10px] text-gray-500">{formatMonth(item.mes)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Top clientes */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Top Clientes (por OS)</h2>
                    {topClientes.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Sem dados</p>
                    ) : (
                        <div className="space-y-3">
                            {topClientes.map((c: any, i: number) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 rounded-full bg-[#00c6ff]/10 text-[#00c6ff] text-xs font-bold flex items-center justify-center">{i + 1}</span>
                                        <span className="text-gray-300 text-sm">{c.nome_cliente}</span>
                                    </div>
                                    <span className="text-white font-bold">{c.total_os}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Formas de pagamento */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Formas de Pagamento</h2>
                    {pagamentos.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Sem dados</p>
                    ) : (
                        <div className="space-y-3">
                            {pagamentos.map((p: any, i: number) => {
                                const total = pagamentos.reduce((sum: number, x: any) => sum + x.total, 0);
                                const pct = total ? Math.round((p.total / total) * 100) : 0;
                                const colors = ["bg-cyan-500", "bg-emerald-500", "bg-violet-500", "bg-amber-500", "bg-pink-500"];
                                return (
                                    <div key={i}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-400">{p.forma_de_pagamento}</span>
                                            <span className="text-white font-medium">{p.total} ({pct}%)</span>
                                        </div>
                                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                            <div className={`h-full ${colors[i % colors.length]} rounded-full`} style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
