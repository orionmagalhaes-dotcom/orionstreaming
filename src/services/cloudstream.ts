// Serviço de integração com repositórios CloudStream
// Os plugins CloudStream são arquivos .jar/.cs3 compilados, não é possível executá-los diretamente

const CLOUDSTREAM_REPOS = [
    {
        name: 'lietrepo',
        repoUrl: 'https://raw.githubusercontent.com/lawlietbr/lietrepo/refs/heads/main/builds/repo.json',
        pluginsUrl: 'https://github.com/lawlietbr/lietrepo/raw/refs/heads/main/builds/plugins.json',
        language: 'pt-br',
        description: 'Repositório Brasileiro para o Cloudstream'
    },
    {
        name: 'storm-ext',
        repoUrl: 'https://raw.githubusercontent.com/redblacker8/storm-ext/refs/heads/builds/repo.json',
        pluginsUrl: 'https://raw.githubusercontent.com/redblacker8/storm-ext/builds/plugins.json',
        language: 'es',
        description: 'Storm-ext Fork com plugins de doramas'
    }
];

export interface CloudStreamPlugin {
    name: string;
    internalName: string;
    url: string;
    iconUrl: string;
    language: string;
    tvTypes: string[];
    description?: string;
    version: number;
    status: number;
    repositoryUrl: string;
}

export interface CloudStreamRepo {
    name: string;
    description: string;
    iconUrl: string;
    pluginLists: string[];
}

/**
 * Busca a lista de plugins de doramas disponíveis nos repositórios CloudStream
 */
export async function fetchCloudStreamPlugins(): Promise<CloudStreamPlugin[]> {
    const allPlugins: CloudStreamPlugin[] = [];

    for (const repo of CLOUDSTREAM_REPOS) {
        try {
            const response = await fetch(repo.pluginsUrl);
            if (!response.ok) continue;

            const plugins: CloudStreamPlugin[] = await response.json();

            // Filtrar apenas plugins de doramas/Asian Drama
            const dramaPlugins = plugins.filter(plugin =>
                plugin.tvTypes?.includes('AsianDrama') ||
                plugin.tvTypes?.includes('Anime') ||
                plugin.name.toLowerCase().includes('dorama')
            );

            allPlugins.push(...dramaPlugins);
        } catch (error) {
            console.error(`Erro ao buscar plugins de ${repo.name}:`, error);
        }
    }

    // Remover duplicatas por nome
    const uniquePlugins = allPlugins.reduce((acc, plugin) => {
        if (!acc.find(p => p.internalName === plugin.internalName)) {
            acc.push(plugin);
        }
        return acc;
    }, [] as CloudStreamPlugin[]);

    return uniquePlugins;
}

/**
 * Retorna informações sobre os provedores de dorama disponíveis
 * Estes são os sites suportados pelos plugins CloudStream
 */
export function getDoramaProviders() {
    return [
        {
            name: 'Doramogo',
            url: 'https://www.doramogo.net',
            language: 'pt-br',
            source: 'lietrepo'
        },
        {
            name: 'DoramasFlix',
            url: 'https://doramasflix.co',
            language: 'es',
            source: 'storm-ext'
        },
        {
            name: 'DoramasYT',
            url: 'https://doramasyt.com',
            language: 'es',
            source: 'storm-ext'
        },
        {
            name: 'EstrenosDoramas',
            url: 'https://estrenosdoramas.net',
            language: 'es',
            source: 'storm-ext'
        },
        {
            name: 'ComamosRamen',
            url: 'https://comamosramen.com',
            language: 'es',
            source: 'storm-ext'
        }
    ];
}

/**
 * Gera URLs de embed para provedores de vídeo usando TMDB ID
 * Estes são provedores gratuitos que não requerem execução de plugins CS
 */
export function getEmbedUrls(tmdbId: number, mediaType: 'movie' | 'tv', season?: number, episode?: number) {
    const urls = [];

    if (mediaType === 'tv' && season && episode) {
        urls.push({
            provider: 'vidsrc.to',
            url: `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`
        });
        urls.push({
            provider: 'embed.su',
            url: `https://embed.su/embed/tv/${tmdbId}/${season}/${episode}`
        });
        urls.push({
            provider: 'autoembed.cc',
            url: `https://player.autoembed.cc/embed/tv/${tmdbId}/${season}/${episode}`
        });
        urls.push({
            provider: 'vidsrc.cc',
            url: `https://vidsrc.cc/v2/embed/tv/${tmdbId}/${season}/${episode}`
        });
    } else {
        urls.push({
            provider: 'vidsrc.to',
            url: `https://vidsrc.to/embed/${mediaType}/${tmdbId}`
        });
        urls.push({
            provider: 'embed.su',
            url: `https://embed.su/embed/${mediaType}/${tmdbId}`
        });
        urls.push({
            provider: 'autoembed.cc',
            url: `https://player.autoembed.cc/embed/${mediaType}/${tmdbId}`
        });
        urls.push({
            provider: 'vidsrc.cc',
            url: `https://vidsrc.cc/v2/embed/${mediaType}/${tmdbId}`
        });
    }

    return urls;
}
