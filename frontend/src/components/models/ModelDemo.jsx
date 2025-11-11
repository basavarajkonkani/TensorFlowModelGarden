import { useState, useEffect, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import { motion } from 'framer-motion';
import { validateFile } from '../../utils/validation';
import toast from '../../utils/toast';

const ModelDemo = ({ model }) => {
  const [tfModel, setTfModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [inferenceLoading, setInferenceLoading] = useState(false);
  const [inferenceError, setInferenceError] = useState(null);
  
  const fileInputRef = useRef(null);
  const modelCacheRef = useRef({});

  // Image classification labels (ImageNet classes - top 1000)
  const IMAGENET_CLASSES = {
    0: 'tench', 1: 'goldfish', 2: 'great white shark', 3: 'tiger shark', 4: 'hammerhead',
    // Add more as needed - this is a simplified version
    // In production, you'd load the full class list from a JSON file
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (tfModel) {
        tfModel.dispose();
      }
    };
  }, [tfModel]);

  const loadModel = async () => {
    // Check if model is already cached
    if (modelCacheRef.current[model._id]) {
      setTfModel(modelCacheRef.current[model._id]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setLoadingProgress(0);

      // For demo purposes, we'll use MobileNet as a default
      // In production, you'd load the actual model URL from the model data
      const modelUrl = model.model_url || 'https://tfhub.dev/google/tfjs-model/imagenet/mobilenet_v2_100_224/classification/3/default/1';
      
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setLoadingProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      let loadedModel;
      
      // Try loading as a layers model first, then as a graph model
      try {
        loadedModel = await tf.loadLayersModel(modelUrl);
      } catch (layersError) {
        console.log('Failed to load as layers model, trying graph model...');
        try {
          loadedModel = await tf.loadGraphModel(modelUrl);
        } catch (graphError) {
          // If both fail, load MobileNet from tfjs-models as fallback
          console.log('Loading MobileNet as fallback...');
          const mobilenet = await import('@tensorflow-models/mobilenet');
          loadedModel = await mobilenet.load();
        }
      }

      clearInterval(progressInterval);
      setLoadingProgress(100);

      // Cache the model
      modelCacheRef.current[model._id] = loadedModel;
      setTfModel(loadedModel);
      
    } catch (err) {
      console.error('Error loading model:', err);
      setError(`Failed to load model: ${err.message}. Please try again or contact support.`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    
    if (!file) {
      return;
    }

    // Validate file using validation helper
    const fileValidation = validateFile(file, {
      maxSize: 10 * 1024 * 1024, // 10MB
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
      required: true,
    });

    if (!fileValidation.isValid) {
      setInferenceError(fileValidation.error);
      toast.error(fileValidation.error);
      return;
    }

    setInferenceError(null);
    setSelectedImage(file);
    setPredictions(null);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.onerror = () => {
      setInferenceError('Failed to read file. Please try again.');
      toast.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const preprocessImage = async (imageElement) => {
    return tf.tidy(() => {
      // Convert image to tensor
      let tensor = tf.browser.fromPixels(imageElement);
      
      // Resize to 224x224 (standard for most image classification models)
      tensor = tf.image.resizeBilinear(tensor, [224, 224]);
      
      // Normalize to [-1, 1] or [0, 1] depending on model
      // MobileNet uses [-1, 1]
      tensor = tensor.toFloat().div(127.5).sub(1);
      
      // Add batch dimension
      tensor = tensor.expandDims(0);
      
      return tensor;
    });
  };

  const runInference = async () => {
    if (!tfModel || !selectedImage) {
      return;
    }

    try {
      setInferenceLoading(true);
      setInferenceError(null);

      // Load image
      const img = new Image();
      img.src = imagePreview;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Failed to load image'));
      });

      // Preprocess image
      const preprocessed = await preprocessImage(img);

      // Run inference
      let result;
      if (tfModel.classify) {
        // MobileNet from tfjs-models has a classify method
        result = await tfModel.classify(img);
      } else {
        // Standard TensorFlow.js model
        const prediction = await tfModel.predict(preprocessed);
        const probabilities = await prediction.data();
        
        // Get top 5 predictions
        const topK = 5;
        const indices = Array.from(probabilities)
          .map((prob, index) => ({ prob, index }))
          .sort((a, b) => b.prob - a.prob)
          .slice(0, topK);
        
        result = indices.map(({ prob, index }) => ({
          className: IMAGENET_CLASSES[index] || `Class ${index}`,
          probability: prob
        }));
        
        prediction.dispose();
      }

      preprocessed.dispose();
      setPredictions(result);
      
    } catch (err) {
      console.error('Inference error:', err);
      setInferenceError(`Inference failed: ${err.message}. Please try a different image or reload the model.`);
    } finally {
      setInferenceLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    setInferenceError(null);
    loadModel();
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setPredictions(null);
    setInferenceError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-6">
      <div className="mb-4 sm:mb-6">
        <h3 className="text-lg sm:text-xl font-bold mb-2">Interactive Demo</h3>
        <p className="text-gray-400 text-sm">
          Upload an image to see the model in action. This demo runs entirely in your browser using TensorFlow.js.
        </p>
      </div>

      {/* Model Loading Section */}
      {!tfModel && !loading && !error && (
        <div className="text-center py-8">
          <button
            onClick={loadModel}
            className="px-6 sm:px-8 py-3 sm:py-4 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-all transform hover:scale-105 min-h-[44px] text-sm sm:text-base"
          >
            Load Model
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-8"
        >
          <div className="text-center mb-4">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-300">Loading model...</p>
            <p className="text-sm text-gray-500 mt-2">{loadingProgress}%</p>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-pink-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${loadingProgress}%` }}
            ></div>
          </div>
        </motion.div>
      )}

      {/* Error State */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-red-900/20 border border-red-800 rounded-lg p-4 mb-4"
        >
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className="text-red-400">{error}</p>
              <button
                onClick={handleRetry}
                className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Demo Interface */}
      {tfModel && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">Upload Image</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFileSelect}
                className="flex-1 text-sm text-gray-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-pink-600 file:text-white hover:file:bg-pink-700 file:cursor-pointer file:min-h-[44px]"
              />
              {selectedImage && (
                <button
                  onClick={handleClearImage}
                  className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors min-h-[44px] sm:w-auto w-full"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Inference Error */}
          {inferenceError && (
            <div className="bg-red-900/20 border border-red-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-400 text-sm">{inferenceError}</p>
              </div>
            </div>
          )}

          {/* Image Preview */}
          {imagePreview && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Preview</label>
                <div className="relative bg-gray-800 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-auto max-h-64 sm:max-h-96 object-contain"
                  />
                </div>
                <button
                  onClick={runInference}
                  disabled={inferenceLoading}
                  className="w-full mt-4 px-6 py-3 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all min-h-[44px] text-sm sm:text-base"
                >
                  {inferenceLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      <span className="text-sm sm:text-base">Running Inference...</span>
                    </span>
                  ) : (
                    'Run Inference'
                  )}
                </button>
              </div>

              {/* Predictions */}
              <div>
                <label className="block text-sm font-medium mb-2">Predictions</label>
                {predictions ? (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-2 sm:space-y-3"
                  >
                    {predictions.map((pred, index) => (
                      <div
                        key={index}
                        className="bg-gray-800 rounded-lg p-3 sm:p-4"
                      >
                        <div className="flex justify-between items-center mb-2 gap-2">
                          <span className="font-medium text-white capitalize text-sm sm:text-base break-words">
                            {pred.className}
                          </span>
                          <span className="text-pink-500 font-bold text-sm sm:text-base whitespace-nowrap">
                            {(pred.probability * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-pink-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${pred.probability * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="bg-gray-800 rounded-lg p-6 sm:p-8 text-center text-gray-500">
                    <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p className="text-sm sm:text-base">Upload an image and run inference to see predictions</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Info */}
          {!imagePreview && (
            <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-sm text-blue-400">
                  <p className="font-medium mb-1">Tips for best results:</p>
                  <ul className="list-disc list-inside space-y-1 text-blue-300">
                    <li>Use clear, well-lit images</li>
                    <li>Supported formats: JPEG, PNG, GIF, WebP</li>
                    <li>Maximum file size: 10MB</li>
                    <li>The model works best with images containing common objects</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default ModelDemo;
