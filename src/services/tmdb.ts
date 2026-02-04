const TMDB_API_KEY = '4ba96d0b4ac61abdda626a8c9f3f89bb';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

// IDs dos gêneros no TMDB
export const GENRES = {
  // Filmes
  movie: {
    aventura: 12,
    terror: 27,
    drama: 18,
    comedia: 35,
    animacao: 16,
    acao: 28,
    ficcao: 878,
    romance: 10749,
    suspense: 53,
    documentario: 99,
  },
  // Séries
  tv: {
    aventura: 10759, // Action & Adventure
    terror: 9648, // Mystery (mais próximo)
    drama: 18,
    comedia: 35,
    animacao: 16,
    acao: 10759,
    ficcao: 10765,
    romance: 10749,
    documentario: 99,
    kids: 10762,
  }
};

export const GENRE_LABELS: Record<string, { name: string; emoji: string }> = {
  aventura: { name: 'Aventura', emoji: '🗺️' },
  terror: { name: 'Terror', emoji: '👻' },
  drama: { name: 'Drama', emoji: '🎭' },
  comedia: { name: 'Comédia', emoji: '😂' },
  animacao: { name: 'Animação', emoji: '🎨' },
  acao: { name: 'Ação', emoji: '💥' },
  ficcao: { name: 'Ficção Científica', emoji: '🚀' },
  romance: { name: 'Romance', emoji: '💕' },
  suspense: { name: 'Suspense', emoji: '🔍' },
  documentario: { name: 'Documentário', emoji: '📹' },
  kids: { name: 'Infantil', emoji: '🧸' },
};

export interface TMDBContent {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  first_air_date?: string;
  release_date?: string;
  media_type?: string;
  origin_country?: string[];
  genre_ids?: number[];
}

export interface TMDBResponse {
  page: number;
  results: TMDBContent[];
  total_pages: number;
  total_results: number;
}

// Buscar por gênero
export async function fetchByGenre(
  genreKey: string,
  mediaType: 'movie' | 'tv' = 'movie',
  page: number = 1
): Promise<TMDBResponse> {
  const genresForType = GENRES[mediaType] as Record<string, number>;
  const genreId = genresForType[genreKey];
  if (!genreId) {
    return { page: 1, results: [], total_pages: 0, total_results: 0 };
  }

  const response = await fetch(
    `${TMDB_BASE_URL}/discover/${mediaType}?api_key=${TMDB_API_KEY}&language=pt-BR&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`
  );
  const data = await response.json();

  // Adicionar media_type aos resultados
  data.results = data.results.map((item: TMDBContent) => ({
    ...item,
    media_type: mediaType
  }));

  return data;
}

// Buscar filmes por gênero
export async function fetchMoviesByGenre(genreKey: string, page: number = 1): Promise<TMDBResponse> {
  return fetchByGenre(genreKey, 'movie', page);
}

// Buscar séries por gênero
export async function fetchTVByGenre(genreKey: string, page: number = 1): Promise<TMDBResponse> {
  return fetchByGenre(genreKey, 'tv', page);
}

// Buscar doramas de um país específico (KR, JP, CN) - EXCLUINDO ANIMES
export async function fetchDoramas(country: 'KR' | 'JP' | 'CN', page: number = 1): Promise<TMDBResponse> {
  // Gênero 16 = Animação - Excluímos para não mostrar animes
  const response = await fetch(
    `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&language=pt-BR&with_origin_country=${country}&without_genres=16&sort_by=popularity.desc&page=${page}`
  );
  const data = await response.json();

  // Filtrar também por genre_ids para garantir que não passe nenhum anime
  data.results = data.results.filter((item: TMDBContent) => {
    const genreIds = item.genre_ids || [];
    // Excluir se tiver gênero de animação (16)
    return !genreIds.includes(16);
  });

  return data;
}

// Buscar doramas coreanos
export async function fetchKoreanDramas(page: number = 1): Promise<TMDBResponse> {
  return fetchDoramas('KR', page);
}

// Buscar doramas japoneses
export async function fetchJapaneseDramas(page: number = 1): Promise<TMDBResponse> {
  return fetchDoramas('JP', page);
}

// Buscar doramas chineses
export async function fetchChineseDramas(page: number = 1): Promise<TMDBResponse> {
  return fetchDoramas('CN', page);
}

// Buscar conteúdo em alta
export async function fetchTrending(mediaType: 'all' | 'movie' | 'tv' = 'all', timeWindow: 'day' | 'week' = 'week'): Promise<TMDBResponse> {
  const response = await fetch(
    `${TMDB_BASE_URL}/trending/${mediaType}/${timeWindow}?api_key=${TMDB_API_KEY}&language=pt-BR`
  );
  return response.json();
}

// Buscar conteúdo popular
export async function fetchPopular(mediaType: 'movie' | 'tv' = 'tv', page: number = 1): Promise<TMDBResponse> {
  const response = await fetch(
    `${TMDB_BASE_URL}/${mediaType}/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=${page}`
  );
  const data = await response.json();

  // Adicionar media_type aos resultados
  data.results = data.results.map((item: TMDBContent) => ({
    ...item,
    media_type: mediaType
  }));

  return data;
}

// Buscar filmes em cartaz
export async function fetchNowPlaying(page: number = 1): Promise<TMDBResponse> {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&language=pt-BR&page=${page}`
  );
  const data = await response.json();
  data.results = data.results.map((item: TMDBContent) => ({
    ...item,
    media_type: 'movie'
  }));
  return data;
}

// Buscar filmes mais bem avaliados
export async function fetchTopRated(mediaType: 'movie' | 'tv' = 'movie', page: number = 1): Promise<TMDBResponse> {
  const response = await fetch(
    `${TMDB_BASE_URL}/${mediaType}/top_rated?api_key=${TMDB_API_KEY}&language=pt-BR&page=${page}`
  );
  const data = await response.json();
  data.results = data.results.map((item: TMDBContent) => ({
    ...item,
    media_type: mediaType
  }));
  return data;
}

// Buscar lançamentos
export async function fetchUpcoming(page: number = 1): Promise<TMDBResponse> {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}&language=pt-BR&page=${page}`
  );
  const data = await response.json();
  data.results = data.results.map((item: TMDBContent) => ({
    ...item,
    media_type: 'movie'
  }));
  return data;
}

// Buscar detalhes de um conteúdo
export async function fetchDetails(id: number, mediaType: 'movie' | 'tv'): Promise<TMDBContent & { genres?: { id: number; name: string }[], number_of_seasons?: number }> {
  const response = await fetch(
    `${TMDB_BASE_URL}/${mediaType}/${id}?api_key=${TMDB_API_KEY}&language=pt-BR`
  );
  return response.json();
}

// Busca em tempo real - TODO CATÁLOGO
export async function searchContent(query: string, page: number = 1): Promise<TMDBResponse> {
  const response = await fetch(
    `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&language=pt-BR&query=${encodeURIComponent(query)}&page=${page}&include_adult=false`
  );
  return response.json();
}

// Buscar episódios de uma série
export async function fetchSeasonEpisodes(tvId: number, seasonNumber: number): Promise<{
  episodes: Array<{
    id: number;
    name: string;
    overview: string;
    episode_number: number;
    still_path: string | null;
  }>;
}> {
  const response = await fetch(
    `${TMDB_BASE_URL}/tv/${tvId}/season/${seasonNumber}?api_key=${TMDB_API_KEY}&language=pt-BR`
  );
  return response.json();
}

// Gerar URL de imagem
export function getImageUrl(path: string | null, size: 'w200' | 'w300' | 'w500' | 'w780' | 'original' = 'w500'): string {
  if (!path) return '/placeholder.svg';
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

// Buscar todos os doramas asiáticos populares
export async function fetchAllAsianDramas(page: number = 1): Promise<TMDBResponse> {
  const [korean, japanese, chinese] = await Promise.all([
    fetchDoramas('KR', page),
    fetchDoramas('JP', page),
    fetchDoramas('CN', page)
  ]);

  // Combinar e ordenar por popularidade
  const allResults = [...korean.results, ...japanese.results, ...chinese.results]
    .sort((a, b) => b.vote_average - a.vote_average)
    .slice(0, 20);

  return {
    page,
    results: allResults,
    total_pages: Math.max(korean.total_pages, japanese.total_pages, chinese.total_pages),
    total_results: korean.total_results + japanese.total_results + chinese.total_results
  };
}

// Buscar catálogo completo (filmes + séries populares)
export async function fetchFullCatalog(page: number = 1): Promise<TMDBResponse> {
  const [movies, tv] = await Promise.all([
    fetchPopular('movie', page),
    fetchPopular('tv', page)
  ]);

  const allResults = [...movies.results, ...tv.results]
    .sort((a, b) => b.vote_average - a.vote_average);

  return {
    page,
    results: allResults,
    total_pages: Math.max(movies.total_pages, tv.total_pages),
    total_results: movies.total_results + tv.total_results
  };
}

// Descobrir conteúdo por múltiplos gêneros
export async function discoverContent(
  mediaType: 'movie' | 'tv',
  options: {
    genreId?: number;
    year?: number;
    sortBy?: string;
    page?: number;
  } = {}
): Promise<TMDBResponse> {
  const params = new URLSearchParams({
    api_key: TMDB_API_KEY,
    language: 'pt-BR',
    sort_by: options.sortBy || 'popularity.desc',
    page: String(options.page || 1),
  });

  if (options.genreId) params.append('with_genres', String(options.genreId));
  if (options.year) params.append('primary_release_year', String(options.year));

  const response = await fetch(
    `${TMDB_BASE_URL}/discover/${mediaType}?${params.toString()}`
  );
  const data = await response.json();

  data.results = data.results.map((item: TMDBContent) => ({
    ...item,
    media_type: mediaType
  }));

  return data;
}
