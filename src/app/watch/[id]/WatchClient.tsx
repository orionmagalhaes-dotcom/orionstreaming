'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

interface WatchClientProps {
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    season: number;
    episode: number;
    title: string;
}

type AudioLanguage = 'original' | 'pt-BR' | 'en' | 'es';

interface VideoSource {
    url: string;
    quality: string;
    type: 'mp4' | 'hls' | 'embed';
    provider: string;
    language: AudioLanguage;
    languageLabel: string;
    hasDubbing?: boolean;
}

// ==============================================
// LISTA DE PROVEDORES - APENAS FUNCIONAIS
// Testados e confirmados em funcionamento
// ==============================================

function getAllProviders(
    tmdbId: number,
    mediaType: 'movie' | 'tv',
    season: number,
    episode: number
): VideoSource[] {
    const isMovie = mediaType === 'movie';
    const episodePath = isMovie ? '' : `/${season}/${episode}`;

    const sources: VideoSource[] = [];

    // ============================================
    // 🌟 PROVEDORES PRINCIPAIS (MAIS CONFIÁVEIS)
    // Estes funcionam consistentemente
    // ============================================

    // VidSrc.to - Principal e mais confiável
    sources.push({
        url: `https://vidsrc.to/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: '⭐ VidSrc.to',
        language: 'pt-BR',
        languageLabel: '🇧🇷 Multi-áudio',
        hasDubbing: true
    });

    // VidSrc.me - Suporta múltiplos áudios (incluindo PT-BR)
    sources.push({
        url: isMovie
            ? `https://vidsrc.me/embed/movie?tmdb=${tmdbId}`
            : `https://vidsrc.me/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`,
        quality: 'HD',
        type: 'embed',
        provider: '⭐ VidSrc.me',
        language: 'pt-BR',
        languageLabel: '🇧🇷 Multi-áudio',
        hasDubbing: true
    });

    // VidSrc Pro - Ad-free com seleção de áudio
    sources.push({
        url: `https://vidsrc.pro/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'VidSrc.pro',
        language: 'pt-BR',
        languageLabel: '🇧🇷 Multi-áudio',
        hasDubbing: true
    });

    // AutoEmbed - Muito confiável, 1080p
    sources.push({
        url: `https://player.autoembed.cc/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'FHD',
        type: 'embed',
        provider: '⭐ AutoEmbed',
        language: 'pt-BR',
        languageLabel: '🇧🇷 Multi-áudio',
        hasDubbing: true
    });

    // 2Embed - Popular e funcional
    sources.push({
        url: isMovie
            ? `https://www.2embed.cc/embed/${tmdbId}`
            : `https://www.2embed.cc/embedtv/${tmdbId}?s=${season}&e=${episode}`,
        quality: 'HD',
        type: 'embed',
        provider: '2Embed',
        language: 'pt-BR',
        languageLabel: '🇧🇷 Multi-áudio',
        hasDubbing: true
    });

    // VidSrc.cc - Popular com opções de áudio
    sources.push({
        url: `https://vidsrc.cc/v2/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'VidSrc.cc',
        language: 'pt-BR',
        languageLabel: '🇧🇷 Multi-áudio',
        hasDubbing: true
    });

    // ============================================
    // 🌍 PROVEDORES ADICIONAIS (FALLBACK)
    // ============================================

    // VidLink
    sources.push({
        url: `https://vidlink.pro/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'VidLink',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // VidSrc.icu - Especializado em conteúdo asiático
    sources.push({
        url: `https://vidsrc.icu/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'VidSrc.icu',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // MoviesAPI
    sources.push({
        url: isMovie
            ? `https://moviesapi.club/movie/${tmdbId}`
            : `https://moviesapi.club/tv/${tmdbId}-${season}-${episode}`,
        quality: 'HD',
        type: 'embed',
        provider: 'MoviesAPI',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // Smashystream
    sources.push({
        url: isMovie
            ? `https://player.smashy.stream/movie/${tmdbId}`
            : `https://player.smashy.stream/tv/${tmdbId}?s=${season}&e=${episode}`,
        quality: 'HD',
        type: 'embed',
        provider: 'Smashy',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // NontonGo
    sources.push({
        url: `https://www.NontonGo.win/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'NontonGo',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // AnyEmbed
    sources.push({
        url: `https://anyembed.xyz/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'AnyEmbed',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // VidBinge
    sources.push({
        url: `https://vidbinge.dev/embed/${mediaType}/${tmdbId}${episodePath}`,
        quality: 'HD',
        type: 'embed',
        provider: 'VidBinge',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    // Rive
    sources.push({
        url: isMovie
            ? `https://rivestream.live/embed/movie/${tmdbId}`
            : `https://rivestream.live/embed/tv/${tmdbId}/${season}/${episode}`,
        quality: 'HD',
        type: 'embed',
        provider: 'Rive',
        language: 'original',
        languageLabel: '🌍 Original'
    });

    return sources;
}

const LANGUAGE_OPTIONS = [
    { value: 'pt-BR' as AudioLanguage, label: '🇧🇷 Dublado PT-BR', description: 'Servidores com opção de áudio PT-BR' },
    { value: 'original' as AudioLanguage, label: '🌍 Todos', description: 'Todos os servidores disponíveis' },
    { value: 'en' as AudioLanguage, label: '🇺🇸 English', description: 'Servidores com áudio em inglês' },
    { value: 'es' as AudioLanguage, label: '🇪🇸 Español', description: 'Servidores com áudio em espanhol' },
];

// Dica sobre seleção de áudio no player
const AUDIO_TIP = `💡 Dica: Para mudar o áudio/dublagem, use o ícone ⚙️ ou 🔊 no player do vídeo. 
Nem todos os filmes possuem dublagem em português disponível.`;

export default function WatchClient({ tmdbId, mediaType, season, episode, title }: WatchClientProps) {
    const [sources, setSources] = useState<VideoSource[]>([]);
    const [currentSource, setCurrentSource] = useState<VideoSource | null>(null);
    const [providerIndex, setProviderIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [showProviders, setShowProviders] = useState(false);
    const [showLanguages, setShowLanguages] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState<AudioLanguage>('pt-BR');
    const [adsBlocked, setAdsBlocked] = useState(0);
    const [showAudioTip, setShowAudioTip] = useState(true);
    const iframeRef = React.useRef<HTMLIFrameElement>(null);

    // Buscar todas as fontes
    useEffect(() => {
        const allSources = getAllProviders(tmdbId, mediaType, season, episode);
        setSources(allSources);

        // Filtrar por idioma selecionado e selecionar primeira fonte
        const filtered = filterByLanguage(allSources, selectedLanguage);
        if (filtered.length > 0) {
            setCurrentSource(filtered[0]);
            setProviderIndex(0);
        }
        setIsLoading(false);
    }, [tmdbId, mediaType, season, episode, selectedLanguage]);

    // Filtrar fontes por idioma
    const filterByLanguage = (allSources: VideoSource[], lang: AudioLanguage): VideoSource[] => {
        if (lang === 'original') {
            return allSources;
        }
        // Primeiro as do idioma selecionado, depois as originais
        const langSources = allSources.filter(s => s.language === lang);
        const originalSources = allSources.filter(s => s.language === 'original');
        return [...langSources, ...originalSources];
    };

    // Bloquear popups globalmente
    useEffect(() => {
        const originalOpen = window.open;

        window.open = function (...args) {
            console.log('[AdBlock] Popup bloqueado:', args[0]);
            setAdsBlocked(prev => prev + 1);
            return null;
        };

        // Bloquear beforeunload malicioso
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (document.activeElement?.tagName === 'IFRAME') {
                e.preventDefault();
                e.returnValue = '';
                setAdsBlocked(prev => prev + 1);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.open = originalOpen;
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    const filteredSources = filterByLanguage(sources, selectedLanguage);

    const switchProvider = (index: number) => {
        if (index >= 0 && index < filteredSources.length) {
            setProviderIndex(index);
            setCurrentSource(filteredSources[index]);
            setShowProviders(false);
            setIsLoading(true);
        }
    };

    const switchLanguage = (lang: AudioLanguage) => {
        setSelectedLanguage(lang);
        setProviderIndex(0);
        setShowLanguages(false);
        setIsLoading(true);
    };

    const handleIframeLoad = () => {
        setIsLoading(false);

        // Tentar injetar bloqueio no iframe
        try {
            if (iframeRef.current?.contentWindow) {
                (iframeRef.current.contentWindow as Window & { open: typeof window.open }).open = () => {
                    setAdsBlocked(prev => prev + 1);
                    return null;
                };
            }
        } catch {
            // CORS impede acesso
        }
    };

    if (!currentSource) {
        return (
            <div className="absolute inset-0 flex items-center justify-center bg-black">
                <div className="text-center">
                    <div className="w-14 h-14 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="mt-4 text-zinc-300 font-medium">Carregando player...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full bg-black">
            {/* Loading Overlay */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black z-30">
                    <div className="text-center">
                        <div className="w-14 h-14 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="mt-4 text-zinc-300 font-medium">Carregando...</p>
                        <p className="text-sm text-zinc-500 mt-1">{currentSource.provider}</p>
                    </div>
                </div>
            )}

            {/* Player Iframe - SANDBOX CORRIGIDO */}
            <iframe
                ref={iframeRef}
                src={currentSource.url}
                className="absolute inset-0 w-full h-full"
                style={{ border: 'none' }}
                // Sandbox menos restritivo para permitir que players funcionem
                // MAS ainda bloqueia top-navigation (redirects)
                sandbox="allow-scripts allow-same-origin allow-forms allow-presentation allow-fullscreen allow-popups allow-popups-to-escape-sandbox"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="no-referrer"
                onLoad={handleIframeLoad}
            />

            {/* Banner de Dica de Áudio */}
            {showAudioTip && selectedLanguage === 'pt-BR' && !isLoading && (
                <div className="absolute top-16 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50">
                    <div className="bg-gradient-to-r from-blue-600/90 to-purple-600/90 backdrop-blur-md rounded-xl p-4 shadow-2xl border border-white/10">
                        <div className="flex items-start gap-3">
                            <span className="text-2xl">💡</span>
                            <div className="flex-1">
                                <p className="text-white font-medium text-sm">Como ativar dublagem PT-BR</p>
                                <p className="text-white/80 text-xs mt-1">
                                    Clique no ícone <span className="bg-white/20 px-1.5 py-0.5 rounded">⚙️</span> ou <span className="bg-white/20 px-1.5 py-0.5 rounded">🔊</span> no player para selecionar o áudio em português.
                                </p>
                                <p className="text-white/60 text-xs mt-1">
                                    Nem todos os conteúdos possuem dublagem disponível.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowAudioTip(false)}
                                className="text-white/60 hover:text-white p-1"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header com informações */}
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-40 pointer-events-none">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <h2 className="text-white font-medium text-sm md:text-base truncate max-w-[150px] md:max-w-md">
                            {title}
                        </h2>
                        {mediaType === 'tv' && (
                            <span className="text-zinc-400 text-sm">
                                T{season} E{episode}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2 pointer-events-auto">
                        {adsBlocked > 0 && (
                            <span className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-red-600/20 text-red-400">
                                🛡️ {adsBlocked}
                            </span>
                        )}

                        {currentSource.hasDubbing && (
                            <span className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-green-600/20 text-green-400">
                                🎙️ Dublado
                            </span>
                        )}

                        <span className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-blue-600/20 text-blue-400">
                            {currentSource.provider}
                        </span>
                    </div>
                </div>
            </div>

            {/* Controles Bottom */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent z-40">
                <div className="flex items-center justify-between gap-4">
                    {/* Botão de Idioma */}
                    <div className="relative">
                        <button
                            onClick={() => {
                                setShowLanguages(!showLanguages);
                                setShowProviders(false);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-sm rounded-lg text-sm text-zinc-300 hover:text-white transition-colors"
                        >
                            <span className="text-lg">
                                {LANGUAGE_OPTIONS.find(l => l.value === selectedLanguage)?.label.split(' ')[0]}
                            </span>
                            <span className="hidden sm:inline">Idioma</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {showLanguages && (
                            <div className="absolute bottom-full left-0 mb-2 w-56 bg-zinc-900/95 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl py-2 z-50">
                                {LANGUAGE_OPTIONS.map((lang) => (
                                    <button
                                        key={lang.value}
                                        onClick={() => switchLanguage(lang.value)}
                                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${selectedLanguage === lang.value
                                            ? 'bg-purple-600/30 text-purple-300'
                                            : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                                            }`}
                                    >
                                        <div className="font-medium">{lang.label}</div>
                                        <div className="text-xs text-zinc-500">{lang.description}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Botão de Servidor */}
                    <div className="relative">
                        <button
                            onClick={() => {
                                setShowProviders(!showProviders);
                                setShowLanguages(false);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-sm rounded-lg text-sm text-zinc-300 hover:text-white transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                            </svg>
                            <span className="hidden sm:inline">Servidor</span>
                            <span className="text-xs text-zinc-500">({providerIndex + 1}/{filteredSources.length})</span>
                        </button>

                        {showProviders && (
                            <div className="absolute bottom-full right-0 mb-2 w-64 max-h-80 overflow-y-auto bg-zinc-900/95 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl py-2 z-50">
                                {filteredSources.map((source, index) => (
                                    <button
                                        key={`${source.provider}-${source.language}-${index}`}
                                        onClick={() => switchProvider(index)}
                                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${index === providerIndex
                                            ? 'bg-purple-600/30 text-purple-300'
                                            : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">{source.provider}</span>
                                            <span className="text-xs">{source.languageLabel}</span>
                                        </div>
                                        {source.hasDubbing && (
                                            <span className="text-xs text-green-400">🎙️ Dublado</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
