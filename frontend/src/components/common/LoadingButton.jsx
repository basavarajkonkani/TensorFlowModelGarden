import { motion } from 'framer-motion';
import LoadingSpinner from './LoadingSpinner';

const LoadingButton = ({ 
  children, 
  loading = false, 
  disabled = false,
  onClick,
  type = 'button',
  variant = 'primary',
  className = '',
  ...props 
}) => {
  const baseClasses = 'font-semibold py-2 px-4 rounded transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2';
  
  const variantClasses = {
    primary: 'bg-[#ff006e] hover:bg-[#ff1a7f] text-white',
    secondary: 'bg-transparent border-2 border-[#ff006e] text-[#ff006e] hover:bg-[#ff006e] hover:text-white',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      whileHover={!disabled && !loading ? { scale: 1.05 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.95 } : {}}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" />}
      {children}
    </motion.button>
  );
};

export default LoadingButton;
