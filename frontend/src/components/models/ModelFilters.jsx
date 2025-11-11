import { motion } from 'framer-motion';

const ModelFilters = ({ activeFilter, onFilterChange }) => {
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'official', label: 'Official' },
    { id: 'research', label: 'Research' },
    { id: 'community', label: 'Community' }
  ];

  return (
    <div className="flex flex-wrap gap-2 sm:gap-3">
      {filters.map((filter) => (
        <motion.button
          key={filter.id}
          onClick={() => onFilterChange(filter.id)}
          className={`px-4 py-2.5 sm:px-6 sm:py-2 rounded-lg font-semibold transition-all duration-200 text-sm sm:text-base min-h-[44px] sm:min-h-0 ${
            activeFilter === filter.id
              ? 'bg-[#ff006e] text-white shadow-lg shadow-pink-500/30'
              : 'bg-[#1a1a1a] text-[#a0a0a0] border border-[#2a2a2a] hover:border-[#ff006e] hover:text-white'
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {filter.label}
        </motion.button>
      ))}
    </div>
  );
};

export default ModelFilters;
