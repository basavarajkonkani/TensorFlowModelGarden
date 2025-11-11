import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import favoritesAPI from '../services/favorites';
import toast from '../utils/toast';
import ModelDemo from '../components/models/ModelDemo';
import LoadingButton from '../components/common/LoadingButton';

const ModelDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    fetchModelDetails();
    if (user) {
      checkIfFavorite();
    }
  }, [id, user]);

  const fetchModelDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/api/models/${id}`);
      setModel(response.data.data.model);
    } catch (err) {
      console.error('Error fetching model details:', err);
      if (err.response?.status === 404) {
        setError('Model not found');
      } else {
        setError('Failed to load model details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const checkIfFavorite = async () => {
    try {
      const isFav = await favoritesAPI.isFavorite(id);
      setIsFavorite(isFav);
    } catch (err) {
      console.error('Error checking favorites:', err);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setFavoriteLoading(true);
      if (isFavorite) {
        await favoritesAPI.removeFavorite(id);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await favoritesAPI.addFavorite(id);
        setIsFavorite(true);
        toast.success('Added to favorites');
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      const errorMessage = err.response?.data?.error?.message || 'Failed to update favorites. Please try again.';
      toast.error(errorMessage);
    } finally {
      setFavoriteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-800 rounded w-1/4 mb-8"></div>
            <div className="h-64 bg-gray-800 rounded mb-8"></div>
            <div className="h-4 bg-gray-800 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-800 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <h1 className="text-4xl font-bold mb-4 text-red-500">Error</h1>
            <p className="text-gray-400 mb-8">{error}</p>
            <Link
              to="/models"
              className="inline-block px-6 py-3 bg-pink-600 hover:bg-pink-700 rounded-lg transition-colors"
            >
              Back to Models
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  if (!model) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Breadcrumb */}
          <div className="mb-6 text-sm text-gray-400">
            <Link to="/" className="hover:text-pink-500 transition-colors">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/models" className="hover:text-pink-500 transition-colors">Models</Link>
            <span className="mx-2">/</span>
            <span className="text-white">{model.name}</span>
          </div>

          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 break-words">{model.name}</h1>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="px-3 py-1 bg-pink-600/20 text-pink-500 rounded-full text-xs sm:text-sm font-medium">
                    {model.category}
                  </span>
                  <span className="text-gray-400 text-xs sm:text-sm">{model.framework}</span>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                {user && (
                  <LoadingButton
                    onClick={handleToggleFavorite}
                    loading={favoriteLoading}
                    variant={isFavorite ? 'primary' : 'secondary'}
                    className="px-4 sm:px-6 py-3 min-h-[44px] text-sm sm:text-base w-full sm:w-auto"
                  >
                    {isFavorite ? '★ Favorited' : '☆ Add to Favorites'}
                  </LoadingButton>
                )}
                {!user && (
                  <Link
                    to="/login"
                    className="px-4 sm:px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white border border-pink-600 rounded-lg font-medium transition-all min-h-[44px] text-sm sm:text-base text-center w-full sm:w-auto"
                  >
                    Login to Favorite
                  </Link>
                )}
              </div>
            </div>

            {/* Tags */}
            {model.tags && model.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {model.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Architecture Image with lazy loading */}
          {model.architecture_image && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <img
                src={model.architecture_image}
                alt={`${model.name} architecture`}
                className="w-full rounded-lg border border-gray-800"
                loading="lazy"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </motion.div>
          )}

          {/* Description */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-6 sm:mb-8"
          >
            <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Description</h2>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {model.description}
            </p>
          </motion.div>

          {/* Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-6 sm:mb-8"
          >
            <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Resources</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {model.github_url && (
                <a
                  href={model.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 sm:p-4 bg-gray-900 border border-gray-800 rounded-lg hover:border-pink-600 transition-colors group min-h-[60px]"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-pink-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <div className="font-medium text-white text-sm sm:text-base">GitHub</div>
                      <div className="text-xs sm:text-sm text-gray-400">View source code</div>
                    </div>
                  </div>
                </a>
              )}
              
              {model.paper_link && (
                <a
                  href={model.paper_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 sm:p-4 bg-gray-900 border border-gray-800 rounded-lg hover:border-pink-600 transition-colors group min-h-[60px]"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-pink-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div>
                      <div className="font-medium text-white text-sm sm:text-base">Research Paper</div>
                      <div className="text-xs sm:text-sm text-gray-400">Read the paper</div>
                    </div>
                  </div>
                </a>
              )}
              
              {model.tensorboard_url && (
                <a
                  href={model.tensorboard_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 sm:p-4 bg-gray-900 border border-gray-800 rounded-lg hover:border-pink-600 transition-colors group min-h-[60px]"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-pink-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <div>
                      <div className="font-medium text-white text-sm sm:text-base">TensorBoard</div>
                      <div className="text-xs sm:text-sm text-gray-400">View metrics</div>
                    </div>
                  </div>
                </a>
              )}
            </div>
          </motion.div>

          {/* Demo Section */}
          {model.demo_available && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mb-6 sm:mb-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                <h2 className="text-xl sm:text-2xl font-bold">Live Demo</h2>
                <button
                  onClick={() => setShowDemo(!showDemo)}
                  className="px-4 sm:px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-all min-h-[44px] text-sm sm:text-base w-full sm:w-auto"
                >
                  {showDemo ? 'Hide Demo' : 'Run Demo'}
                </button>
              </div>
              
              {showDemo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ModelDemo model={model} />
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Metadata */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="border-t border-gray-800 pt-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Added by:</span>
                <span className="ml-2 text-white">{model.added_by || 'admin'}</span>
              </div>
              <div>
                <span className="text-gray-400">Added on:</span>
                <span className="ml-2 text-white">
                  {new Date(model.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default ModelDetailPage;
