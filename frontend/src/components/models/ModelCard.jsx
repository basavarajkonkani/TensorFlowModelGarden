import { memo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const ModelCard = memo(({ model }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/models/${model._id}`);
  };

  return (
    <motion.div
      className="bg-[#1a1a1a] rounded-lg p-6 border border-[#2a2a2a] cursor-pointer transition-all duration-300"
      whileHover={{ 
        scale: 1.02,
        borderColor: '#ff006e'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-col h-full">
        {/* Category Badge */}
        <div className="mb-3">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
            model.category === 'official' 
              ? 'bg-pink-500/20 text-pink-400' 
              : model.category === 'research'
              ? 'bg-purple-500/20 text-purple-400'
              : 'bg-blue-500/20 text-blue-400'
          }`}>
            {model.category.charAt(0).toUpperCase() + model.category.slice(1)}
          </span>
        </div>

        {/* Model Name */}
        <h3 className="text-xl font-semibold text-white mb-2 line-clamp-2">
          {model.name}
        </h3>

        {/* Description */}
        <p className="text-[#a0a0a0] text-sm mb-4 flex-grow line-clamp-3">
          {model.description}
        </p>

        {/* Tags */}
        {model.tags && model.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {model.tags.slice(0, 3).map((tag, index) => (
              <span 
                key={index}
                className="px-2 py-1 bg-[#0a0a0a] text-[#a0a0a0] text-xs rounded border border-[#2a2a2a]"
              >
                {tag}
              </span>
            ))}
            {model.tags.length > 3 && (
              <span className="px-2 py-1 text-[#a0a0a0] text-xs">
                +{model.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* View Details Button */}
        <button
          onClick={handleViewDetails}
          className="w-full bg-[#ff006e] hover:bg-[#ff1a7f] text-white font-semibold py-3 px-4 rounded transition-all duration-200 hover:scale-105 min-h-[44px] text-sm sm:text-base"
        >
          View Details
        </button>
      </div>
    </motion.div>
  );
});

ModelCard.displayName = 'ModelCard';

export default ModelCard;
