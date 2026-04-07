const express = require('express');
const { auth } = require('../middleware/auth');
const ChatMessage = require('../models/ChatMessage');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generate AI response using Gemini
const generateAIResponse = async (message, userRole, context = 'general') => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    // Create healthcare-focused prompt based on user role
    let systemPrompt = `You are a helpful AI healthcare assistant for a medical platform. 
    
    User Role: ${userRole}
    Context: ${context}
    
    Guidelines:
    - Provide helpful, accurate healthcare information
    - Always recommend consulting healthcare professionals for medical advice
    - Be empathetic and supportive
    - Keep responses concise but informative
    - For patients: Help with appointments, reports, general health questions
    - For doctors: Assist with platform features, patient management
    - For admins: Help with system management and user support
    - Never provide specific medical diagnoses or treatment recommendations
    - Always emphasize the importance of professional medical consultation
    
    User Message: ${message}
    
    Please provide a helpful response:`;

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    return response.text();
    
  } catch (error) {
    console.error('Gemini API Error:', error);
    // Fallback to simple responses if Gemini fails
    return generateFallbackResponse(message, userRole, context);
  }
};

// Fallback response function (original logic)
const generateFallbackResponse = (message, userRole, context = 'general') => {
  const lowerMessage = message.toLowerCase();
  
  // Medical-related responses
  if (lowerMessage.includes('appointment') || lowerMessage.includes('book')) {
    if (userRole === 'patient') {
      return "To book an appointment, go to the 'Book Appointment' section, select your preferred doctor, choose an available time slot, and provide the reason for your visit. You'll receive a confirmation once the doctor accepts your request.";
    } else {
      return "You can view and manage appointments in your dashboard. Pending appointments require your approval or rejection.";
    }
  }
  
  if (lowerMessage.includes('report') || lowerMessage.includes('result')) {
    if (userRole === 'patient') {
      return "Your medical reports and lab results can be found in the 'Reports' section. You can view them online or download them as PDF files. If you have questions about your results, please consult with your doctor.";
    } else {
      return "You can generate disease prediction reports using the AI analysis tool. Upload the patient's medical images and the system will provide detailed analysis with recommendations.";
    }
  }
  
  if (lowerMessage.includes('symptom') || lowerMessage.includes('pain') || lowerMessage.includes('fever')) {
    return "I understand you're experiencing symptoms. While I can provide general information, it's important to consult with a healthcare professional for proper diagnosis and treatment. Please book an appointment with a doctor for personalized medical advice.";
  }
  
  if (lowerMessage.includes('medicine') || lowerMessage.includes('medication') || lowerMessage.includes('drug')) {
    return "For medication-related questions, please consult with your doctor or pharmacist. They can provide accurate information about dosages, side effects, and drug interactions based on your specific medical history.";
  }
  
  if (lowerMessage.includes('emergency') || lowerMessage.includes('urgent')) {
    return "If this is a medical emergency, please call emergency services immediately (911 or your local emergency number). For urgent but non-emergency medical concerns, contact your doctor directly or visit the nearest urgent care facility.";
  }
  
  // General healthcare responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('help')) {
    return `Hello! I'm here to help you with your healthcare needs. I can assist with information about appointments, reports, general health questions, and navigating the platform. How can I help you today?`;
  }
  
  if (lowerMessage.includes('doctor') || lowerMessage.includes('specialist')) {
    return "Our platform has qualified doctors from various specializations. You can browse available doctors, view their profiles, qualifications, and book appointments based on your needs.";
  }
  
  if (lowerMessage.includes('lab') || lowerMessage.includes('test')) {
    return "Lab reports and test results are shared by your doctor through the platform. You can view and download them from your reports section. If you need to schedule lab tests, please discuss this with your doctor during your appointment.";
  }
  
  // Default response
  return "I'm here to help with your healthcare questions. You can ask me about appointments, medical reports, general health information, or how to use the platform. For specific medical advice, please consult with a qualified healthcare professional.";
};

// @route   POST /api/chat/message
// @desc    Send message to AI assistant
// @access  Private
router.post('/message', auth, async (req, res) => {
  try {
    const { message, context = 'general' } = req.body;
    
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Message is required' 
      });
    }

    // Generate AI response
    const aiResponse = await generateAIResponse(message, req.user.role, context);
    
    // Save chat message
    const chatMessage = new ChatMessage({
      user: req.user._id,
      message: message.trim(),
      response: aiResponse,
      context
    });

    await chatMessage.save();

    res.json({
      success: true,
      message: 'Message sent successfully',
      response: aiResponse,
      chatId: chatMessage._id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Error processing your message' 
    });
  }
});

// @route   GET /api/chat/history
// @desc    Get chat history for user
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const chatHistory = await ChatMessage.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ChatMessage.countDocuments({ user: req.user._id });

    res.json({
      success: true,
      chatHistory: chatHistory.reverse(), // Reverse to show oldest first
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Error retrieving chat history' 
    });
  }
});

// @route   PUT /api/chat/:id/resolve
// @desc    Mark chat message as resolved
// @access  Private
router.put('/:id/resolve', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const chatMessage = await ChatMessage.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { isResolved: true },
      { new: true }
    );

    if (!chatMessage) {
      return res.status(404).json({ 
        success: false, 
        message: 'Chat message not found' 
      });
    }

    res.json({
      success: true,
      message: 'Chat message marked as resolved',
      chatMessage
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Error updating chat message' 
    });
  }
});

// @route   DELETE /api/chat/clear
// @desc    Clear chat history for user
// @access  Private
router.delete('/clear', auth, async (req, res) => {
  try {
    await ChatMessage.deleteMany({ user: req.user._id });

    res.json({
      success: true,
      message: 'Chat history cleared successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Error clearing chat history' 
    });
  }
});

module.exports = router;