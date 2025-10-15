"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Bot, Send, Sparkles } from "lucide-react";

export default function AIAssistantClient() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: "Hi there! I'm your AI parenting assistant. I can help you with questions about baby care, feeding schedules, sleep patterns, and more. What would you like to know?",
      timestamp: '2024-01-01T12:00:00.000Z' // Static timestamp to prevent hydration mismatch
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');

  const quickQuestions = [
    "How often should my 5-week-old eat?",
    "Is it normal for my baby to sleep 3 hours at a time?",
    "What are signs of proper weight gain?",
    "When should I start tummy time?",
    "How do I know if my baby is getting enough milk?"
  ];

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const newUserMessage = {
      id: messages.length + 1,
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    // Add user message immediately
    setMessages(prev => [...prev, newUserMessage]);
    const currentInput = inputMessage;
    setInputMessage('');

    // Add loading message
    const loadingMessage = {
      id: messages.length + 2,
      type: 'ai',
      content: '🤔 Thinking...',
      timestamp: new Date().toISOString(),
      isLoading: true
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      // Send to real AI API with conversation history
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentInput,
          conversationHistory: messages.filter(msg => !msg.isLoading) // Don't include loading messages
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiResponse = {
          id: messages.length + 2,
          type: 'ai',
          content: data.response,
          timestamp: data.timestamp
        };

        // Replace loading message with actual response
        setMessages(prev => prev.map(msg => 
          msg.isLoading ? aiResponse : msg
        ));
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorResponse = {
        id: messages.length + 2,
        type: 'ai',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment, or consult your healthcare provider for immediate assistance.",
        timestamp: new Date().toISOString()
      };

      // Replace loading message with error response
      setMessages(prev => prev.map(msg => 
        msg.isLoading ? errorResponse : msg
      ));
    }
  };

  const handleQuickQuestion = async (question) => {
    const newUserMessage = {
      id: messages.length + 1,
      type: 'user',
      content: question,
      timestamp: new Date().toISOString()
    };

    // Add user message immediately
    setMessages(prev => [...prev, newUserMessage]);

    // Add loading message
    const loadingMessage = {
      id: messages.length + 2,
      type: 'ai',
      content: '🤔 Thinking...',
      timestamp: new Date().toISOString(),
      isLoading: true
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      // Send to real AI API with conversation history
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: question,
          conversationHistory: messages.filter(msg => !msg.isLoading) // Don't include loading messages
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiResponse = {
          id: messages.length + 2,
          type: 'ai',
          content: data.response,
          timestamp: data.timestamp
        };

        // Replace loading message with actual response
        setMessages(prev => prev.map(msg => 
          msg.isLoading ? aiResponse : msg
        ));
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorResponse = {
        id: messages.length + 2,
        type: 'ai',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment, or consult your healthcare provider for immediate assistance.",
        timestamp: new Date().toISOString()
      };

      // Replace loading message with error response
      setMessages(prev => prev.map(msg => 
        msg.isLoading ? errorResponse : msg
      ));
    }
  };

  const getQuickResponse = (question) => {
    const responses = {
      "How often should my 5-week-old eat?": "At 5 weeks old, babies typically eat every 2-3 hours, or about 8-12 times in 24 hours. Breastfed babies may eat more frequently than formula-fed babies. Watch for hunger cues like rooting, lip smacking, or bringing hands to mouth.",
      "Is it normal for my baby to sleep 3 hours at a time?": "Yes, 3-hour sleep stretches are normal for a 5-week-old baby. Newborns typically sleep 14-17 hours per day in short bursts. As long as your baby is gaining weight and has regular wet diapers, these sleep patterns are healthy.",
      "What are signs of proper weight gain?": "Signs of proper weight gain include: steady increase on growth charts, baby seems satisfied after feeds, regular wet/dirty diapers (6+ wet diapers per day), and your healthcare provider is satisfied with progress during checkups.",
      "When should I start tummy time?": "You can start tummy time from birth! Begin with 2-3 minutes, 2-3 times a day when baby is awake and alert. Gradually increase to 15-30 minutes total by 2 months. Always supervise and stop if baby becomes fussy.",
      "How do I know if my baby is getting enough milk?": "Signs baby is getting enough milk: 6+ wet diapers per day, steady weight gain, baby seems content after feeds, and you can hear swallowing during feeding. Your pediatrician will track weight gain at regular visits."
    };
    return responses[question] || "That's a great question! Every baby is unique, so I'd recommend discussing this with your pediatrician for personalized guidance based on your baby's specific needs.";
  };

  return (
    <div className="container-xl py-4">
      <div className="d-flex align-items-center mb-4">
        <div className="rounded-3 bg-primary bg-opacity-10 p-3 me-3">
          <Bot className="text-primary" size={32} />
        </div>
        <div>
          <h1 className="h2 mb-1">AI Parenting Assistant</h1>
          <p className="text-muted mb-0">Get instant answers to your parenting questions</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Chat Interface */}
        <div className="col-lg-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-0">
                {/* Messages */}
                <div className="p-4" style={{ height: '500px', overflowY: 'auto' }}>
                  {messages.map((message) => (
                    <div key={message.id} className={`mb-3 d-flex ${message.type === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                      <div className={`rounded-3 p-3 max-width-75 ${
                        message.type === 'user' 
                          ? 'bg-primary text-white' 
                          : 'bg-light'
                      }`} style={{ maxWidth: '75%' }}>
                        {message.type === 'ai' && (
                          <div className="d-flex align-items-center mb-2">
                            <Bot size={16} className="me-2" />
                            <small className="fw-medium">AI Assistant</small>
                            {message.isLoading && (
                              <div className="spinner-border spinner-border-sm ms-2" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                            )}
                          </div>
                        )}
                        <div dangerouslySetInnerHTML={{ __html: message.content }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input */}
                <div className="border-top p-3">
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ask me anything about baby care..."
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button 
                      className="btn btn-primary" 
                      type="button"
                      onClick={handleSendMessage}
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Questions */}
        <div className="col-lg-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h5 className="card-title d-flex align-items-center mb-3">
                  <Sparkles className="me-2" size={20} />
                  Quick Questions
                </h5>
                <div className="d-grid gap-2">
                  {quickQuestions.map((question, index) => (
                    <button
                      key={index}
                      className="btn btn-outline-primary text-start"
                      onClick={() => handleQuickQuestion(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-4"
          >
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="card-title mb-3">💡 Tips for Better Answers</h6>
                <ul className="list-unstyled small">
                  <li className="mb-2">• Include your baby's age</li>
                  <li className="mb-2">• Be specific about symptoms or concerns</li>
                  <li className="mb-2">• Mention any relevant medical history</li>
                  <li className="mb-0">• Always consult your pediatrician for medical advice</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}