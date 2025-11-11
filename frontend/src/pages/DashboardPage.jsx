import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import favoritesAPI from '../services/favorites';
import toast from '../utils/toast';
import ModelGrid from '../components/models/ModelGrid';

const DashboardPage = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await favoritesAPI.getFavorites();
      setFavorites(response.data.favorites || []);
    } catch (err) {
      console.error('Error fetching favorites:', err);
      const errorMessage = err.response?.data?.error?.message || 'Failed to load favorites. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">My Dashboard</h1>
            <p className="text-gray-400 text-sm sm:text-base">
              Welcome back, {user?.name || user?.email || 'User'}! Here are your favorite models.
            </p>
          </div>

          {/* Error State */}
          {error && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-900/20 border border-red-600 rounded-lg p-6 mb-8"
            >
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="font-semibold text-red-500 mb-1">Error Loading Favorites</h3>
                  <p className="text-gray-300">{error}</p>
                  <button
                    onClick={fetchFavorites}
                    className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Empty State */}
          {!loading && !error && favorites.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="text-center py-16"
            >
              <div className="inline-block p-6 bg-gray-900 rounded-full mb-6">
                <svg className="w-16 h-16 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold mb-3">No Favorites Yet</h2>
              <p className="text-gray-400 text-sm sm:text-base mb-6 max-w-md mx-auto px-4">
                Start exploring models and add them to your favorites to see them here.
              </p>
              <Link
                to="/models"
                className="inline-block px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-colors min-h-[44px] text-sm sm:text-base"
              >
                Explore Models
              </Link>
            </motion.div>
          )}

          {/* Favorites Grid */}
          {!error && (
            <div>
              {!loading && favorites.length > 0 && (
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <p className="text-gray-400 text-sm sm:text-base">
                    {favorites.length} {favorites.length === 1 ? 'model' : 'models'} saved
                  </p>
                  <Link
                    to="/models"
                    className="text-pink-500 hover:text-pink-400 font-medium transition-colors text-sm sm:text-base"
                  >
                    Browse More Models →
                  </Link>
                </div>
              )}
              <ModelGrid models={favorites} loading={loading} />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
