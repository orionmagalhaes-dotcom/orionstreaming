'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Hls from 'hls.js';

interface CustomPlayerProps {
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    season?: number;
    episode?: number;
    title?: string;
}

// Lista de APIs para buscar links de streaming
const STREAMING_APIS = [
    {
        name: 'SuperEmbed',
        getApiUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://seapi.link/?type=tmdb&id=${tmdbId}&season=${season}&episode=${episode}`;
            }
            return `https://seapi.link/?type=tmdb&id=${tmdbId}`;
        }
    },
    {
        name: 'VidSrc API',
        getApiUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://vidsrc.xyz/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`;
            }
            return `https://vidsrc.xyz/embed/${type}?tmdb=${tmdbId}`;
        }
    }
];

// Lista de provedores de embed (fallback)
const EMBED_PROVIDERS = [
    {
        name: '2embed',
        getUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://www.2embed.cc/embedtv/${tmdbId}&s=${season}&e=${episode}`;
            }
            return `https://www.2embed.cc/embed/${tmdbId}`;
        }
    },
    {
        name: 'vidsrc.icu',
        getUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://vidsrc.icu/embed/tv/${tmdbId}/${season}/${episode}`;
            }
            return `https://vidsrc.icu/embed/${type}/${tmdbId}`;
        }
    },
    {
        name: 'moviesapi',
        getUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://moviesapi.club/tv/${tmdbId}-${season}-${episode}`;
            }
            return `https://moviesapi.club/movie/${tmdbId}`;
        }
    },
    {
        name: 'embedsu',
        getUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://embed.su/embed/tv/${tmdbId}/${season}/${episode}`;
            }
            return `https://embed.su/embed/${type}/${tmdbId}`;
        }
    }
];

type PlayerMode = 'native' | 'embed';

export default function CustomPlayer({ tmdbId, mediaType, season = 1, episode = 1, title }: CustomPlayerProps) {
    const [playerMode, setPlayerMode] = useState<PlayerMode>('embed');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [currentProviderIndex, setCurrentProviderIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showProviders, setShowProviders] = useState(false);
    const [adBlockActive, setAdBlockActive] = useState(true);

    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    // Limpar HLS ao desmontar
    useEffect(() => {
        return () => {
            if (hlsRef.current) {
                hlsRef.current.destroy();
            }
        };
    }, []);

    // Bloquear popups e anúncios
    useEffect(() => {
        if (!adBlockActive) return;

        const originalOpen = window.open;
        const originalAlert = window.alert;

        // Bloquear window.open
        window.open = (...args) => {
            const url = args[0]?.toString() || '';
            // Lista branca de domínios permitidos
            const allowedDomains = ['localhost', 'themoviedb.org'];
            const isAllowed = allowedDomains.some(domain => url.includes(domain));

            if (!isAllowed) {
                console.log('[AdBlock] Popup bloqueado:', url);
                return null;
            }
            return originalOpen.apply(window, args);
        };

        // Bloquear alerts suspeitos
        window.alert = (message) => {
            console.log('[AdBlock] Alert bloqueado:', message);
        };

        // Bloquear cliques em elementos overlay de anúncio
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // Verificar se é um overlay de anúncio
            const adIndicators = [
                'fixed', 'overlay', 'popup', 'modal', 'ad-', 'ads-', 'banner',
                'sponsor', 'promo', '1win', 'casino', 'bet'
            ];

            const classList = Array.from(target.classList || []).join(' ').toLowerCase();
            const id = (target.id || '').toLowerCase();

            const isAdElement = adIndicators.some(indicator =>
                classList.includes(indicator) || id.includes(indicator)
            );

            if (isAdElement && !target.closest('video') && !target.closest('.player-controls')) {
                e.preventDefault();
                e.stopPropagation();
                console.log('[AdBlock] Clique em anúncio bloqueado');
            }
        };

        document.addEventListener('click', handleClick, true);

        return () => {
            window.open = originalOpen;
            window.alert = originalAlert;
            document.removeEventListener('click', handleClick, true);
        };
    }, [adBlockActive]);

    // Tentar carregar vídeo nativo via API
    const tryLoadNativeVideo = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        for (const api of STREAMING_APIS) {
            try {
                const apiUrl = api.getApiUrl(tmdbId, mediaType, season, episode);
                const response = await fetch(`/api/proxy?url=${encodeURIComponent(apiUrl)}`);

                if (!response.ok) continue;

                const data = await response.json();

                // Procurar por URL de streaming
                let streamUrl = null;
                if (data.url) streamUrl = data.url;
                if (data.source) streamUrl = data.source;
                if (data.sources && data.sources[0]) streamUrl = data.sources[0].url || data.sources[0].file;
                if (data.data && data.data.sources) streamUrl = data.data.sources[0]?.url;

                if (streamUrl) {
                    setVideoUrl(streamUrl);
                    setPlayerMode('native');
                    setIsLoading(false);
                    return true;
                }
            } catch (err) {
                console.log(`API ${api.name} falhou:`, err);
            }
        }

        return false;
    }, [tmdbId, mediaType, season, episode]);

    // Inicializar player HLS quando tiver URL
    useEffect(() => {
        if (!videoUrl || !videoRef.current || playerMode !== 'native') return;

        const video = videoRef.current;

        // Limpar HLS anterior
        if (hlsRef.current) {
            hlsRef.current.destroy();
        }

        // Verificar se é HLS
        if (videoUrl.includes('.m3u8')) {
            if (Hls.isSupported()) {
                const hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                });

                hlsRef.current = hls;
                hls.loadSource(videoUrl);
                hls.attachMedia(video);

                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    video.play().catch(() => { });
                });

                hls.on(Hls.Events.ERROR, (_, data) => {
                    if (data.fatal) {
                        console.error('Erro HLS fatal:', data);
                        // Fallback para embed
                        setPlayerMode('embed');
                        setVideoUrl(null);
                    }
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Safari nativo
                video.src = videoUrl;
            }
        } else {
            // MP4 direto
            video.src = videoUrl;
        }
    }, [videoUrl, playerMode]);

    // Tentar carregar nativo primeiro, senão usar embed
    useEffect(() => {
        const init = async () => {
            const nativeLoaded = await tryLoadNativeVideo();
            if (!nativeLoaded) {
                setPlayerMode('embed');
                setIsLoading(false);
            }
        };

        init();
    }, [tryLoadNativeVideo]);

    const currentProvider = EMBED_PROVIDERS[currentProviderIndex];
    const embedUrl = currentProvider?.getUrl(tmdbId, mediaType, season, episode);

    const switchProvider = (index: number) => {
        if (index !== currentProviderIndex) {
            setCurrentProviderIndex(index);
            setIsLoading(true);
            setError(null);
        }
    };

    const handleIframeLoad = () => {
        setIsLoading(false);

        // Tentar injetar bloqueio no iframe
        try {
            if (iframeRef.current?.contentWindow) {
                (iframeRef.current.contentWindow as Window & { open: typeof window.open }).open = () => null;
            }
        } catch {
            // CORS impede acesso
        }
    };

    return (
        <div className="relative w-full h-full bg-black">
            {/* Camada de proteção anti-anúncio */}
            <div
                className="absolute inset-0 z-40 pointer-events-none"
                style={{
                    background: 'transparent',
                }}
            />

            {/* Loading */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black z-30">
                    <div className="text-center">
                        <div className="w-14 h-14 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="mt-4 text-zinc-300 font-medium">Carregando...</p>
                        <p className="text-sm text-zinc-500 mt-1">
                            {playerMode === 'native' ? 'Buscando stream direto...' : `Provedor: ${currentProvider?.name}`}
                        </p>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black z-30">
                    <div className="text-center">
                        <p className="text-red-400 mb-4">{error}</p>
                        <button
                            onClick={() => {
                                setError(null);
                                setCurrentProviderIndex(0);
                                setIsLoading(true);
                            }}
                            className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg"
                        >
                            Tentar Novamente
                        </button>
                    </div>
                </div>
            )}

            {/* Player Nativo (HLS/MP4) */}
            {playerMode === 'native' && videoUrl && !isLoading && (
                <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full"
                    controls
                    autoPlay
                    playsInline
                    crossOrigin="anonymous"
                >
                    Seu navegador não suporta vídeo HTML5
                </video>
            )}

            {/* Player Embed (Fallback) */}
            {playerMode === 'embed' && embedUrl && !isLoading && !error && (
                <div className="relative w-full h-full">
                    {/* Overlay transparente para capturar cliques iniciais */}
                    <div
                        id="click-shield"
                        className="absolute inset-0 z-20"
                        onClick={(e) => {
                            // Remover o escudo após primeiro clique
                            const shield = document.getElementById('click-shield');
                            if (shield) {
                                shield.style.display = 'none';
                            }
                        }}
                    />

                    <iframe
                        ref={iframeRef}
                        src={embedUrl}
                        className="absolute inset-0 w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="no-referrer"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
                        onLoad={handleIframeLoad}
                        style={{ border: 'none' }}
                    />
                </div>
            )}

            {/* Header com informações */}
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-30 pointer-events-none">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {title && (
                            <h2 className="text-white font-medium text-sm md:text-base truncate max-w-[200px] md:max-w-none">
                                {title}
                            </h2>
                        )}
                        {mediaType === 'tv' && (
                            <span className="text-zinc-400 text-sm">
                                T{season} E{episode}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2 pointer-events-auto">
                        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${adBlockActive ? 'bg-green-600/20 text-green-400' : 'bg-zinc-600/20 text-zinc-400'
                            }`}>
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            {adBlockActive ? 'Proteção Ativa' : 'Proteção Off'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Seletor de provedor */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent z-30">
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => setShowProviders(!showProviders)}
                        className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Trocar Servidor
                    </button>

                    {showProviders && (
                        <div className="flex gap-2 flex-wrap">
                            {EMBED_PROVIDERS.map((provider, index) => (
                                <button
                                    key={provider.name}
                                    onClick={() => {
                                        switchProvider(index);
                                        setShowProviders(false);
                                    }}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${index === currentProviderIndex
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                                        }`}
                                >
                                    {provider.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
