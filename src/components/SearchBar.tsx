'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { searchContent, TMDBContent, getImageUrl } from '@/services/tmdb';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/solid';

export default function SearchBar() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<TMDBContent[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Debounced search
    useEffect(() => {
        const debounceTimer = setTimeout(async () => {
            if (query.trim().length >= 2) {
                setIsLoading(true);
                try {
                    const data = await searchContent(query);
                    // Filtrar apenas filmes e séries
                    const filtered = data.results.filter(
                        (item) => item.media_type === 'movie' || item.media_type === 'tv'
                    );
                    setResults(filtered.slice(0, 8));
                    setIsOpen(true);
                } catch (error) {
                    console.error('Erro na busca:', error);
                    setResults([]);
                }
                setIsLoading(false);
            } else {
                setResults([]);
                setIsOpen(false);
            }
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [query]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
            setQuery('');
            inputRef.current?.blur();
        } else if (e.key === 'Enter' && results.length > 0) {
            const firstResult = results[0];
            router.push(`/watch/${firstResult.id}?type=${firstResult.media_type}`);
            setIsOpen(false);
            setQuery('');
        }
    };

    const handleResultClick = (item: TMDBContent) => {
        router.push(`/watch/${item.id}?type=${item.media_type}`);
        setIsOpen(false);
        setQuery('');
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
        setIsOpen(false);
        inputRef.current?.focus();
    };

    return (
        <div ref={searchRef} className="relative w-full max-w-md">
            <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-400" />

                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => results.length > 0 && setIsOpen(true)}
                    placeholder="Pesquisar filmes e séries..."
                    className="w-full bg-zinc-800/90 backdrop-blur-sm text-white placeholder-zinc-400 pl-10 pr-10 py-2.5 rounded-full border border-zinc-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                />

                {query && (
                    <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                    >
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Results Dropdown */}
            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900/95 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl overflow-hidden z-50">
                    {isLoading ? (
                        <div className="p-4 text-center text-zinc-400">
                            <div className="animate-spin w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full mx-auto"></div>
                            <p className="mt-2 text-sm">Buscando...</p>
                        </div>
                    ) : results.length > 0 ? (
                        <ul className="max-h-96 overflow-y-auto">
                            {results.map((item) => (
                                <li key={`${item.media_type}-${item.id}`}>
                                    <button
                                        onClick={() => handleResultClick(item)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-zinc-800 transition-colors text-left"
                                    >
                                        <div className="relative w-12 h-16 flex-shrink-0 rounded overflow-hidden bg-zinc-700">
                                            <Image
                                                src={getImageUrl(item.poster_path, 'w200')}
                                                alt={item.title || item.name || ''}
                                                fill
                                                className="object-cover"
                                                sizes="48px"
                                            />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-white truncate">
                                                {item.title || item.name}
                                            </h4>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs text-purple-400 font-medium">
                                                    {item.media_type === 'movie' ? 'Filme' : 'Série'}
                                                </span>
                                                <span className="text-xs text-zinc-500">
                                                    {item.first_air_date?.split('-')[0] || item.release_date?.split('-')[0]}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-400 line-clamp-1 mt-1">
                                                {item.overview || 'Sem descrição'}
                                            </p>
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : query.length >= 2 ? (
                        <div className="p-4 text-center text-zinc-400">
                            <p className="text-sm">Nenhum resultado encontrado para "{query}"</p>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );
}
