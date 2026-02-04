'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode } from 'react';

interface ProtectedRouteProps {
    children: ReactNode;
}

// Rotas que não precisam de autenticação
const PUBLIC_ROUTES = ['/login'];

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading, user } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!isLoading) {
            // Se não está autenticado e não está em rota pública
            if (!isAuthenticated && !PUBLIC_ROUTES.includes(pathname)) {
                router.push('/login');
            }

            // Se está autenticado e está na página de login, redireciona para home
            if (isAuthenticated && pathname === '/login') {
                router.push('/');
            }

            // Se está tentando acessar admin sem ser admin
            if (isAuthenticated && pathname.startsWith('/admin') && !user?.isAdmin) {
                router.push('/');
            }

            // Se usuário está bloqueado
            if (isAuthenticated && user?.isBlocked) {
                router.push('/login');
            }
        }
    }, [isAuthenticated, isLoading, pathname, router, user]);

    // Mostrar loading enquanto verifica autenticação
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="mt-4 text-zinc-400">Carregando...</p>
                </div>
            </div>
        );
    }

    // Se não autenticado e não em rota pública, não renderiza nada (aguardando redirect)
    if (!isAuthenticated && !PUBLIC_ROUTES.includes(pathname)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="mt-4 text-zinc-400">Redirecionando...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
