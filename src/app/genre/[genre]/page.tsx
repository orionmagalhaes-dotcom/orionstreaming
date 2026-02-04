import { fetchByGenre, GENRE_LABELS, TMDBContent } from '@/services/tmdb';
import VideoCard from '@/components/VideoCard';
import { notFound } from 'next/navigation';

interface GenrePageProps {
    params: Promise<{ genre: string }>;
    searchParams: Promise<{ page?: string; type?: string }>;
}

export default async function GenrePage({ params, searchParams }: GenrePageProps) {
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;

    const genre = resolvedParams.genre;
    const page = parseInt(resolvedSearchParams.page || '1');
    const mediaType = (resolvedSearchParams.type || 'movie') as 'movie' | 'tv';

    // Verificar se o gênero existe
    const genreInfo = GENRE_LABELS[genre];
    if (!genreInfo) {
        notFound();
    }

    // Buscar conteúdo do gênero (filmes e séries)
    const [movies, series] = await Promise.all([
        fetchByGenre(genre, 'movie', page),
        fetchByGenre(genre, 'tv', page)
    ]);

    // Combinar resultados
    const allItems = mediaType === 'movie'
        ? movies.results
        : mediaType === 'tv'
            ? series.results
            : [...movies.results, ...series.results].sort((a, b) => b.vote_average - a.vote_average);

    const typeFilters = [
        { type: 'all', label: 'Todos' },
        { type: 'movie', label: 'Filmes' },
        { type: 'tv', label: 'Séries' },
    ];

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                    {genreInfo.emoji} {genreInfo.name}
                </h1>
                <p className="text-zinc-400">
                    Explore nossa coleção de {genreInfo.name.toLowerCase()}
                </p>
            </div>

            {/* Filtros de tipo */}
            <div className="flex gap-3 mb-8 flex-wrap">
                {typeFilters.map((filter) => (
                    <a
                        key={filter.type}
                        href={`/genre/${genre}?type=${filter.type}&page=1`}
                        className={`px-5 py-2.5 rounded-full font-medium transition-all ${(resolvedSearchParams.type || 'movie') === filter.type
                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                            }`}
                    >
                        {filter.label}
                    </a>
                ))}
            </div>

            {/* Grid de Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {allItems.map((item: TMDBContent) => (
                    <VideoCard
                        key={`${item.media_type || mediaType}-${item.id}`}
                        item={item}
                        mediaType={item.media_type as 'movie' | 'tv' || mediaType}
                    />
                ))}
            </div>

            {/* Empty State */}
            {allItems.length === 0 && (
                <div className="text-center py-20">
                    <p className="text-xl text-zinc-400">Nenhum conteúdo encontrado</p>
                </div>
            )}

            {/* Pagination */}
            <div className="flex justify-center gap-4 mt-12">
                {page > 1 && (
                    <a
                        href={`/genre/${genre}?type=${mediaType}&page=${page - 1}`}
                        className="px-6 py-3 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
                    >
                        ← Anterior
                    </a>
                )}
                <span className="px-6 py-3 bg-purple-600/20 text-purple-400 rounded-lg">
                    Página {page}
                </span>
                <a
                    href={`/genre/${genre}?type=${mediaType}&page=${page + 1}`}
                    className="px-6 py-3 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
                >
                    Próxima →
                </a>
            </div>
        </div>
    );
}
