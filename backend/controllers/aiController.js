const axios = require('axios');

// AI chat endpoint
exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        error: { message: 'Message is required' }
      });
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        success: false,
        error: { 
          message: 'AI service is not configured. Please contact the administrator.',
          code: 'AI_SERVICE_UNAVAILABLE'
        }
      });
    }

    // Build messages array with system prompt
    const messages = [
      {
        role: 'system',
        content: `You are an AI assistant for the TensorFlow Model Garden platform. You help users understand TensorFlow models, their differences, use cases, and provide integration guidance. 

Key knowledge areas:
- TensorFlow model architectures (ResNet, MobileNet, BERT, etc.)
- Model selection based on use cases
- Performance characteristics (accuracy, speed, size)
- Integration code examples in Python and JavaScript
- TensorFlow.js usage

Be concise, helpful, and technical when appropriate. Provide code snippets when asked.`
      },
      ...conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ];

    // Call OpenAI API
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const assistantMessage = response.data.choices[0].message.content;

    res.json({
      success: true,
      data: {
        message: assistantMessage,
        role: 'assistant'
      }
    });

  } catch (error) {
    console.error('AI chat error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return res.status(503).json({
        success: false,
        error: { 
          message: 'AI service authentication failed',
          code: 'AI_AUTH_ERROR'
        }
      });
    }

    res.status(500).json({
      success: false,
      error: { 
        message: 'Failed to process AI request',
        code: 'AI_ERROR'
      }
    });
  }
};
