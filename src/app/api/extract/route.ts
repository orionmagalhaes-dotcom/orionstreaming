import { NextRequest, NextResponse } from 'next/server';

// Lista de provedores que podem ter streams diretos
const STREAM_APIS = [
    {
        name: 'SuperEmbed',
        getUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://seapi.link/?type=tmdb&id=${tmdbId}&season=${season}&episode=${episode}`;
            }
            return `https://seapi.link/?type=tmdb&id=${tmdbId}`;
        }
    },
    {
        name: 'VidSrc API',
        getUrl: (tmdbId: number, type: string, season?: number, episode?: number) => {
            if (type === 'tv' && season && episode) {
                return `https://vidsrc.xyz/embed/tv?tmdb=${tmdbId}&season=${season}&episode=${episode}`;
            }
            return `https://vidsrc.xyz/embed/${type}?tmdb=${tmdbId}`;
        }
    }
];

// Padrões para encontrar URLs de vídeo
const VIDEO_PATTERNS = {
    directMp4: /["'](https?:\/\/[^"']+\.mp4[^"']*)["']/gi,
    directM3u8: /["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/gi,
};

// Padrões de anúncios para filtrar
const AD_PATTERNS = [
    /googlesyndication/i,
    /doubleclick/i,
    /popads/i,
    /ads\./i,
    /1win/i,
    /casino/i,
    /betting/i,
    /porn/i,
    /adult/i,
];

function isAdUrl(url: string): boolean {
    return AD_PATTERNS.some(pattern => pattern.test(url));
}

function detectQuality(url: string): string {
    if (/1080p|1080\./.test(url)) return '1080p';
    if (/720p|720\./.test(url)) return '720p';
    if (/480p|480\./.test(url)) return '480p';
    if (/360p|360\./.test(url)) return '360p';
    return 'auto';
}

export async function GET(request: NextRequest) {
    const tmdbId = request.nextUrl.searchParams.get('tmdbId');
    const type = request.nextUrl.searchParams.get('type') || 'movie';
    const season = request.nextUrl.searchParams.get('season');
    const episode = request.nextUrl.searchParams.get('episode');

    if (!tmdbId) {
        return NextResponse.json({ error: 'tmdbId é obrigatório' }, { status: 400 });
    }

    const sources: Array<{ url: string; quality: string; type: string }> = [];
    const foundUrls = new Set<string>();

    // Tenta cada API de stream
    for (const api of STREAM_APIS) {
        try {
            const apiUrl = api.getUrl(
                parseInt(tmdbId),
                type,
                season ? parseInt(season) : undefined,
                episode ? parseInt(episode) : undefined
            );

            const response = await fetch(apiUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept': '*/*',
                    'Referer': 'https://orionstream.com/',
                },
                signal: AbortSignal.timeout(10000),
            });

            if (!response.ok) continue;

            const text = await response.text();

            // Tenta parsear como JSON primeiro
            try {
                const data = JSON.parse(text);

                // Extrai URLs de estruturas JSON comuns
                const extractFromJson = (obj: Record<string, unknown>): void => {
                    if (typeof obj !== 'object' || obj === null) return;

                    for (const [key, value] of Object.entries(obj)) {
                        if (typeof value === 'string') {
                            if ((value.includes('.mp4') || value.includes('.m3u8')) && !isAdUrl(value)) {
                                if (!foundUrls.has(value)) {
                                    foundUrls.add(value);
                                    sources.push({
                                        url: value,
                                        quality: detectQuality(value),
                                        type: value.includes('.m3u8') ? 'hls' : 'mp4'
                                    });
                                }
                            }
                        } else if (Array.isArray(value)) {
                            value.forEach(item => {
                                if (typeof item === 'object') extractFromJson(item as Record<string, unknown>);
                            });
                        } else if (typeof value === 'object') {
                            extractFromJson(value as Record<string, unknown>);
                        }
                    }
                };

                extractFromJson(data);
            } catch {
                // Não é JSON, busca padrões no HTML/texto

                // Busca M3U8
                const m3u8Matches = text.matchAll(VIDEO_PATTERNS.directM3u8);
                for (const match of m3u8Matches) {
                    const url = match[1];
                    if (!foundUrls.has(url) && !isAdUrl(url)) {
                        foundUrls.add(url);
                        sources.push({
                            url,
                            quality: detectQuality(url),
                            type: 'hls'
                        });
                    }
                }

                // Busca MP4
                const mp4Matches = text.matchAll(VIDEO_PATTERNS.directMp4);
                for (const match of mp4Matches) {
                    const url = match[1];
                    if (!foundUrls.has(url) && !isAdUrl(url)) {
                        foundUrls.add(url);
                        sources.push({
                            url,
                            quality: detectQuality(url),
                            type: 'mp4'
                        });
                    }
                }
            }

            // Se encontrou alguma fonte, para de buscar
            if (sources.length > 0) break;

        } catch (err) {
            console.log(`API ${api.name} falhou:`, err);
        }
    }

    // Ordena por qualidade
    sources.sort((a, b) => {
        const qualityOrder: Record<string, number> = { '1080p': 4, '720p': 3, '480p': 2, '360p': 1, 'auto': 0 };
        return (qualityOrder[b.quality] || 0) - (qualityOrder[a.quality] || 0);
    });

    return NextResponse.json({
        sources,
        message: sources.length > 0 ? 'Streams encontrados' : 'Nenhum stream direto encontrado'
    });
}
