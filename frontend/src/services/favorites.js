import api from './api';

// Favorites API service
export const favoritesAPI = {
  // Get all user favorites
  getFavorites: async () => {
    const response = await api.get('/api/favorites');
    return response.data;
  },

  // Add model to favorites
  addFavorite: async (modelId) => {
    const response = await api.post(`/api/favorites/${modelId}`);
    return response.data;
  },

  // Remove model from favorites
  removeFavorite: async (modelId) => {
    const response = await api.delete(`/api/favorites/${modelId}`);
    return response.data;
  },

  // Check if model is in favorites
  isFavorite: async (modelId) => {
    try {
      const response = await api.get('/api/favorites');
      const favorites = response.data.data.favorites || [];
      return favorites.some(fav => fav._id === modelId);
    } catch (error) {
      console.error('Error checking favorite status:', error);
      return false;
    }
  },
};

export default favoritesAPI;
