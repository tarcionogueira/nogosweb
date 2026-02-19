"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
    LayoutDashboard,
    ClipboardList,
    Users,
    CheckSquare,
    BarChart3,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    ChevronDown,
    Box,
    Printer,
    CalendarRange,
    Settings,
    ExternalLink
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

interface NavSubItem {
    href: string;
    label: string;
}

interface NavItem {
    label: string;
    icon: any;
    href?: string;
    subItems?: NavSubItem[];
}

const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
        label: "Atendimento",
        icon: ClipboardList,
        subItems: [
            { href: "/dashboard/service-orders", label: "Ordens de Serviço" },
            { href: "/dashboard/tasks", label: "Tarefas" },
        ]
    },
    { href: "/dashboard/clients", label: "Clientes", icon: Users },
    {
        label: "Estoque",
        icon: Box,
        subItems: [
            { href: "/dashboard/inventory", label: "Consultar Estoque" },
        ]
    },
    { href: "/dashboard/print", label: "NOGOS PRINT", icon: Printer },
    { href: "/dashboard/schedule", label: "Cronograma mensal", icon: CalendarRange },
    {
        label: "Relatórios",
        icon: BarChart3,
        subItems: [
            { href: "/dashboard/reports", label: "Relatórios de OS" },
        ]
    },
    {
        label: "Configurações",
        icon: Settings,
        subItems: [
            { href: "/dashboard/settings", label: "Perfil" },
        ]
    },
    {
        label: "Links Úteis",
        icon: ExternalLink,
        subItems: [
            { href: "/dashboard/links", label: "Contatos" },
        ]
    },
];

function NavItemComponent({
    item,
    collapsed,
    pathname,
    onMobileClose
}: {
    item: NavItem;
    collapsed: boolean;
    pathname: string;
    onMobileClose: () => void;
}) {
    const isActive = (href: string) => {
        if (href === "/dashboard") return pathname === "/dashboard";
        return pathname.startsWith(href);
    };

    const hasSubItems = !!item.subItems && item.subItems.length > 0;
    const isAnySubActive = hasSubItems && item.subItems!.some(sub => isActive(sub.href));
    const [isOpen, setIsOpen] = useState(isAnySubActive);
    const active = !hasSubItems && item.href ? isActive(item.href) : false;

    const linkContent = hasSubItems ? (
        <div className="space-y-1">
            <button
                onClick={() => !collapsed && setIsOpen(!isOpen)}
                className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-200 group relative
                    ${isAnySubActive
                        ? "text-[#00c6ff] bg-white/5"
                        : "text-gray-400 hover:text-white hover:bg-white/5"}
                    ${collapsed ? "justify-center px-2" : ""}
                `}
            >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${isAnySubActive ? "text-[#00c6ff]" : "text-gray-500 group-hover:text-gray-300"} transition-colors`} />
                {!collapsed && (
                    <>
                        <span className="flex-1 text-left">{item.label}</span>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </>
                )}
            </button>

            {!collapsed && isOpen && (
                <div className="ml-9 space-y-1 border-l border-white/10 pl-2">
                    {item.subItems?.map((sub) => {
                        const subActive = isActive(sub.href);
                        return (
                            <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={onMobileClose}
                                className={`
                                    block py-2 px-3 rounded-md text-xs font-medium transition-colors
                                    ${subActive ? "text-[#00c6ff] bg-[#00c6ff]/10" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}
                                `}
                            >
                                {sub.label}
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    ) : (
        <Link
            href={item.href || "#"}
            onClick={onMobileClose}
            className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-200 group relative
                ${active
                    ? "bg-gradient-to-r from-[#00c6ff]/20 to-[#0072ff]/20 text-[#00c6ff] border border-[#00c6ff]/30 shadow-[0_0_12px_rgba(0,198,255,0.15)]"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }
                ${collapsed ? "justify-center px-2" : ""}
            `}
        >
            {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#00c6ff] rounded-full shadow-[0_0_8px_rgba(0,198,255,0.6)]" />
            )}
            <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? "text-[#00c6ff]" : "text-gray-500 group-hover:text-gray-300"} transition-colors`} />
            {!collapsed && <span>{item.label}</span>}
        </Link>
    );

    if (collapsed) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                <TooltipContent side="right" className="bg-[#1a2332] border-white/10 text-white">
                    {item.label}
                </TooltipContent>
            </Tooltip>
        );
    }

    return linkContent;
}

export function Sidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const userInitials = session?.user?.name
        ? session.user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
        : "U";

    const sidebarContent = (
        <div className="flex flex-col h-full">
            {/* Logo / Brand */}
            <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
                {!collapsed && (
                    <h1
                        className="text-xl font-bold tracking-wider text-[#00c6ff] font-['Orbitron'] uppercase"
                        style={{ textShadow: "0 0 10px rgba(0,198,255,0.4)" }}
                    >
                        NOGOS
                    </h1>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCollapsed(!collapsed)}
                    className="hidden lg:flex text-gray-400 hover:text-white hover:bg-white/10"
                >
                    <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileOpen(false)}
                    className="lg:hidden text-gray-400 hover:text-white hover:bg-white/10"
                >
                    <X className="w-5 h-5" />
                </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                <TooltipProvider delayDuration={0}>
                    {navItems.map((item, idx) => (
                        <NavItemComponent
                            key={item.href || item.label || idx}
                            item={item}
                            collapsed={collapsed}
                            pathname={pathname}
                            onMobileClose={() => setMobileOpen(false)}
                        />
                    ))}
                </TooltipProvider>
            </nav>

            {/* User Info + Logout */}
            <div className="border-t border-white/10 p-3">
                <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
                    <Avatar className="h-9 w-9 border border-[#00c6ff]/30 shadow-[0_0_8px_rgba(0,198,255,0.2)]">
                        <AvatarFallback className="bg-[#00c6ff]/10 text-[#00c6ff] text-xs font-bold">
                            {userInitials}
                        </AvatarFallback>
                    </Avatar>
                    {!collapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{session?.user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{session?.user?.role}</p>
                        </div>
                    )}
                    {!collapsed && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            className="text-gray-500 hover:text-red-400 hover:bg-red-500/10 flex-shrink-0"
                        >
                            <LogOut className="w-4 h-4" />
                        </Button>
                    )}
                </div>
                {collapsed && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => signOut({ callbackUrl: "/login" })}
                        className="w-full mt-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10"
                    >
                        <LogOut className="w-4 h-4" />
                    </Button>
                )}
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile menu button */}
            <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(true)}
                className="fixed top-4 left-4 z-50 lg:hidden text-white bg-[#141e30]/90 border border-white/10 shadow-lg hover:bg-[#141e30]"
            >
                <Menu className="w-5 h-5" />
            </Button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed lg:sticky top-0 left-0 z-50 lg:z-0
                    h-screen bg-[#0d1520]/95 backdrop-blur-xl
                    border-r border-white/10
                    transition-all duration-300 ease-in-out
                    ${collapsed ? "w-[68px]" : "w-64"}
                    ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
                `}
            >
                {sidebarContent}
            </aside>
        </>
    );
}
