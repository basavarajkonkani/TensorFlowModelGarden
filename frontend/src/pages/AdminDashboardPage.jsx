import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from '../utils/toast';
import LoadingButton from '../components/common/LoadingButton';
import { validateRequired, validateURL } from '../utils/validation';

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'official',
    description: '',
    framework: '',
    tags: '',
    github_url: '',
    paper_link: '',
    tensorboard_url: '',
    demo_available: false,
    architecture_image: '',
  });

  // Redirect if not admin
  if (user && user.role !== 'admin') {
    navigate('/dashboard');
    return null;
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate required fields
    const nameValidation = validateRequired(formData.name, 'Model name');
    if (!nameValidation.isValid) {
      newErrors.name = nameValidation.error;
    }
    
    const categoryValidation = validateRequired(formData.category, 'Category');
    if (!categoryValidation.isValid) {
      newErrors.category = categoryValidation.error;
    }
    
    const descriptionValidation = validateRequired(formData.description, 'Description');
    if (!descriptionValidation.isValid) {
      newErrors.description = descriptionValidation.error;
    }
    
    const frameworkValidation = validateRequired(formData.framework, 'Framework version');
    if (!frameworkValidation.isValid) {
      newErrors.framework = frameworkValidation.error;
    }
    
    // Validate URLs if provided (optional fields)
    const urlFields = [
      { field: 'github_url', label: 'GitHub URL' },
      { field: 'paper_link', label: 'Paper URL' },
      { field: 'tensorboard_url', label: 'TensorBoard URL' },
      { field: 'architecture_image', label: 'Architecture Image URL' }
    ];
    
    urlFields.forEach(({ field, label }) => {
      if (formData[field] && formData[field].trim()) {
        const urlValidation = validateURL(formData[field], false);
        if (!urlValidation.isValid) {
          newErrors[field] = `${label}: ${urlValidation.error}`;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setLoading(true);
    
    try {
      // Convert tags string to array
      const tagsArray = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
      
      const modelData = {
        ...formData,
        tags: tagsArray,
        // Remove empty optional fields
        github_url: formData.github_url.trim() || undefined,
        paper_link: formData.paper_link.trim() || undefined,
        tensorboard_url: formData.tensorboard_url.trim() || undefined,
        architecture_image: formData.architecture_image.trim() || undefined,
      };
      
      const response = await api.post('/api/admin/models', modelData);
      
      toast.success('Model added successfully!');
      
      // Redirect to the new model detail page
      if (response.data?.data?.model?._id) {
        navigate(`/models/${response.data.data.model._id}`);
      } else {
        navigate('/explore');
      }
    } catch (error) {
      console.error('Error creating model:', error);
      
      // Handle validation errors from backend
      if (error.response?.data?.error?.details) {
        setErrors(error.response.data.error.details);
        toast.error('Please fix the validation errors');
      } else {
        const errorMessage = error.response?.data?.error?.message || 'Failed to add model. Please try again.';
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Add a new TensorFlow model to the platform</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#1a1a1a] rounded-lg p-8 space-y-6">
          {/* Model Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              Model Name <span className="text-pink-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.name ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
              placeholder="e.g., ResNet50, MobileNetV2"
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-2">
              Category <span className="text-pink-500">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.category ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
            >
              <option value="official">Official</option>
              <option value="research">Research</option>
              <option value="community">Community</option>
            </select>
            {errors.category && <p className="mt-1 text-sm text-red-500">{errors.category}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
              Description <span className="text-pink-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className={`w-full px-4 py-2 bg-black border ${
                errors.description ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none`}
              placeholder="Describe the model's purpose, architecture, and use cases..."
            />
            {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
          </div>

          {/* Framework Version */}
          <div>
            <label htmlFor="framework" className="block text-sm font-medium text-gray-300 mb-2">
              Framework Version <span className="text-pink-500">*</span>
            </label>
            <input
              type="text"
              id="framework"
              name="framework"
              value={formData.framework}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.framework ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
              placeholder="e.g., TensorFlow 2.15, TensorFlow 2.14"
            />
            {errors.framework && <p className="mt-1 text-sm text-red-500">{errors.framework}</p>}
          </div>

          {/* Tags */}
          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-300 mb-2">
              Tags
            </label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="e.g., image-classification, computer-vision, deep-learning (comma-separated)"
            />
            <p className="mt-1 text-sm text-gray-500">Separate tags with commas</p>
          </div>

          {/* GitHub URL */}
          <div>
            <label htmlFor="github_url" className="block text-sm font-medium text-gray-300 mb-2">
              GitHub URL
            </label>
            <input
              type="url"
              id="github_url"
              name="github_url"
              value={formData.github_url}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.github_url ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
              placeholder="https://github.com/..."
            />
            {errors.github_url && <p className="mt-1 text-sm text-red-500">{errors.github_url}</p>}
          </div>

          {/* Paper Link */}
          <div>
            <label htmlFor="paper_link" className="block text-sm font-medium text-gray-300 mb-2">
              Research Paper URL
            </label>
            <input
              type="url"
              id="paper_link"
              name="paper_link"
              value={formData.paper_link}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.paper_link ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
              placeholder="https://arxiv.org/..."
            />
            {errors.paper_link && <p className="mt-1 text-sm text-red-500">{errors.paper_link}</p>}
          </div>

          {/* TensorBoard URL */}
          <div>
            <label htmlFor="tensorboard_url" className="block text-sm font-medium text-gray-300 mb-2">
              TensorBoard URL
            </label>
            <input
              type="url"
              id="tensorboard_url"
              name="tensorboard_url"
              value={formData.tensorboard_url}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.tensorboard_url ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
              placeholder="https://tensorboard.dev/..."
            />
            {errors.tensorboard_url && <p className="mt-1 text-sm text-red-500">{errors.tensorboard_url}</p>}
          </div>

          {/* Architecture Image URL */}
          <div>
            <label htmlFor="architecture_image" className="block text-sm font-medium text-gray-300 mb-2">
              Architecture Image URL
            </label>
            <input
              type="url"
              id="architecture_image"
              name="architecture_image"
              value={formData.architecture_image}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-black border ${
                errors.architecture_image ? 'border-red-500' : 'border-gray-700'
              } rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
              placeholder="https://example.com/architecture.png"
            />
            {errors.architecture_image && <p className="mt-1 text-sm text-red-500">{errors.architecture_image}</p>}
          </div>

          {/* Demo Available Checkbox */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="demo_available"
              name="demo_available"
              checked={formData.demo_available}
              onChange={handleChange}
              className="w-4 h-4 text-pink-500 bg-black border-gray-700 rounded focus:ring-pink-500 focus:ring-2"
            />
            <label htmlFor="demo_available" className="ml-2 text-sm font-medium text-gray-300">
              Demo Available (TensorFlow.js compatible)
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <LoadingButton
              type="submit"
              loading={loading}
              className="flex-1 py-3 px-6"
            >
              {loading ? 'Adding Model...' : 'Add Model'}
            </LoadingButton>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-900 transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
