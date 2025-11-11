require('dotenv').config();
const mongoose = require('mongoose');
const Model = require('../models/Model');
const User = require('../models/User');
const connectDB = require('../config/db');

// Sample TensorFlow models data
const sampleModels = [
  {
    name: 'ResNet50',
    category: 'official',
    description: 'Deep residual network with 50 layers for image classification. Achieves state-of-the-art accuracy on ImageNet with skip connections that enable training of very deep networks.',
    framework: 'TensorFlow 2.15',
    tags: ['image-classification', 'computer-vision', 'resnet', 'deep-learning', 'imagenet'],
    github_url: 'https://github.com/tensorflow/models/tree/master/official/vision/image_classification',
    paper_link: 'https://arxiv.org/abs/1512.03385',
    tensorboard_url: null,
    demo_available: true,
    architecture_image: 'https://miro.medium.com/max/1400/1*D0F3UitQ2l5Q0Ak-tjEdJg.png',
    added_by: 'admin'
  },
  {
    name: 'MobileNetV2',
    category: 'official',
    description: 'Lightweight convolutional neural network optimized for mobile and embedded devices. Uses inverted residual blocks and linear bottlenecks for efficient inference.',
    framework: 'TensorFlow 2.15',
    tags: ['image-classification', 'mobile', 'lightweight', 'computer-vision', 'edge-computing'],
    github_url: 'https://github.com/tensorflow/models/tree/master/research/slim/nets/mobilenet',
    paper_link: 'https://arxiv.org/abs/1801.04381',
    tensorboard_url: null,
    demo_available: true,
    architecture_image: 'https://machinethink.net/images/mobilenet-v2/ResidualBlock@2x.png',
    added_by: 'admin'
  },
  {
    name: 'BERT Base',
    category: 'official',
    description: 'Bidirectional Encoder Representations from Transformers for natural language understanding. Pre-trained on large text corpus and fine-tunable for various NLP tasks.',
    framework: 'TensorFlow 2.15',
    tags: ['nlp', 'transformers', 'language-model', 'bert', 'text-classification'],
    github_url: 'https://github.com/tensorflow/models/tree/master/official/nlp/bert',
    paper_link: 'https://arxiv.org/abs/1810.04805',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: 'https://miro.medium.com/max/1400/1*BHzGVskWGS_3jEcYYi6miQ.png',
    added_by: 'admin'
  },
  {
    name: 'EfficientNet-B0',
    category: 'official',
    description: 'Efficient convolutional neural network that uniformly scales network width, depth, and resolution. Achieves better accuracy with fewer parameters than other models.',
    framework: 'TensorFlow 2.15',
    tags: ['image-classification', 'computer-vision', 'efficient', 'scalable'],
    github_url: 'https://github.com/tensorflow/tpu/tree/master/models/official/efficientnet',
    paper_link: 'https://arxiv.org/abs/1905.11946',
    tensorboard_url: null,
    demo_available: true,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'YOLOv4',
    category: 'community',
    description: 'Real-time object detection system that can detect multiple objects in images with high speed and accuracy. Popular for autonomous vehicles and surveillance.',
    framework: 'TensorFlow 2.14',
    tags: ['object-detection', 'computer-vision', 'real-time', 'yolo'],
    github_url: 'https://github.com/hunglc007/tensorflow-yolov4-tflite',
    paper_link: 'https://arxiv.org/abs/2004.10934',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'Mask R-CNN',
    category: 'research',
    description: 'Instance segmentation model that extends Faster R-CNN by adding a branch for predicting segmentation masks on each Region of Interest.',
    framework: 'TensorFlow 2.13',
    tags: ['instance-segmentation', 'object-detection', 'computer-vision', 'rcnn'],
    github_url: 'https://github.com/tensorflow/models/tree/master/research/object_detection',
    paper_link: 'https://arxiv.org/abs/1703.06870',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'GPT-2 Small',
    category: 'community',
    description: 'Generative Pre-trained Transformer for text generation. Trained on diverse internet text and capable of generating coherent paragraphs.',
    framework: 'TensorFlow 2.15',
    tags: ['nlp', 'text-generation', 'transformers', 'gpt', 'language-model'],
    github_url: 'https://github.com/openai/gpt-2',
    paper_link: 'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'DeepLab V3+',
    category: 'research',
    description: 'Semantic segmentation model with atrous convolution and encoder-decoder architecture. Achieves precise object boundaries in images.',
    framework: 'TensorFlow 2.14',
    tags: ['semantic-segmentation', 'computer-vision', 'deeplab', 'segmentation'],
    github_url: 'https://github.com/tensorflow/models/tree/master/research/deeplab',
    paper_link: 'https://arxiv.org/abs/1802.02611',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'Inception V3',
    category: 'official',
    description: 'Convolutional neural network for image classification with factorized convolutions and aggressive regularization. Efficient and accurate for large-scale image recognition.',
    framework: 'TensorFlow 2.15',
    tags: ['image-classification', 'computer-vision', 'inception', 'imagenet'],
    github_url: 'https://github.com/tensorflow/models/tree/master/research/slim',
    paper_link: 'https://arxiv.org/abs/1512.00567',
    tensorboard_url: null,
    demo_available: true,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'Universal Sentence Encoder',
    category: 'official',
    description: 'Encodes text into high-dimensional vectors for semantic similarity, classification, and clustering tasks. Trained on diverse data sources.',
    framework: 'TensorFlow 2.15',
    tags: ['nlp', 'embeddings', 'sentence-encoding', 'semantic-similarity'],
    github_url: 'https://tfhub.dev/google/universal-sentence-encoder/4',
    paper_link: 'https://arxiv.org/abs/1803.11175',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'StyleGAN2',
    category: 'research',
    description: 'Generative Adversarial Network for high-quality image synthesis. Produces photorealistic images with controllable style attributes.',
    framework: 'TensorFlow 2.13',
    tags: ['gan', 'image-generation', 'computer-vision', 'generative-model'],
    github_url: 'https://github.com/NVlabs/stylegan2',
    paper_link: 'https://arxiv.org/abs/1912.04958',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  },
  {
    name: 'ViT (Vision Transformer)',
    category: 'research',
    description: 'Applies transformer architecture to image classification by treating images as sequences of patches. Achieves excellent results with sufficient pre-training data.',
    framework: 'TensorFlow 2.15',
    tags: ['image-classification', 'transformers', 'computer-vision', 'attention'],
    github_url: 'https://github.com/google-research/vision_transformer',
    paper_link: 'https://arxiv.org/abs/2010.11929',
    tensorboard_url: null,
    demo_available: false,
    architecture_image: null,
    added_by: 'admin'
  }
];

// Admin user data
const adminUser = {
  email: 'admin@tfgarden.com',
  password: 'Admin123!',
  name: 'Admin User',
  role: 'admin',
  favorites: []
};

// Regular test user
const testUser = {
  email: 'test@example.com',
  password: 'Test123!',
  name: 'Test User',
  role: 'user',
  favorites: []
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to MongoDB
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Model.deleteMany({});
    await User.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Insert models
    console.log('📦 Inserting sample models...');
    const insertedModels = await Model.insertMany(sampleModels);
    console.log(`✅ Inserted ${insertedModels.length} models\n`);

    // Insert users
    console.log('👤 Creating users...');
    const admin = await User.create(adminUser);
    console.log(`✅ Admin user created: ${admin.email}`);
    
    const user = await User.create(testUser);
    console.log(`✅ Test user created: ${user.email}\n`);

    // Display summary
    console.log('📊 Seeding Summary:');
    console.log('==================');
    console.log(`Models: ${insertedModels.length}`);
    console.log(`  - Official: ${insertedModels.filter(m => m.category === 'official').length}`);
    console.log(`  - Research: ${insertedModels.filter(m => m.category === 'research').length}`);
    console.log(`  - Community: ${insertedModels.filter(m => m.category === 'community').length}`);
    console.log(`  - Demo Available: ${insertedModels.filter(m => m.demo_available).length}`);
    console.log(`\nUsers: 2`);
    console.log(`  - Admin: ${admin.email} (password: ${adminUser.password})`);
    console.log(`  - Test User: ${user.email} (password: ${testUser.password})`);
    console.log('\n✨ Database seeding completed successfully!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
