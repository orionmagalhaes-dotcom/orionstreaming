/**
 * Serviço de busca de fontes de vídeo com dublagem PT-BR
 * Integra múltiplas APIs para encontrar conteúdo dublado
 */

export interface DubbedSource {
    url: string;
    provider: string;
    quality: string;
    language: 'pt-BR' | 'en' | 'es' | 'original';
    isDubbed: boolean;
    confidence: 'confirmed' | 'likely' | 'unknown';
}

interface SearchResult {
    sources: DubbedSource[];
    hasDubbing: boolean;
    bestDubbedSource: DubbedSource | null;
}

// =============================================
// PROVEDORES COM SUPORTE A PT-BR
// =============================================

const BRAZILIAN_PROVIDERS = {
    // Warezcdn - API brasileira para filmes
    warezcdn: {
        name: 'Warezcdn',
        baseUrl: 'https://embed.warezcdn.com',
        getMovieUrl: (tmdbId: number) =>
            `https://embed.warezcdn.com/filme/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://embed.warezcdn.com/serie/${tmdbId}/${season}/${episode}`,
        hasDubbing: true,
        confidence: 'confirmed' as const,
    },

    // SuperFlix - Addon brasileiro popular
    superflix: {
        name: 'SuperFlix',
        baseUrl: 'https://superflixapi.dev',
        getMovieUrl: (tmdbId: number) =>
            `https://superflixapi.dev/filme/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://superflixapi.dev/serie/${tmdbId}/${season}/${episode}`,
        hasDubbing: true,
        confidence: 'confirmed' as const,
    },

    // Embed.su - Suporta múltiplos áudios com seletor
    embedsu: {
        name: 'Embed.su',
        baseUrl: 'https://embed.su',
        getMovieUrl: (tmdbId: number) =>
            `https://embed.su/embed/movie/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://embed.su/embed/tv/${tmdbId}/${season}/${episode}`,
        hasDubbing: true,
        confidence: 'likely' as const,
    },

    // VidSrc.xyz - Suporta múltiplos áudios
    vidsrcxyz: {
        name: 'VidSrc.xyz',
        baseUrl: 'https://vidsrc.xyz',
        getMovieUrl: (tmdbId: number) =>
            `https://vidsrc.xyz/embed/movie/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://vidsrc.xyz/embed/tv/${tmdbId}/${season}/${episode}`,
        hasDubbing: true,
        confidence: 'likely' as const,
    },

    // MultiEmbed - Agregador com múltiplas fontes
    multiembed: {
        name: 'MultiEmbed',
        baseUrl: 'https://multiembed.mov',
        getMovieUrl: (tmdbId: number) =>
            `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`,
        hasDubbing: true,
        confidence: 'likely' as const,
    },

    // VidSrc.cc - Popular com opções de áudio
    vidsrccc: {
        name: 'VidSrc.cc',
        baseUrl: 'https://vidsrc.cc',
        getMovieUrl: (tmdbId: number) =>
            `https://vidsrc.cc/v2/embed/movie/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://vidsrc.cc/v2/embed/tv/${tmdbId}/${season}/${episode}`,
        hasDubbing: true,
        confidence: 'likely' as const,
    },

    // VidSrc.pro - Alternativa
    vidsrcpro: {
        name: 'VidSrc.pro',
        baseUrl: 'https://vidsrc.pro',
        getMovieUrl: (tmdbId: number) =>
            `https://vidsrc.pro/embed/movie/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://vidsrc.pro/embed/tv/${tmdbId}/${season}/${episode}`,
        hasDubbing: true,
        confidence: 'likely' as const,
    },
};

// Provedores apenas em inglês (fallback)
const ENGLISH_PROVIDERS = {
    vidsrcto: {
        name: 'VidSrc.to',
        getMovieUrl: (tmdbId: number) =>
            `https://vidsrc.to/embed/movie/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`,
    },
    autoembed: {
        name: 'AutoEmbed',
        getMovieUrl: (tmdbId: number) =>
            `https://player.autoembed.cc/embed/movie/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://player.autoembed.cc/embed/tv/${tmdbId}/${season}/${episode}`,
    },
    twoEmbed: {
        name: '2Embed',
        getMovieUrl: (tmdbId: number) =>
            `https://www.2embed.cc/embed/${tmdbId}`,
        getSeriesUrl: (tmdbId: number, season: number, episode: number) =>
            `https://www.2embed.cc/embedtv/${tmdbId}?s=${season}&e=${episode}`,
    },
};

/**
 * Busca todas as fontes disponíveis para um conteúdo
 * Prioriza fontes com dublagem PT-BR confirmada
 */
export function searchDubbedSources(
    tmdbId: number,
    mediaType: 'movie' | 'tv',
    season: number = 1,
    episode: number = 1
): SearchResult {
    const sources: DubbedSource[] = [];
    const isMovie = mediaType === 'movie';

    // 1. Primeiro adiciona provedores brasileiros (prioridade máxima)
    Object.values(BRAZILIAN_PROVIDERS).forEach(provider => {
        const url = isMovie
            ? provider.getMovieUrl(tmdbId)
            : provider.getSeriesUrl(tmdbId, season, episode);

        sources.push({
            url,
            provider: provider.name,
            quality: 'HD',
            language: 'pt-BR',
            isDubbed: true,
            confidence: provider.confidence,
        });
    });

    // 2. Depois adiciona provedores em inglês (fallback)
    Object.values(ENGLISH_PROVIDERS).forEach(provider => {
        const url = isMovie
            ? provider.getMovieUrl(tmdbId)
            : provider.getSeriesUrl(tmdbId, season, episode);

        sources.push({
            url,
            provider: provider.name,
            quality: 'HD',
            language: 'en',
            isDubbed: false,
            confidence: 'unknown',
        });
    });

    // Ordenar: confirmados primeiro, depois likely, depois unknown
    const sortedSources = sources.sort((a, b) => {
        const order = { confirmed: 0, likely: 1, unknown: 2 };
        return order[a.confidence] - order[b.confidence];
    });

    // Encontrar a melhor fonte dublada
    const bestDubbedSource = sortedSources.find(s => s.isDubbed && s.confidence === 'confirmed')
        || sortedSources.find(s => s.isDubbed)
        || null;

    return {
        sources: sortedSources,
        hasDubbing: sortedSources.some(s => s.isDubbed),
        bestDubbedSource,
    };
}

/**
 * Retorna lista de provedores ordenada por prioridade de dublagem
 */
export function getOrderedProviders(
    tmdbId: number,
    mediaType: 'movie' | 'tv',
    season: number = 1,
    episode: number = 1,
    preferDubbed: boolean = true
): DubbedSource[] {
    const result = searchDubbedSources(tmdbId, mediaType, season, episode);

    if (preferDubbed) {
        // Dublados primeiro
        return [
            ...result.sources.filter(s => s.isDubbed),
            ...result.sources.filter(s => !s.isDubbed),
        ];
    }

    return result.sources;
}
