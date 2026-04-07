import React, { useState, useEffect } from 'react';
import { Send, MessageCircle, Bot, Loader } from 'lucide-react';
import { useSendMessage, useChatHistory } from '../../hooks/useApi';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const ChatSupport = () => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [context, setContext] = useState('general');

  // API hooks
  const { data: chatHistory, isLoading: historyLoading } = useChatHistory({ limit: 50 });
  const sendMessageMutation = useSendMessage();

  // Load chat history on component mount
  useEffect(() => {
    if (chatHistory?.chatHistory) {
      const formattedMessages = [];
      
      // Add welcome message if no history
      if (chatHistory.chatHistory.length === 0) {
        formattedMessages.push({
          id: 'welcome',
          text: "Hello! I'm your AI healthcare assistant powered by Gemini. How can I help you today?",
          sender: 'ai',
          timestamp: new Date()
        });
      }
      
      // Format chat history
      chatHistory.chatHistory.forEach((chat, index) => {
        formattedMessages.push({
          id: `user-${chat._id}`,
          text: chat.message,
          sender: 'user',
          timestamp: new Date(chat.createdAt)
        });
        formattedMessages.push({
          id: `ai-${chat._id}`,
          text: chat.response,
          sender: 'ai',
          timestamp: new Date(chat.createdAt)
        });
      });
      
      setMessages(formattedMessages);
    }
  }, [chatHistory]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || sendMessageMutation.isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      text: message,
      sender: 'user',
      timestamp: new Date()
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    const currentMessage = message;
    setMessage('');

    try {
      // Send message to API
      const response = await sendMessageMutation.mutateAsync({
        message: currentMessage,
        context
      });

      // Add AI response
      const aiMessage = {
        id: `ai-${Date.now()}`,
        text: response.response,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      // Add error message
      const errorMessage = {
        id: `error-${Date.now()}`,
        text: "I'm sorry, I'm having trouble responding right now. Please try again later.",
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleQuickAction = (actionContext, actionMessage) => {
    setContext(actionContext);
    setMessage(actionMessage);
  };

  if (historyLoading) {
    return <LoadingSpinner text="Loading chat..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <MessageCircle className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Support Chat</h1>
            <p className="text-sm text-gray-600">Powered by Google Gemini AI</p>
          </div>
        </div>
      </div>

      <div className="card h-96 flex flex-col">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.sender === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {msg.sender === 'ai' && (
                  <div className="flex items-center space-x-2 mb-1">
                    <Bot className="h-4 w-4" />
                    <span className="text-xs font-medium">AI Assistant</span>
                  </div>
                )}
                <p className="text-sm">{msg.text}</p>
                <p className="text-xs opacity-75 mt-1">
                  {msg.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 p-4">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 form-input"
            />
            <button
              type="submit"
              disabled={sendMessageMutation.isLoading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendMessageMutation.isLoading ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{sendMessageMutation.isLoading ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button 
          onClick={() => handleQuickAction('appointment', 'How do I book an appointment?')}
          className="card p-4 text-left hover:bg-gray-50 transition-colors"
        >
          <h3 className="font-medium text-gray-900 mb-2">Book Appointment</h3>
          <p className="text-sm text-gray-600">Get help with booking appointments</p>
        </button>
        <button 
          onClick={() => handleQuickAction('reports', 'How can I view my medical reports?')}
          className="card p-4 text-left hover:bg-gray-50 transition-colors"
        >
          <h3 className="font-medium text-gray-900 mb-2">Medical Reports</h3>
          <p className="text-sm text-gray-600">Questions about your reports</p>
        </button>
        <button 
          onClick={() => handleQuickAction('health', 'I have some health questions')}
          className="card p-4 text-left hover:bg-gray-50 transition-colors"
        >
          <h3 className="font-medium text-gray-900 mb-2">General Health</h3>
          <p className="text-sm text-gray-600">General health information</p>
        </button>
      </div>
    </div>
  );
};

export default ChatSupport;