'use client';

import Image from 'next/image';
import Link from 'next/link';
import { TMDBContent, getImageUrl } from '@/services/tmdb';
import { PlayIcon, InformationCircleIcon } from '@heroicons/react/24/solid';
import { identificarAudioPorOrigem } from '@/lib/audio-identifier';

interface VideoCardProps {
    item: TMDBContent;
    mediaType?: 'movie' | 'tv';
    variant?: 'poster' | 'backdrop';
}

export default function VideoCard({ item, mediaType = 'tv', variant = 'poster' }: VideoCardProps) {
    const type = item.media_type || mediaType;
    const title = item.title || item.name || 'Sem título';
    const year = item.first_air_date?.split('-')[0] || item.release_date?.split('-')[0];
    const rating = Math.round((item.vote_average || 0) * 10);

    // Identificar tipo de áudio baseado no país de origem
    const audioInfo = identificarAudioPorOrigem(item.origin_country || []);

    if (variant === 'backdrop') {
        return (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-zinc-800 group">
                <Image
                    src={getImageUrl(item.backdrop_path || item.poster_path, 'w780')}
                    alt={title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                {/* Audio Badge */}
                <div className={`absolute top-4 right-4 px-3 py-1.5 ${audioInfo.cor} text-white text-sm font-bold rounded-full flex items-center gap-1.5 shadow-lg`}>
                    <span>{audioInfo.emoji}</span>
                    <span>{audioInfo.tipo}</span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">{title}</h3>

                    <p className="text-sm text-zinc-300 line-clamp-2 mb-4 max-w-2xl">
                        {item.overview || 'Sem descrição disponível.'}
                    </p>

                    <div className="flex items-center gap-3">
                        <Link
                            href={`/watch/${item.id}?type=${type}`}
                            className="flex items-center gap-2 bg-white text-black px-6 py-2 rounded-md font-semibold hover:bg-zinc-200 transition-colors"
                        >
                            <PlayIcon className="w-5 h-5" />
                            Assistir
                        </Link>

                        <Link
                            href={`/watch/${item.id}?type=${type}`}
                            className="flex items-center gap-2 bg-zinc-700/80 text-white px-6 py-2 rounded-md font-semibold hover:bg-zinc-600 transition-colors"
                        >
                            <InformationCircleIcon className="w-5 h-5" />
                            Mais Informações
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Link
            href={`/watch/${item.id}?type=${type}`}
            className="block group"
        >
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-zinc-800 transition-all duration-300 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-purple-500/20">
                <Image
                    src={getImageUrl(item.poster_path, 'w300')}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 128px, (max-width: 1024px) 176px, 208px"
                />

                {/* Audio Badge - Canto superior esquerdo */}
                <div className={`absolute top-2 left-2 px-2 py-1 ${audioInfo.cor} text-white text-xs font-bold rounded flex items-center gap-1 shadow-lg`}>
                    <span>{audioInfo.emoji}</span>
                    <span className="hidden sm:inline">{audioInfo.tipo}</span>
                </div>

                {/* Rating Badge - Canto superior direito */}
                {rating > 0 && (
                    <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-green-400">
                        {rating}%
                    </div>
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <h3 className="text-sm font-bold text-white line-clamp-2">{title}</h3>

                    <div className="flex items-center gap-2 mt-1">
                        {year && (
                            <span className="text-xs text-zinc-400">{year}</span>
                        )}
                        <span className={`text-xs px-1.5 py-0.5 rounded ${audioInfo.cor}`}>
                            {audioInfo.emoji} {audioInfo.tipo}
                        </span>
                    </div>

                    <p className="text-xs text-zinc-300 line-clamp-3 mt-2">
                        {item.overview || 'Sem descrição disponível.'}
                    </p>

                    <button className="mt-3 w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded-md text-sm font-semibold flex items-center justify-center gap-2 transition-colors">
                        <PlayIcon className="w-4 h-4" />
                        Assistir
                    </button>
                </div>
            </div>
        </Link>
    );
}
