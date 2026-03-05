import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Bot, Loader2, MessageSquare, History, Settings } from 'lucide-react';
import { fetchChatResponse } from '../api/client';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export function SmartChat({ settings }: { settings: any }) {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hi! I'm your Smart Email Assistant. Ask me anything about your emails, like 'Summarize recent escalations' or 'Find emails about payment delays'.",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg: Message = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const data = await fetchChatResponse(userMsg.content, settings.model, settings.openRouterKey);
            const assistantMsg: Message = {
                role: 'assistant',
                content: data.response,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
            console.error('Chat failed:', error);
            const errorMsg: Message = {
                role: 'assistant',
                content: "I'm sorry, I encountered an error while processing your request. Please check your connection and API key.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col bg-gray-50 h-full relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-purple-100/30 rounded-full blur-3xl pointer-events-none"></div>

            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 p-6 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-200">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Smart Chat</h1>
                        <p className="text-xs text-gray-500 font-medium">Powered by Agentic RAG</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2 text-gray-400">
                    <History className="w-5 h-5 cursor-pointer hover:text-gray-600 transition-colors" />
                    <Settings className="w-5 h-5 cursor-pointer hover:text-gray-600 transition-colors" />
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                    >
                        <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3`}>
                            <div className={`p-2 rounded-lg shrink-0 ${msg.role === 'user' ? 'bg-blue-100 ml-3' : 'bg-gray-100 mr-3'}`}>
                                {msg.role === 'user' ? <User className="w-5 h-5 text-blue-600" /> : <Bot className="w-5 h-5 text-indigo-600" />}
                            </div>
                            <div
                                className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${msg.role === 'user'
                                    ? 'bg-blue-600 text-white rounded-tr-none'
                                    : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                                    }`}
                            >
                                <div className="whitespace-pre-wrap prose prose-sm max-w-none">
                                    {msg.content}
                                </div>
                                <div className={`text-[10px] mt-2 opacity-60 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start animate-in fade-in duration-300">
                        <div className="flex max-w-[80%] items-start space-x-3">
                            <div className="p-2 bg-gray-100 rounded-lg shrink-0 mr-3">
                                <Bot className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 rounded-tl-none">
                                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-transparent">
                <form
                    onSubmit={handleSend}
                    className="max-w-4xl mx-auto relative group"
                >
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-300"></div>
                    <div className="relative flex items-center bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden px-4 py-2">
                        <MessageSquare className="w-5 h-5 text-gray-400 mr-3" />
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your emails..."
                            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 text-gray-800 placeholder-gray-400"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className={`p-2.5 rounded-xl transition-all ${!input.trim() || isLoading
                                ? 'bg-gray-100 text-gray-400'
                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30'
                                }`}
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </form>
                <div className="max-w-4xl mx-auto px-4 mt-3 flex justify-center space-x-4">
                    <button
                        onClick={() => setInput("Summarize client escalations this week")}
                        className="text-[11px] text-gray-500 hover:text-blue-600 transition-colors bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm"
                    >
                        "Summarize escalations"
                    </button>
                    <button
                        onClick={() => setInput("Which emails mention payment delay?")}
                        className="text-[11px] text-gray-500 hover:text-blue-600 transition-colors bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm"
                    >
                        "Check for payment delays"
                    </button>
                </div>
            </div>
        </div>
    );
}
