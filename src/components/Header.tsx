'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SearchBar from './SearchBar';
import { Bars3Icon, XMarkIcon, ChevronDownIcon } from '@heroicons/react/24/solid';
import { useAuth } from '@/contexts/AuthContext';

const GENRE_MENU = [
    { key: 'aventura', label: 'Aventura', emoji: '🗺️' },
    { key: 'terror', label: 'Terror', emoji: '👻' },
    { key: 'drama', label: 'Drama', emoji: '🎭' },
    { key: 'comedia', label: 'Comédia', emoji: '😂' },
    { key: 'animacao', label: 'Animação', emoji: '🎨' },
    { key: 'acao', label: 'Ação', emoji: '💥' },
    { key: 'ficcao', label: 'Ficção', emoji: '🚀' },
    { key: 'romance', label: 'Romance', emoji: '💕' },
];

const CATEGORY_MENU = [
    { href: '/catalog?category=movies', label: 'Filmes', emoji: '🎬' },
    { href: '/catalog?category=series', label: 'Séries', emoji: '📺' },
    { href: '/catalog?category=doramas', label: 'Doramas', emoji: '🌸' },
    { href: '/catalog?category=anime', label: 'Animes', emoji: '⛩️' },
];

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isGenreMenuOpen, setIsGenreMenuOpen] = useState(false);
    const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    const navLinks = [
        { href: '/', label: 'Início' },
        { href: '/catalog', label: 'Catálogo' },
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/95 backdrop-blur-md shadow-lg' : 'bg-gradient-to-b from-black/80 to-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 md:px-8">
                <div className="flex items-center justify-between h-16 md:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
                            Orion Stream
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-sm text-zinc-300 hover:text-white transition-colors font-medium"
                            >
                                {link.label}
                            </Link>
                        ))}

                        {/* Dropdown Categorias */}
                        <div
                            className="relative"
                            onMouseEnter={() => setIsCategoryMenuOpen(true)}
                            onMouseLeave={() => setIsCategoryMenuOpen(false)}
                        >
                            <button className="flex items-center gap-1 text-sm text-zinc-300 hover:text-white transition-colors font-medium">
                                Categorias
                                <ChevronDownIcon className="w-4 h-4" />
                            </button>

                            {isCategoryMenuOpen && (
                                <div className="absolute top-full left-0 mt-2 w-48 bg-zinc-900/95 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl py-2 z-50">
                                    {CATEGORY_MENU.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                                        >
                                            <span>{item.emoji}</span>
                                            {item.label}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Dropdown Gêneros */}
                        <div
                            className="relative"
                            onMouseEnter={() => setIsGenreMenuOpen(true)}
                            onMouseLeave={() => setIsGenreMenuOpen(false)}
                        >
                            <button className="flex items-center gap-1 text-sm text-zinc-300 hover:text-white transition-colors font-medium">
                                Gêneros
                                <ChevronDownIcon className="w-4 h-4" />
                            </button>

                            {isGenreMenuOpen && (
                                <div className="absolute top-full left-0 mt-2 w-48 bg-zinc-900/95 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl py-2 z-50">
                                    {GENRE_MENU.map((genre) => (
                                        <Link
                                            key={genre.key}
                                            href={`/genre/${genre.key}`}
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                                        >
                                            <span>{genre.emoji}</span>
                                            {genre.label}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </nav>

                    {/* Search Bar */}
                    <div className="hidden md:block flex-1 max-w-md mx-8">
                        <SearchBar />
                    </div>

                    {/* User Menu */}
                    {isAuthenticated && (
                        <div
                            className="hidden lg:block relative"
                            onMouseEnter={() => setIsUserMenuOpen(true)}
                            onMouseLeave={() => setIsUserMenuOpen(false)}
                        >
                            <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                                    {user?.username.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm text-zinc-300">{user?.username}</span>
                                <ChevronDownIcon className="w-4 h-4 text-zinc-400" />
                            </button>

                            {isUserMenuOpen && (
                                <div className="absolute top-full right-0 mt-2 w-56 bg-zinc-900/95 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl py-2 z-50">
                                    <div className="px-4 py-3 border-b border-zinc-700">
                                        <p className="text-white font-medium">{user?.username}</p>
                                        <p className="text-zinc-500 text-sm">
                                            {user?.isAdmin ? '👑 Administrador' : '👤 Usuário'}
                                        </p>
                                    </div>

                                    {user?.isAdmin && (
                                        <Link
                                            href="/admin"
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-yellow-400 hover:bg-zinc-800 transition-colors"
                                        >
                                            <span>⚙️</span>
                                            Painel Admin
                                        </Link>
                                    )}

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-zinc-800 transition-colors"
                                    >
                                        <span>🚪</span>
                                        Sair
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="lg:hidden p-2 text-white"
                        aria-label="Menu"
                    >
                        {isMobileMenuOpen ? (
                            <XMarkIcon className="w-6 h-6" />
                        ) : (
                            <Bars3Icon className="w-6 h-6" />
                        )}
                    </button>
                </div>

                {/* Mobile Search */}
                <div className="md:hidden pb-4">
                    <SearchBar />
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="lg:hidden bg-black/95 backdrop-blur-md border-t border-zinc-800 max-h-[80vh] overflow-y-auto">
                    <nav className="flex flex-col py-4">
                        {/* User Info Mobile */}
                        {isAuthenticated && (
                            <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                                    {user?.username.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-white font-medium">{user?.username}</p>
                                    <p className="text-zinc-500 text-sm">
                                        {user?.isAdmin ? '👑 Admin' : '👤 Usuário'}
                                    </p>
                                </div>
                            </div>
                        )}

                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-6 py-3 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}

                        {/* Admin Link Mobile */}
                        {user?.isAdmin && (
                            <Link
                                href="/admin"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-6 py-3 text-yellow-400 hover:bg-zinc-800 transition-colors flex items-center gap-2"
                            >
                                <span>⚙️</span>
                                Painel Admin
                            </Link>
                        )}

                        {/* Categorias Mobile */}
                        <div className="px-6 py-3 text-purple-400 font-semibold text-sm border-t border-zinc-800 mt-2">
                            CATEGORIAS
                        </div>
                        {CATEGORY_MENU.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-8 py-2.5 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-3"
                            >
                                <span>{item.emoji}</span>
                                {item.label}
                            </Link>
                        ))}

                        {/* Gêneros Mobile */}
                        <div className="px-6 py-3 text-purple-400 font-semibold text-sm border-t border-zinc-800 mt-2">
                            GÊNEROS
                        </div>
                        {GENRE_MENU.map((genre) => (
                            <Link
                                key={genre.key}
                                href={`/genre/${genre.key}`}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-8 py-2.5 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-3"
                            >
                                <span>{genre.emoji}</span>
                                {genre.label}
                            </Link>
                        ))}

                        {/* Logout Mobile */}
                        {isAuthenticated && (
                            <button
                                onClick={() => {
                                    handleLogout();
                                    setIsMobileMenuOpen(false);
                                }}
                                className="mx-6 mt-4 py-3 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2"
                            >
                                <span>🚪</span>
                                Sair da conta
                            </button>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
}
