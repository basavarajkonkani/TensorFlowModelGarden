import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import ModelCard from './ModelCard';

const LoadingSkeleton = memo(() => (
  <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#2a2a2a] animate-pulse">
    <div className="h-6 bg-[#2a2a2a] rounded w-20 mb-3"></div>
    <div className="h-6 bg-[#2a2a2a] rounded w-3/4 mb-2"></div>
    <div className="h-4 bg-[#2a2a2a] rounded w-full mb-2"></div>
    <div className="h-4 bg-[#2a2a2a] rounded w-5/6 mb-4"></div>
    <div className="flex gap-2 mb-4">
      <div className="h-6 bg-[#2a2a2a] rounded w-16"></div>
      <div className="h-6 bg-[#2a2a2a] rounded w-16"></div>
    </div>
    <div className="h-10 bg-[#2a2a2a] rounded w-full"></div>
  </div>
));

LoadingSkeleton.displayName = 'LoadingSkeleton';

const ModelGrid = memo(({ models, loading = false }) => {
  // Memoize animation variants to prevent recreation on every render
  const containerVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  }), []);

  const itemVariants = useMemo(() => ({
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

  // Memoize skeleton array to prevent recreation
  const skeletons = useMemo(() => [...Array(6)].map((_, i) => i), []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {skeletons.map((index) => (
          <LoadingSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!models || models.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[#a0a0a0] text-lg">No models found</p>
      </div>
    );
  }

  return (
    <motion.div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {models.map((model) => (
        <motion.div key={model._id} variants={itemVariants}>
          <ModelCard model={model} />
        </motion.div>
      ))}
    </motion.div>
  );
});

ModelGrid.displayName = 'ModelGrid';

export default ModelGrid;
