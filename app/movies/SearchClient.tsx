'use client';

import { useState } from 'react';
import axios from 'axios';
import { Movie } from './page'; 

const API_KEY = 'e4b827f8'; 

interface MovieDetails extends Movie {
  Plot: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  imdbRating: string;
}

export default function SearchClient({ initialMovies }: { initialMovies: Movie[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [loading, setLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<MovieDetails | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);


  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      const response = await axios.get<{ Search?: Movie[] }>( 
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${searchTerm}`
        );
      
     
      const searchResults = response.data.Search || [];
      
     
      const uniqueMovies = Array.from(
        new Map(searchResults.map((movie: Movie) => [movie.imdbID, movie])).values()
      );

      setMovies(uniqueMovies);

    } catch (error) {
      console.error("Error searching movies:", error);
      setMovies([]);
    }
    setLoading(false);
  };

  const fetchMovieDetails = async (imdbID: string) => {
    try {
      const response = await axios.get(
        `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}`
      );
      setSelectedMovie(response.data);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error fetching movie details:", error);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'https://via.placeholder.com/300x450/1a1a1a/ec4899?text=Sin+Imagen';
  };

  return (
    <>
      {/* Barra de Búsqueda */}
      <form onSubmit={handleSearch} className="mb-8 flex gap-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Busca una película o serie..."
          className="flex-1 p-4 bg-gray-900/50 backdrop-blur border-2 border-pink-900/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 transition-all"
        />
        <button 
          type="submit" 
          className="bg-gradient-to-r from-pink-600 to-rose-600 px-8 py-4 rounded-xl font-bold hover:from-pink-700 hover:to-rose-700 transition-all transform hover:scale-105 shadow-lg shadow-pink-500/50"
        >
          Buscar
        </button>
      </form>

      {/* Galería de Películas */}
      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-pink-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-300">Buscando...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.length > 0 ? (
            movies.map((movie) => (
              <div
                key={movie.imdbID}
                className="group bg-gray-900/50 backdrop-blur rounded-xl overflow-hidden cursor-pointer transform hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/30 transition-all duration-300 border-2 border-transparent hover:border-pink-500"
                onClick={() => fetchMovieDetails(movie.imdbID)}
              >
                <div className="relative overflow-hidden bg-gray-800">
                  <img 
                    src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450/1a1a1a/ec4899?text=Sin+Imagen'} 
                    alt={movie.Title}
                    onError={handleImageError} 
                    className="w-full h-auto object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold truncate text-white group-hover:text-pink-400 transition-colors">
                    {movie.Title}
                  </h3>
                  <p className="text-sm text-gray-400">{movie.Year}</p>
                  <span className="inline-block mt-2 text-xs px-2 py-1 bg-pink-900/50 text-pink-300 rounded-full">
                    {movie.Type}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500 py-20">
              No se encontraron resultados.
            </p>
          )}
        </div>
      )}

      {/* Modal de Detalles */}
      {isModalOpen && selectedMovie && (
        <div 
          className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50" 
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-gradient-to-br from-gray-900 to-pink-950 rounded-2xl max-w-4xl w-full p-8 relative border-2 border-pink-800 shadow-2xl shadow-pink-500/20 max-h-[90vh] overflow-y-auto" 
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setIsModalOpen(false)} 
              className="absolute top-6 right-6 text-gray-400 hover:text-pink-500 transition-colors text-3xl font-bold"
            >
              ×
            </button>
            
            <div className="flex flex-col md:flex-row gap-8">
              <div className="md:w-1/3 flex-shrink-0">
                <img 
                  src={selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : 'https://via.placeholder.com/300x450/1a1a1a/ec4899?text=Sin+Imagen'} 
                  alt={selectedMovie.Title}
                  onError={handleImageError} 
                  className="w-full rounded-xl shadow-2xl border-2 border-pink-800"
                />
              </div>
              
              <div className="flex-1">
                <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent">
                  {selectedMovie.Title}
                </h2>
                <div className="flex items-center gap-4 mb-4 flex-wrap">
                  <span className="px-3 py-1 bg-pink-900/50 text-pink-300 rounded-full text-sm font-semibold">
                    {selectedMovie.Year}
                  </span>
                  <span className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm">
                    {selectedMovie.Rated}
                  </span>
                  <span className="text-gray-400 text-sm">{selectedMovie.Runtime}</span>
                </div>
                
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-2xl font-bold text-yellow-400">
                    ⭐ {selectedMovie.imdbRating}
                  </span>
                  <span className="text-gray-400">/10</span>
                </div>
                
                <div className="mb-6">
                  <span className="text-pink-400 font-semibold">{selectedMovie.Genre}</span>
                </div>
                
                <p className="text-gray-300 leading-relaxed mb-6">{selectedMovie.Plot}</p>
                
                <div className="space-y-3 text-sm">
                  <p className="text-gray-400">
                    <span className="text-pink-400 font-semibold">Director:</span> {selectedMovie.Director}
                  </p>
                  <p className="text-gray-400">
                    <span className="text-pink-400 font-semibold">Actores:</span> {selectedMovie.Actors}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}