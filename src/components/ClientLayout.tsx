'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import AdBlockerProvider, { AdBlockIndicator } from '@/components/AdBlockerProvider';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';

interface ClientLayoutProps {
    children: ReactNode;
}

// Rotas que não mostram o header
const NO_HEADER_ROUTES = ['/login'];

// Rotas que não mostram o footer
const NO_FOOTER_ROUTES = ['/login', '/watch'];

export default function ClientLayout({ children }: ClientLayoutProps) {
    const pathname = usePathname();
    const showHeader = !NO_HEADER_ROUTES.includes(pathname);
    const showFooter = !NO_FOOTER_ROUTES.some(route => pathname.startsWith(route));

    return (
        <AuthProvider>
            <AdBlockerProvider>
                <ProtectedRoute>
                    {showHeader && <Header />}
                    <main className="min-h-screen">
                        {children}
                    </main>
                    {showFooter && (
                        <footer className="bg-zinc-900/50 border-t border-zinc-800 py-8 mt-16">
                            <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
                                <p className="text-zinc-500 text-sm">
                                    © 2024 Orion Stream. Todos os direitos reservados.
                                </p>
                                <p className="text-zinc-600 text-xs mt-2">
                                    Conteúdo fornecido por TMDB e parceiros.
                                </p>
                            </div>
                        </footer>
                    )}
                    <AdBlockIndicator />
                </ProtectedRoute>
            </AdBlockerProvider>
        </AuthProvider>
    );
}
