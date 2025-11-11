import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ModelFilters from '../components/models/ModelFilters';
import SearchBar from '../components/common/SearchBar';
import ModelGrid from '../components/models/ModelGrid';

const ModelExplorerPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState(searchParams.get('category') || 'all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch models from API with pagination
  const fetchModels = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters with pagination
      const params = {
        page: currentPage,
        limit: 20
      };
      if (activeFilter !== 'all') {
        params.category = activeFilter;
      }
      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await api.get('/api/models', { params });
      const data = response.data.data || response.data;
      setModels(data.models || response.data.models || response.data);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error('Error fetching models:', err);
      setError(err.response?.data?.message || 'Failed to load models. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, searchQuery, currentPage]);

  // Fetch models when filters or search change
  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  // Update URL query parameters
  useEffect(() => {
    const params = {};
    if (activeFilter !== 'all') {
      params.category = activeFilter;
    }
    if (searchQuery) {
      params.search = searchQuery;
    }
    setSearchParams(params);
  }, [activeFilter, searchQuery, setSearchParams]);

  // Handle filter change
  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1); // Reset to first page on filter change
  };

  // Handle search
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on search
  }, []);

  // Handle page change
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-3">Model Explorer</h1>
          <p className="text-[#a0a0a0] text-lg">
            Browse and discover TensorFlow models from official, research, and community sources
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 flex justify-center">
          <SearchBar 
            onSearch={handleSearch} 
            placeholder="Search models by name, category, or tags..."
          />
        </div>

        {/* Filters */}
        <div className="mb-8">
          <ModelFilters 
            activeFilter={activeFilter} 
            onFilterChange={handleFilterChange} 
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 mb-8">
            <p className="text-red-400">{error}</p>
            <button
              onClick={fetchModels}
              className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Models Grid */}
        <ModelGrid models={models} loading={loading} />

        {/* Results Count and Pagination */}
        {!loading && !error && models.length > 0 && (
          <>
            <div className="mt-8 text-center text-[#a0a0a0]">
              Showing {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} model{pagination.total !== 1 ? 's' : ''}
            </div>
            
            {/* Pagination Controls */}
            {pagination.pages > 1 && (
              <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#ff006e] transition-colors min-h-[44px] text-sm sm:text-base w-full sm:w-auto"
                >
                  Previous
                </button>
                
                <div className="flex gap-2 flex-wrap justify-center">
                  {[...Array(pagination.pages)].map((_, i) => {
                    const page = i + 1;
                    // Show first page, last page, current page, and pages around current
                    if (
                      page === 1 ||
                      page === pagination.pages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-3 sm:px-4 py-2 rounded-lg transition-colors min-h-[44px] text-sm sm:text-base ${
                            currentPage === page
                              ? 'bg-[#ff006e] text-white'
                              : 'bg-[#1a1a1a] border border-[#2a2a2a] text-white hover:border-[#ff006e]'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="px-2 text-[#a0a0a0] self-center">...</span>;
                    }
                    return null;
                  })}
                </div>
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                  className="px-4 py-2.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#ff006e] transition-colors min-h-[44px] text-sm sm:text-base w-full sm:w-auto"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ModelExplorerPage;
