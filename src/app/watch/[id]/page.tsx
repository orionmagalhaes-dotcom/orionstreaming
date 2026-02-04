import { Suspense } from 'react';
import { fetchDetails, fetchSeasonEpisodes, getImageUrl } from '@/services/tmdb';
import WatchClient from './WatchClient';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon, PlayIcon } from '@heroicons/react/24/solid';

interface WatchPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ type?: string; season?: string; episode?: string }>;
}

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;

    const id = parseInt(resolvedParams.id);
    const mediaType = (resolvedSearchParams.type || 'tv') as 'movie' | 'tv';
    const season = parseInt(resolvedSearchParams.season || '1');
    const episode = parseInt(resolvedSearchParams.episode || '1');

    // Buscar detalhes do conteúdo
    const details = await fetchDetails(id, mediaType);
    const title = details.title || details.name || 'Sem título';
    const totalSeasons = details.number_of_seasons || 1;

    // Buscar episódios se for série
    let episodes: Array<{
        id: number;
        name: string;
        overview: string;
        episode_number: number;
        still_path: string | null;
    }> = [];

    if (mediaType === 'tv') {
        try {
            const seasonData = await fetchSeasonEpisodes(id, season);
            episodes = seasonData.episodes || [];
        } catch (error) {
            console.error('Erro ao buscar episódios:', error);
        }
    }

    return (
        <div className="min-h-screen bg-black pt-16">
            {/* Back Button */}
            <Link
                href="/"
                className="fixed top-20 left-4 z-50 flex items-center gap-2 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full hover:bg-black/90 transition-colors"
            >
                <ArrowLeftIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Voltar</span>
            </Link>

            {/* Video Player - Client Component */}
            <section className="relative w-full aspect-video max-h-[75vh]">
                <Suspense fallback={
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                }>
                    <WatchClient
                        tmdbId={id}
                        mediaType={mediaType}
                        season={season}
                        episode={episode}
                        title={title}
                    />
                </Suspense>
            </section>

            {/* Content Info */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Poster */}
                    <div className="flex-shrink-0 w-48 md:w-64 mx-auto md:mx-0">
                        <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-2xl">
                            <Image
                                src={getImageUrl(details.poster_path, 'w500')}
                                alt={title}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 192px, 256px"
                            />
                        </div>
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{title}</h1>

                        <div className="flex items-center gap-4 mb-4 flex-wrap">
                            {details.vote_average > 0 && (
                                <span className="flex items-center gap-1 text-green-400 font-medium">
                                    <span className="text-yellow-400">★</span>
                                    {details.vote_average.toFixed(1)}/10
                                </span>
                            )}
                            <span className="text-zinc-400">
                                {details.first_air_date?.split('-')[0] || details.release_date?.split('-')[0]}
                            </span>
                            {details.genres && (
                                <div className="flex gap-2 flex-wrap">
                                    {details.genres.slice(0, 3).map((genre) => (
                                        <span
                                            key={genre.id}
                                            className="px-3 py-1 bg-purple-600/30 text-purple-300 text-sm rounded-full"
                                        >
                                            {genre.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <p className="text-zinc-300 text-lg leading-relaxed mb-6 max-w-3xl">
                            {details.overview || 'Sem descrição disponível.'}
                        </p>

                        {/* Season Selector */}
                        {mediaType === 'tv' && totalSeasons > 1 && (
                            <div className="mb-6">
                                <label className="text-zinc-400 text-sm mb-2 block">Temporada</label>
                                <div className="flex gap-2 flex-wrap">
                                    {Array.from({ length: totalSeasons }, (_, i) => i + 1).map((s) => (
                                        <Link
                                            key={s}
                                            href={`/watch/${id}?type=tv&season=${s}&episode=1`}
                                            className={`px-4 py-2 rounded-lg font-medium transition-all ${s === season
                                                    ? 'bg-purple-600 text-white'
                                                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                                                }`}
                                        >
                                            T{s}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Current Episode Info */}
                        {mediaType === 'tv' && (
                            <div className="bg-zinc-900/50 rounded-xl p-4 mb-6">
                                <p className="text-purple-400 font-medium">
                                    Assistindo: Temporada {season}, Episódio {episode}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Episode List */}
                {mediaType === 'tv' && episodes.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold text-white mb-6">
                            Temporada {season} - Episódios
                        </h2>

                        <div className="grid gap-4">
                            {episodes.map((ep) => (
                                <Link
                                    key={ep.id}
                                    href={`/watch/${id}?type=tv&season=${season}&episode=${ep.episode_number}`}
                                    className={`flex gap-4 p-4 rounded-xl transition-all ${ep.episode_number === episode
                                        ? 'bg-purple-600/30 border border-purple-500'
                                        : 'bg-zinc-900/50 hover:bg-zinc-800/70'
                                        }`}
                                >
                                    {/* Episode Thumbnail */}
                                    <div className="relative w-40 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                                        {ep.still_path ? (
                                            <Image
                                                src={getImageUrl(ep.still_path, 'w300')}
                                                alt={ep.name}
                                                fill
                                                className="object-cover"
                                                sizes="160px"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <PlayIcon className="w-8 h-8 text-zinc-600" />
                                            </div>
                                        )}

                                        {ep.episode_number === episode && (
                                            <div className="absolute inset-0 bg-purple-600/40 flex items-center justify-center">
                                                <span className="text-white font-bold text-sm">Assistindo</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Episode Info */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-white">
                                            {ep.episode_number}. {ep.name}
                                        </h3>
                                        <p className="text-sm text-zinc-400 line-clamp-2 mt-1">
                                            {ep.overview || 'Sem descrição'}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
