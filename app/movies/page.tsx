import axios from 'axios';
import SearchClient from './SearchClient'; 

const API_KEY = 'e4b827f8';

export interface Movie {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

async function getInitialMovies(): Promise<Movie[]> {
  try {
    
      const response = await axios.get(`https://www.omdbapi.com/?apikey=${API_KEY}&s=star wars&page=1`);
    
    return response.data.Search || [];
  } catch (error) {
    console.error("Error fetching initial movies:", error);
    return [];
  }
}

export default async function MoviesPage() {
  const initialMovies = await getInitialMovies();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-900 via-black to-pink-950 text-white p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 bg-clip-text text-transparent drop-shadow-lg">
            🎬 YudiMovies
          </h1>
          <p className="text-gray-300 mt-2 text-lg">
            Explora películas y series populares
          </p>
        </header>

        <SearchClient initialMovies={initialMovies} />
      </div>
    </div>
  );
}