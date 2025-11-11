import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingButton from '../components/common/LoadingButton';
import toast from '../utils/toast';
import { validateEmail, validatePassword, validateRequired, validateLength } from '../utils/validation';

const SignupPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    
    // Name validation
    const nameValidation = validateRequired(formData.name, 'Name');
    if (!nameValidation.isValid) {
      newErrors.name = nameValidation.error;
    } else {
      const lengthValidation = validateLength(formData.name, 2, 50, 'Name');
      if (!lengthValidation.isValid) {
        newErrors.name = lengthValidation.error;
      }
    }
    
    // Email validation
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error;
    }
    
    // Password validation with stronger requirements
    const passwordValidation = validatePassword(formData.password, {
      minLength: 6,
      requireUppercase: true,
      requireLowercase: true,
      requireNumber: true,
    });
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.error;
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
      // Send registration data (without confirmPassword)
      const { confirmPassword, ...registrationData } = formData;
      const result = await register(registrationData);
      
      if (result.success) {
        toast.success('Account created successfully!');
        // Check if user was automatically logged in
        if (result.data.token) {
          // User is logged in, redirect to dashboard
          setTimeout(() => navigate('/dashboard'), 500);
        } else {
          // Redirect to login page on success
          setTimeout(() => navigate('/login', { 
            state: { message: 'Registration successful! Please log in.' } 
          }), 500);
        }
      } else {
        // Display error message
        setApiError(result.error);
        toast.error(result.error || 'Registration failed');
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
        <h1 className="text-3xl font-bold mb-2 text-center text-white">Sign Up</h1>
        <p className="text-[#a0a0a0] text-center mb-8">Create a new account</p>
        
        {apiError && (
          <div className="mb-6 p-3 bg-red-900/20 border border-red-500 rounded text-red-400 text-sm">
            {apiError}
          </div>
        )}
        
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-[#0a0a0a] border ${
                errors.name ? 'border-red-500' : 'border-[#2a2a2a]'
              } rounded text-white focus:outline-none focus:ring-2 focus:ring-[#ff006e] focus:border-transparent`}
              placeholder="Enter your name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name}</p>
            )}
          </div>
          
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
          
          <div className="mb-4">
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
          
          <div className="mb-6">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-white mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-[#0a0a0a] border ${
                errors.confirmPassword ? 'border-red-500' : 'border-[#2a2a2a]'
              } rounded text-white focus:outline-none focus:ring-2 focus:ring-[#ff006e] focus:border-transparent`}
              placeholder="Confirm your password"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>
            )}
          </div>
          
          <LoadingButton
            type="submit"
            loading={isLoading}
            className="w-full"
          >
            {isLoading ? 'Creating account...' : 'Create Account'}
          </LoadingButton>
        </form>
        
        <p className="mt-6 text-center text-[#a0a0a0] text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-[#ff006e] hover:text-[#ff1a7f] font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
