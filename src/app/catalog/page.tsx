import {
    fetchKoreanDramas,
    fetchJapaneseDramas,
    fetchChineseDramas,
    fetchPopular,
    fetchByGenre,
    fetchFullCatalog,
    TMDBContent
} from '@/services/tmdb';
import VideoCard from '@/components/VideoCard';

interface CatalogPageProps {
    searchParams: Promise<{ category?: string; genre?: string; page?: string }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
    const resolvedSearchParams = await searchParams;
    const category = resolvedSearchParams.category || 'all';
    const genre = resolvedSearchParams.genre;
    const page = parseInt(resolvedSearchParams.page || '1');

    let items: TMDBContent[] = [];
    let title = 'Catálogo Completo';

    // Buscar por categoria
    switch (category) {
        case 'movies':
            const moviesData = await fetchPopular('movie', page);
            items = moviesData.results;
            title = '🎬 Filmes';
            break;

        case 'series':
            const seriesData = await fetchPopular('tv', page);
            items = seriesData.results;
            title = '📺 Séries';
            break;

        case 'doramas':
            const [korean, japanese, chinese] = await Promise.all([
                fetchKoreanDramas(page),
                fetchJapaneseDramas(page),
                fetchChineseDramas(page)
            ]);
            items = [...korean.results, ...japanese.results, ...chinese.results]
                .reduce((acc, item) => {
                    if (!acc.find(i => i.id === item.id)) {
                        acc.push({ ...item, media_type: 'tv' });
                    }
                    return acc;
                }, [] as TMDBContent[])
                .sort((a, b) => b.vote_average - a.vote_average);
            title = '🌸 Doramas';
            break;

        case 'anime':
            const animeData = await fetchByGenre('animacao', 'tv', page);
            items = animeData.results;
            title = '⛩️ Animes';
            break;

        default:
            // Catálogo completo
            const fullCatalog = await fetchFullCatalog(page);
            items = fullCatalog.results;
            title = '📚 Catálogo Completo';
    }

    // Se tiver gênero específico, filtrar
    if (genre) {
        const genreMovies = await fetchByGenre(genre, 'movie', page);
        const genreTv = await fetchByGenre(genre, 'tv', page);
        items = [...genreMovies.results, ...genreTv.results]
            .sort((a, b) => b.vote_average - a.vote_average);
    }

    const categoryButtons = [
        { category: 'all', label: 'Todos', emoji: '📚' },
        { category: 'movies', label: 'Filmes', emoji: '🎬' },
        { category: 'series', label: 'Séries', emoji: '📺' },
        { category: 'doramas', label: 'Doramas', emoji: '🌸' },
        { category: 'anime', label: 'Animes', emoji: '⛩️' },
    ];

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{title}</h1>
                <p className="text-zinc-400">
                    Explore todo o catálogo de filmes, séries, doramas e animes
                </p>
            </div>

            {/* Filters */}
            <div className="flex gap-3 mb-8 flex-wrap">
                {categoryButtons.map((btn) => (
                    <a
                        key={btn.category}
                        href={`/catalog?category=${btn.category}`}
                        className={`px-5 py-2.5 rounded-full font-medium transition-all ${category === btn.category
                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                            }`}
                    >
                        {btn.emoji} {btn.label}
                    </a>
                ))}
            </div>

            {/* Grid de Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {items.map((item) => (
                    <VideoCard
                        key={`${item.media_type}-${item.id}`}
                        item={item}
                        mediaType={item.media_type as 'movie' | 'tv' || 'movie'}
                    />
                ))}
            </div>

            {/* Empty State */}
            {items.length === 0 && (
                <div className="text-center py-20">
                    <p className="text-xl text-zinc-400">Nenhum conteúdo encontrado</p>
                </div>
            )}

            {/* Pagination */}
            <div className="flex justify-center gap-4 mt-12">
                {page > 1 && (
                    <a
                        href={`/catalog?category=${category}&page=${page - 1}`}
                        className="px-6 py-3 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
                    >
                        ← Anterior
                    </a>
                )}
                <span className="px-6 py-3 bg-purple-600/20 text-purple-400 rounded-lg">
                    Página {page}
                </span>
                <a
                    href={`/catalog?category=${category}&page=${page + 1}`}
                    className="px-6 py-3 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
                >
                    Próxima →
                </a>
            </div>
        </div>
    );
}
