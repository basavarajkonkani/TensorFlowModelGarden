import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingButton from '../components/common/LoadingButton';
import toast from '../utils/toast';
import { validateEmail, validatePassword } from '../utils/validation';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    
    // Email validation
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error;
    }
    
    // Password validation
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.error;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
    // Clear API error when user makes changes
    if (apiError) {
      setApiError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous API error
    setApiError('');
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await login(formData);
      
      if (result.success) {
        toast.success('Login successful! Redirecting...');
        // Redirect to dashboard on success
        setTimeout(() => navigate('/dashboard'), 500);
      } else {
        // Display error message
        setApiError(result.error);
        toast.error(result.error || 'Login failed');
      }
    } catch (error) {
      const errorMsg = 'An unexpected error occurred. Please try again.';
      setApiError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4 py-12">
      <div className="bg-[#1a1a1a] p-8 rounded-lg shadow-lg w-full max-w-md border border-[#2a2a2a]">
        <h1 className="text-3xl font-bold mb-2 text-center text-white">Login</h1>
        <p className="text-[#a0a0a0] text-center mb-8">Sign in to your account</p>
        
        {apiError && (
          <div className="mb-6 p-3 bg-red-900/20 border border-red-500 rounded text-red-400 text-sm">
            {apiError}
          </div>
        )}
        
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-[#0a0a0a] border ${
                errors.email ? 'border-red-500' : 'border-[#2a2a2a]'
              } rounded text-white focus:outline-none focus:ring-2 focus:ring-[#ff006e] focus:border-transparent`}
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-400">{errors.email}</p>
            )}
          </div>
          
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-[#0a0a0a] border ${
                errors.password ? 'border-red-500' : 'border-[#2a2a2a]'
              } rounded text-white focus:outline-none focus:ring-2 focus:ring-[#ff006e] focus:border-transparent`}
              placeholder="Enter your password"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-400">{errors.password}</p>
            )}
          </div>
          
          <LoadingButton
            type="submit"
            loading={isLoading}
            className="w-full"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </LoadingButton>
        </form>
        
        <p className="mt-6 text-center text-[#a0a0a0] text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-[#ff006e] hover:text-[#ff1a7f] font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
