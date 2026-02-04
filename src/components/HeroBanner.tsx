'use client';

import Image from 'next/image';
import Link from 'next/link';
import { TMDBContent, getImageUrl } from '@/services/tmdb';
import { PlayIcon, InformationCircleIcon } from '@heroicons/react/24/solid';

interface HeroBannerProps {
    item: TMDBContent;
    mediaType?: 'movie' | 'tv';
}

export default function HeroBanner({ item, mediaType = 'tv' }: HeroBannerProps) {
    const type = item.media_type || mediaType;
    const title = item.title || item.name || 'Sem título';
    const year = item.first_air_date?.split('-')[0] || item.release_date?.split('-')[0];

    return (
        <section className="relative w-full h-[70vh] md:h-[85vh] overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0">
                <Image
                    src={getImageUrl(item.backdrop_path, 'original')}
                    alt={title}
                    fill
                    className="object-cover object-center"
                    priority
                    sizes="100vw"
                />
                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-black/30" />
            </div>

            {/* Content */}
            <div className="relative h-full flex items-end pb-16 md:pb-24 px-4 md:px-12 max-w-7xl mx-auto">
                <div className="max-w-2xl">
                    {/* Badge */}
                    <div className="flex items-center gap-3 mb-4">
                        <span className="px-3 py-1 bg-purple-600 text-white text-xs font-bold rounded-full uppercase tracking-wide">
                            Destaque
                        </span>
                        {year && (
                            <span className="text-zinc-400 text-sm">{year}</span>
                        )}
                        {item.vote_average > 0 && (
                            <span className="flex items-center gap-1 text-green-400 text-sm font-medium">
                                <span className="text-yellow-400">★</span>
                                {item.vote_average.toFixed(1)}
                            </span>
                        )}
                    </div>

                    {/* Title */}
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
                        {title}
                    </h1>

                    {/* Overview */}
                    <p className="text-base md:text-lg text-zinc-300 mb-6 line-clamp-3 md:line-clamp-4">
                        {item.overview || 'Sem descrição disponível.'}
                    </p>

                    {/* Buttons */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <Link
                            href={`/watch/${item.id}?type=${type}`}
                            className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded-lg font-bold text-lg hover:bg-zinc-200 transition-all transform hover:scale-105 shadow-lg"
                        >
                            <PlayIcon className="w-6 h-6" />
                            Assistir
                        </Link>

                        <Link
                            href={`/watch/${item.id}?type=${type}`}
                            className="flex items-center gap-2 bg-zinc-700/80 backdrop-blur-sm text-white px-8 py-3 rounded-lg font-semibold hover:bg-zinc-600 transition-all"
                        >
                            <InformationCircleIcon className="w-6 h-6" />
                            Mais Informações
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
