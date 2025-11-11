import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SearchBar from '../components/common/SearchBar';
import ModelGrid from '../components/models/ModelGrid';
import api from '../services/api';

const HomePage = () => {
  const navigate = useNavigate();
  const [featuredModels, setFeaturedModels] = useState([]);
  const [recentModels, setRecentModels] = useState([]);
  const [communityModels, setCommunityModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      setLoading(true);

      // Fetch featured models (official category, limit 6)
      const featuredResponse = await api.get('/api/models?category=official&limit=6');
      setFeaturedModels(featuredResponse.data.data?.models || []);

      // Fetch recently updated models (all categories, limit 6, sorted by created_at desc by default)
      const recentResponse = await api.get('/api/models?limit=6');
      setRecentModels(recentResponse.data.data?.models || []);

      // Fetch community picks (community category, limit 6)
      const communityResponse = await api.get('/api/models?category=community&limit=6');
      setCommunityModels(communityResponse.data.data?.models || []);
    } catch (error) {
      console.error('Error fetching models:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback((query) => {
    if (query.trim()) {
      navigate(`/explore?search=${encodeURIComponent(query)}`);
    }
  }, [navigate]);

  // Memoize animation variants to prevent recreation on every render
  const pageVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: 'easeInOut'
      }
    }
  }), []);

  const sectionVariants = useMemo(() => ({
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: 'easeOut'
      }
    }
  }), []);

  return (
    <motion.div
      className="min-h-screen"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Hero Section */}
      <section className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1
            className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 sm:mb-6 leading-tight"
            variants={sectionVariants}
          >
            TensorFlow Model Garden
          </motion.h1>
          <motion.p
            className="text-base sm:text-xl md:text-2xl text-[#a0a0a0] mb-6 sm:mb-8 max-w-3xl mx-auto px-4"
            variants={sectionVariants}
          >
            Explore, discover, and interact with TensorFlow models from official, research, and community sources
          </motion.p>
          <motion.div
            className="max-w-2xl mx-auto mb-6 sm:mb-8"
            variants={sectionVariants}
          >
            <SearchBar onSearch={handleSearch} placeholder="Search for models..." />
          </motion.div>
          <motion.div
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center px-4"
            variants={sectionVariants}
          >
            <button
              onClick={() => navigate('/explore')}
              className="px-6 sm:px-8 py-3 bg-[#ff006e] text-white rounded-lg font-semibold hover:bg-[#ff1a7f] transition-all duration-200 hover:scale-105 min-h-[44px] text-sm sm:text-base"
            >
              Browse All Models
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="px-6 sm:px-8 py-3 bg-transparent border-2 border-[#ff006e] text-[#ff006e] rounded-lg font-semibold hover:bg-[#ff006e] hover:text-white transition-all duration-200 hover:scale-105 min-h-[44px] text-sm sm:text-base"
            >
              Get Started
            </button>
          </motion.div>
        </div>
      </section>

      {/* Featured Models Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="mb-6 sm:mb-8"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">Featured Models</h2>
            <p className="text-[#a0a0a0] text-sm sm:text-base">Official TensorFlow models curated for you</p>
          </motion.div>
          <ModelGrid models={featuredModels} loading={loading} />
          {!loading && featuredModels.length > 0 && (
            <div className="text-center mt-6 sm:mt-8">
              <button
                onClick={() => navigate('/explore?category=official')}
                className="text-[#ff006e] hover:text-[#ff1a7f] font-semibold transition-colors text-sm sm:text-base"
              >
                View all official models →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recently Updated Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="mb-6 sm:mb-8"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">Recently Updated</h2>
            <p className="text-[#a0a0a0] text-sm sm:text-base">Latest additions to the model garden</p>
          </motion.div>
          <ModelGrid models={recentModels} loading={loading} />
          {!loading && recentModels.length > 0 && (
            <div className="text-center mt-6 sm:mt-8">
              <button
                onClick={() => navigate('/explore')}
                className="text-[#ff006e] hover:text-[#ff1a7f] font-semibold transition-colors text-sm sm:text-base"
              >
                Explore all models →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Community Picks Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="mb-6 sm:mb-8"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">Community Picks</h2>
            <p className="text-[#a0a0a0] text-sm sm:text-base">Models contributed by the community</p>
          </motion.div>
          <ModelGrid models={communityModels} loading={loading} />
          {!loading && communityModels.length > 0 && (
            <div className="text-center mt-6 sm:mt-8">
              <button
                onClick={() => navigate('/explore?category=community')}
                className="text-[#ff006e] hover:text-[#ff1a7f] font-semibold transition-colors text-sm sm:text-base"
              >
                View all community models →
              </button>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
};

export default HomePage;
