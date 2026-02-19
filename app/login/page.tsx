"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { AlertCircle, Lock, User } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await signIn("credentials", {
                username,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("Usuário ou senha inválidos");
            } else {
                router.push("/dashboard");
                router.refresh();
            }
        } catch (err) {
            setError("Ocorreu um erro ao fazer login");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#00c6ff]">
            {/* Decorative background elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00c6ff]/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#0072ff]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <Card className="w-full max-w-md bg-[#141e30]/95 border-[#00c6ff]/30 shadow-[0_0_40px_rgba(0,198,255,0.15)] backdrop-blur-sm animate-in fade-in zoom-in duration-500">
                <CardHeader className="space-y-1 text-center pb-2">
                    <div className="mx-auto mb-4 bg-white/5 p-3 rounded-full border border-[#00c6ff]/30 shadow-[0_0_15px_rgba(0,198,255,0.2)]">
                        <User className="w-10 h-10 text-[#00c6ff]" />
                    </div>
                    <CardTitle className="text-3xl font-bold tracking-tight text-[#00c6ff] font-['Orbitron'] uppercase" style={{ textShadow: "0 0 10px rgba(0,198,255,0.5)" }}>
                        NOGOS WEB
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                        Entre com suas credenciais para acessar o sistema
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-500/15 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="username" className="text-[#00c6ff] font-medium">Usuário</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="Seu usuário"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="pl-10 bg-[#00c6ff]/5 border-[#00c6ff]/20 text-white placeholder:text-gray-600 focus:border-[#00c6ff] focus:ring-[#00c6ff]/20"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-[#00c6ff] font-medium">Senha</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Sua senha"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-10 bg-[#00c6ff]/5 border-[#00c6ff]/20 text-white placeholder:text-gray-600 focus:border-[#00c6ff] focus:ring-[#00c6ff]/20"
                                    required
                                />
                            </div>
                        </div>
                        <Button
                            type="submit"
                            className="w-full bg-gradient-to-r from-[#00c6ff] to-[#0072ff] hover:from-[#0072ff] hover:to-[#00c6ff] text-white font-bold py-2 shadow-[0_0_20px_rgba(0,198,255,0.3)] transition-all duration-300 transform hover:scale-[1.02]"
                            disabled={loading}
                        >
                            {loading ? "Entrando..." : "ENTRAR"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center border-t border-white/5 pt-4">
                    <p className="text-xs text-gray-500">
                        &copy; 2026 Nogueira Informática
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
