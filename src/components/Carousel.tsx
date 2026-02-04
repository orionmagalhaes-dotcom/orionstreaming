'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { TMDBContent, getImageUrl } from '@/services/tmdb';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';

interface CarouselProps {
    title: string;
    items: TMDBContent[];
    mediaType?: 'movie' | 'tv';
}

export default function Carousel({ title, items, mediaType = 'tv' }: CarouselProps) {
    const carouselRef = useRef<HTMLDivElement>(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(true);

    const checkArrows = () => {
        if (carouselRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
            setShowLeftArrow(scrollLeft > 0);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    useEffect(() => {
        checkArrows();
        const carousel = carouselRef.current;
        if (carousel) {
            carousel.addEventListener('scroll', checkArrows);
            return () => carousel.removeEventListener('scroll', checkArrows);
        }
    }, [items]);

    const scroll = (direction: 'left' | 'right') => {
        if (carouselRef.current) {
            const scrollAmount = carouselRef.current.clientWidth * 0.8;
            carouselRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    if (!items || items.length === 0) return null;

    return (
        <section className="mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-4 px-4 md:px-12">
                {title}
            </h2>

            <div className="relative group">
                {/* Left Arrow */}
                {showLeftArrow && (
                    <button
                        onClick={() => scroll('left')}
                        className="absolute left-0 top-0 bottom-0 z-10 w-12 md:w-16 bg-gradient-to-r from-black/80 to-transparent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        aria-label="Rolar para esquerda"
                    >
                        <ChevronLeftIcon className="w-8 h-8 text-white" />
                    </button>
                )}

                {/* Carousel */}
                <div
                    ref={carouselRef}
                    className="flex gap-2 md:gap-4 overflow-x-auto scrollbar-hide px-4 md:px-12 pb-4 scroll-smooth"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {items.map((item) => (
                        <Link
                            key={item.id}
                            href={`/watch/${item.id}?type=${item.media_type || mediaType}`}
                            className="flex-shrink-0 w-32 md:w-44 lg:w-52 group/card"
                        >
                            <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-zinc-800 transition-transform duration-300 group-hover/card:scale-105 group-hover/card:z-10">
                                <Image
                                    src={getImageUrl(item.poster_path, 'w300')}
                                    alt={item.title || item.name || 'Poster'}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 128px, (max-width: 1024px) 176px, 208px"
                                />

                                {/* Hover Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-3">
                                        <h3 className="text-sm font-semibold text-white line-clamp-2">
                                            {item.title || item.name}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-green-400 font-medium">
                                                {Math.round((item.vote_average || 0) * 10)}% Match
                                            </span>
                                            <span className="text-xs text-zinc-400">
                                                {item.first_air_date?.split('-')[0] || item.release_date?.split('-')[0]}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Right Arrow */}
                {showRightArrow && (
                    <button
                        onClick={() => scroll('right')}
                        className="absolute right-0 top-0 bottom-0 z-10 w-12 md:w-16 bg-gradient-to-l from-black/80 to-transparent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        aria-label="Rolar para direita"
                    >
                        <ChevronRightIcon className="w-8 h-8 text-white" />
                    </button>
                )}
            </div>
        </section>
    );
}
