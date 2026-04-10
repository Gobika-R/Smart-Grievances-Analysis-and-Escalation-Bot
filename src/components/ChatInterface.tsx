import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon } from 'lucide-react';
import { ChatMessage } from '../types';
import { generateChatbotResponse, analyzeComplaintWithGemini } from '../services/gemini';
import { createComplaint, getStaffByDepartment } from '../services/firestore';
import { selectStaffForComplaint } from '../services/aiAssignment';
import { useAuth } from '../contexts/AuthContext';

interface ChatInterfaceProps {
  onComplaintSubmitted: () => void;
}

export function ChatInterface({ onComplaintSubmitted }: ChatInterfaceProps) {
  const { userData } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [complaintFiled, setComplaintFiled] = useState(false);
  const [followUpCount, setFollowUpCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || complaintFiled) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: input,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Gather all user messages so far
      const userMessages = messages
        .filter((m) => m.sender === 'user')
        .map((m) => m.message)
        .concat([input])
        .join(' ');

      // Analyze with Gemini to see if enough info is present
      const analysis = await analyzeComplaintWithGemini(userMessages);
      
      // Minimum word count validation - prevent single words or greetings
      const wordCount = userMessages.trim().split(/\s+/).length;
      
      // Stricter heuristic: Require specific details for certain categories
      let enoughInfo = false;
      if (analysis.summary && analysis.summary.length > 30 && wordCount >= 5) {
        // Check for greetings or generic messages
        const isGreeting = /^(hi|hello|hey|thanks|thank you|ok|okay|yes|no|sure)$/i.test(userMessages.trim());
        
        if (isGreeting) {
          enoughInfo = false;
        } else if (analysis.category === 'INFRASTRUCTURE') {
          // Require a room/location for infrastructure
          enoughInfo = /room|block|lab|hall|building|floor|number|no\.|class/i.test(analysis.summary);
        } else if (analysis.category === 'ACADEMIC' && /staff|teacher|faculty|professor|sir|madam|instructor/i.test(analysis.summary)) {
          // Require a staff name or subject for academic/staff complaints
          enoughInfo = /[A-Z][a-z]+(\s[A-Z][a-z]+)+/.test(analysis.summary) || /subject|class|course/i.test(analysis.summary);
        } else {
          // For other categories, check length and word count
          enoughInfo = analysis.summary.length > 50 && wordCount >= 8;
        }
      }

      // Dynamic follow-up logic using Gemini
      let followUp = '';
      if (!enoughInfo && followUpCount < 5) {
        // Use Gemini to generate a context-aware follow-up question
        try {
          const contextMessages = messages.filter((m) => m.sender === 'user').map((m) => m.message).concat([input]);
          followUp = await generateChatbotResponse(
            userMessages,
            contextMessages
          );
        } catch (e) {
          followUp = 'Could you please provide a few more details about your issue? (e.g., location, time, or any specific problem)';
        }
      }

      if (enoughInfo) {
        if (userData) {
          const staffList = await getStaffByDepartment(userData.department);
          const assignedAdmin = selectStaffForComplaint(staffList, analysis.urgency);

          // Remove undefined staff fields before saving
          const complaintData: any = {
            studentId: userData.uid,
            studentName: userData.name,
            studentEmail: userData.email,
            studentDepartment: userData.department,
            title: analysis.summary,
            description: analysis.summary, // Use only the summary
            category: analysis.category,
            urgency: analysis.urgency,
            sentiment: analysis.sentiment,
            status: 'NOT_STARTED',
            department: userData.department,
            aiResponse: '', // Do not include AI response in complaint
            chatHistory: messages.concat(userMessage)
          };
          if (assignedAdmin?.uid) complaintData.assignedStaffId = assignedAdmin.uid;
          if (assignedAdmin?.name) complaintData.assignedStaffName = assignedAdmin.name;
          if (assignedAdmin?.email) complaintData.assignedStaffEmail = assignedAdmin.email;

          await createComplaint(complaintData);

          const confirmationMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            sender: 'bot',
            message: 'Thank you, your complaint has been filed and will be addressed soon by the appropriate staff.',
            timestamp: new Date()
          };
          setMessages((prev) => [...prev, confirmationMessage]);
          setComplaintFiled(true);
          setLoading(false);
          setFollowUpCount(0);
          return;
        }
      } else {
        // Not enough info, ask a follow-up
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          message: followUp,
          timestamp: new Date()
        };
        setMessages((prev) => [...prev, botMessage]);
        setFollowUpCount((c) => c + 1);
      }
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-2xl mx-auto bg-white rounded-xl shadow border border-gray-200 flex flex-col h-[70vh] min-h-[400px]" style={{ marginTop: 32 }}>
      <header className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-4 rounded-t-xl flex items-center gap-3">
        <Bot className="w-7 h-7" />
        <div>
          <h3 className="font-semibold text-lg">File a Grievance</h3>
          <p className="text-xs text-blue-100">Describe your issue below. The assistant will help you provide all required details.</p>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar" style={{ background: '#f8fafc' }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-5 py-3 rounded-lg shadow-sm ${
                msg.sender === 'bot'
                  ? 'bg-gray-100 text-gray-800 rounded-bl-none'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-br-none'
              }`}
              style={{ wordBreak: 'break-word' }}
            >
              <p className="text-base leading-relaxed">{msg.message}</p>
              <p className="text-xs mt-1 text-right opacity-60">
                {msg.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-5 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form
        className="w-full border-t border-gray-200 bg-white flex items-center gap-3 px-6 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ borderBottomLeftRadius: '0.75rem', borderBottomRightRadius: '0.75rem' }}
      >
        <textarea
          className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 text-base resize-none min-h-[48px] max-h-[120px]"
          placeholder={complaintFiled ? "Complaint filed. Thank you!" : "Describe your issue..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading || complaintFiled}
          rows={1}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg text-base font-semibold hover:bg-blue-700 disabled:opacity-50"
          disabled={loading || complaintFiled}
          style={{ minHeight: '48px' }}
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </section>
  );
}


