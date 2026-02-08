import { useState, useEffect } from 'react';
import type { Email } from '../types';
import { Sparkles, RefreshCw, Send, Copy, Scissors } from 'lucide-react';

interface AIDraftPanelProps {
    email: Email;
    onClose?: () => void;
}

export function AIDraftPanel({ email }: AIDraftPanelProps) {
    const [loading, setLoading] = useState(false);
    const [draft, setDraft] = useState('');
    const [tone, setTone] = useState<'formal' | 'neutral' | 'friendly'>('neutral');

    // Simulate AI generation when email changes
    useEffect(() => {
        setLoading(true);
        setDraft('');
        const timer = setTimeout(() => {
            setDraft(generateMockDraft(email, tone));
            setLoading(false);
        }, 1500);
        return () => clearTimeout(timer);
    }, [email, tone]);

    const handleRegenerate = () => {
        setLoading(true);
        setTimeout(() => {
            setDraft(generateMockDraft(email, tone));
            setLoading(false);
        }, 1000);
    };

    const handleShorten = () => {
        setDraft((prev) => 'Here is a shorter version.\n\n' + prev.split('\n').slice(0, 2).join('\n'));
    };

    return (
        <div className="flex flex-col h-full bg-white border-l border-gray-200 w-96 flex-shrink-0 shadow-xl z-10 transition-transform">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <h2 className="font-semibold text-gray-800">AI Assistant</h2>
                </div>
                <div className="text-xs text-gray-500">
                    Auto-Drafting...
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Tone Selector */}
                <div className="flex space-x-2 justify-center bg-gray-100 p-1 rounded-lg">
                    {(['formal', 'neutral', 'friendly'] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTone(t)}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${tone === t
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Draft Area */}
                <div className="relative">
                    {loading ? (
                        <div className="space-y-3 animate-pulse p-4 border rounded-lg h-64">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        </div>
                    ) : (
                        <textarea
                            className="w-full h-64 p-4 text-sm text-gray-800 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none leading-relaxed"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="AI is generating draft..."
                        />
                    )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                    <button
                        onClick={handleRegenerate}
                        disabled={loading}
                        className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span>Regenerate</span>
                    </button>
                    <button
                        onClick={handleShorten}
                        disabled={loading}
                        className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        <Scissors className="w-4 h-4" />
                        <span>Shorten</span>
                    </button>
                </div>
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-2">
                <button className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 rounded-lg text-sm font-semibold text-white hover:bg-blue-700 shadow-sm transition-colors">
                    <Send className="w-4 h-4" />
                    <span>Send Reply</span>
                </button>
                <button className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">
                    <Copy className="w-4 h-4" />
                    <span>Copy to Clipboard</span>
                </button>
            </div>
        </div>
    );
}

function generateMockDraft(email: Email, tone: string) {
    const greetings = tone === 'formal' ? 'Dear' : tone === 'friendly' ? 'Hi' : 'Hello';
    const closer = tone === 'formal' ? 'Sincerely,\nSupport Team' : tone === 'friendly' ? 'Best,\nSupport' : 'Regards,\nSupport';

    if (email.intent === 'quote-request') {
        return `${greetings} ${email.sender.split(' ')[0]},\n\nThank you for reaching out regarding the quote. We are currently reviewing your requirements for the Q1 supplies.\n\nOur sales team will prepare a detailed pricing proposal and send it over by Friday as requested.\n\nPlease let us know if there are any additional items you need.\n\n${closer}`;
    }
    if (email.intent === 'escalation') {
        return `${greetings} ${email.sender.split(' ')[0]},\n\nI apologize for the delay in resolving ticket #4829. I understand this is blocking your deployment and we are treating it with high priority.\n\nI have escalated this to our senior engineering team and will provide you with an update within 2 hours.\n\nThank you for your patience.\n\n${closer}`;
    }
    return `${greetings} ${email.sender.split(' ')[0]},\n\nThank you for your email. We have received your message regarding "${email.subject}".\n\nWe will review this and get back to you shortly.\n\n${closer}`;
}
