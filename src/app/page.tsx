import {
  fetchTrending,
  fetchKoreanDramas,
  fetchJapaneseDramas,
  fetchChineseDramas,
  fetchPopular,
  fetchByGenre,
  fetchTopRated,
  fetchNowPlaying
} from '@/services/tmdb';
import HeroBanner from '@/components/HeroBanner';
import Carousel from '@/components/Carousel';

export default async function Home() {
  // Buscar dados do TMDB - catálogo completo
  const [
    trending,
    popularMovies,
    popularTV,
    koreanDramas,
    japaneseDramas,
    chineseDramas,
    comedyMovies,
    horrorMovies,
    actionMovies,
    animationTV,
    dramaMovies,
    topRatedMovies,
    nowPlaying
  ] = await Promise.all([
    fetchTrending('all', 'week'),
    fetchPopular('movie'),
    fetchPopular('tv'),
    fetchKoreanDramas(),
    fetchJapaneseDramas(),
    fetchChineseDramas(),
    fetchByGenre('comedia', 'movie'),
    fetchByGenre('terror', 'movie'),
    fetchByGenre('acao', 'movie'),
    fetchByGenre('animacao', 'tv'),
    fetchByGenre('drama', 'movie'),
    fetchTopRated('movie'),
    fetchNowPlaying()
  ]);

  // Selecionar item destaque (primeiro trending com backdrop)
  const featuredItem = trending.results.find(item => item.backdrop_path) || trending.results[0];

  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      {featuredItem && (
        <HeroBanner item={featuredItem} />
      )}

      {/* Conteúdo Principal com sobreposição negativa */}
      <div className="-mt-24 relative z-10">
        {/* Em Alta */}
        <Carousel
          title="🔥 Em Alta Esta Semana"
          items={trending.results}
        />

        {/* Filmes em Cartaz */}
        <Carousel
          title="🎬 Em Cartaz nos Cinemas"
          items={nowPlaying.results}
          mediaType="movie"
        />

        {/* Filmes Populares */}
        <Carousel
          title="🍿 Filmes Populares"
          items={popularMovies.results}
          mediaType="movie"
        />

        {/* Séries Populares */}
        <Carousel
          title="📺 Séries em Alta"
          items={popularTV.results}
          mediaType="tv"
        />

        {/* Melhores Avaliados */}
        <Carousel
          title="⭐ Melhores Avaliados"
          items={topRatedMovies.results}
          mediaType="movie"
        />

        {/* Ação */}
        <Carousel
          title="💥 Ação"
          items={actionMovies.results}
          mediaType="movie"
        />

        {/* Comédia */}
        <Carousel
          title="😂 Comédia"
          items={comedyMovies.results}
          mediaType="movie"
        />

        {/* Terror */}
        <Carousel
          title="👻 Terror"
          items={horrorMovies.results}
          mediaType="movie"
        />

        {/* Drama */}
        <Carousel
          title="🎭 Drama"
          items={dramaMovies.results}
          mediaType="movie"
        />

        {/* Animação */}
        <Carousel
          title="🎨 Animação"
          items={animationTV.results}
          mediaType="tv"
        />

        {/* Doramas Coreanos */}
        <Carousel
          title="🇰🇷 Doramas Coreanos"
          items={koreanDramas.results}
          mediaType="tv"
        />

        {/* Doramas Japoneses */}
        <Carousel
          title="🇯🇵 Doramas Japoneses"
          items={japaneseDramas.results}
          mediaType="tv"
        />

        {/* Doramas Chineses */}
        <Carousel
          title="🇨🇳 Doramas Chineses"
          items={chineseDramas.results}
          mediaType="tv"
        />
      </div>
    </div>
  );
}
