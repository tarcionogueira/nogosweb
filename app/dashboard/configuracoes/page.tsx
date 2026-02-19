"use client";

import { Settings } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <Settings className="w-16 h-16 text-gray-600 mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">Configurações</h1>
            <p className="text-gray-400">Esta seção está em desenvolvimento.</p>
        </div>
    );
}
