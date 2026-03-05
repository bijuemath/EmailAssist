import { useState, useEffect } from 'react';
import type { Email } from '../types';
import { Sparkles, RefreshCw, Send, Copy, Scissors } from 'lucide-react';
import { processEmailAI, sendEmail, updateEmailMetadata } from '../api/client';

interface AIDraftPanelProps {
    email: Email;
    onClose?: () => void;
    onSendSuccess?: () => void;
    settings: any;
    onUpdateEmail: (email: Email) => void;
}

export function AIDraftPanel({ email, settings, onUpdateEmail, onSendSuccess }: AIDraftPanelProps) {
    const [loading, setLoading] = useState(false);
    const [draft, setDraft] = useState('');
    const [tone, setTone] = useState<'formal' | 'neutral' | 'friendly'>('neutral');

    const handleAIGenerate = async (targetTone: 'formal' | 'neutral' | 'friendly' = tone) => {
        if (!settings.openRouterKey) {
            alert('Please set your OpenRouter API Key in Settings.');
            return;
        }

        const processingEmailId = email.id;
        setLoading(true);
        try {
            const result = await processEmailAI(
                email.cleanBody || email.body,
                targetTone,
                settings.model,
                settings.openRouterKey,
                email.timestamp
            );

            // Only update if we are still viewing the same email
            if (processingEmailId === email.id) {
                let genResponse = result.response;
                if (settings.signature && !genResponse.includes(settings.signature)) {
                    genResponse = `${genResponse}\n\n${settings.signature}`;
                }
                setDraft(genResponse);

                // Update email with AI summary, intent, timeline, and actions if available
                const updatedEmail = {
                    ...email,
                    threadSummary: result.summary || email.threadSummary,
                    intent: result.intent || email.intent,
                    timeline: result.timeline || email.timeline,
                    actions: result.actions || email.actions,
                    sentiment: result.sentiment ?? email.sentiment,
                    is_deal: result.is_deal ?? email.is_deal,
                };

                onUpdateEmail(updatedEmail);

                // Persist to backend metadata
                await updateEmailMetadata(email.id, {
                    intent: result.intent,
                    sentiment: result.sentiment,
                    is_deal: result.is_deal,
                    threadSummary: result.summary
                });
            }
        } catch (error) {
            console.error('AI Generation failed:', error);
            // Don't alert if it was just a stale request
            if (processingEmailId === email.id) {
                alert('AI Generation failed. Check your API key and network.');
            }
        } finally {
            if (processingEmailId === email.id) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        if (email) {
            handleAIGenerate();
        }
    }, [email.id]);

    const handleToneChange = (t: 'formal' | 'neutral' | 'friendly') => {
        setTone(t);
        handleAIGenerate(t);
    };

    const handleRegenerate = () => {
        handleAIGenerate();
    };

    const handleShorten = () => {
        // Simple client-side shortening for now, or could call AI again with "shorten" instruction
        setDraft((prev) => prev.split('\n').slice(0, Math.ceil(prev.split('\n').length / 2)).join('\n'));
    };

    const handleSend = async () => {
        if (!settings.gmailEmail || !settings.gmailPassword) {
            alert('Please check your Gmail credentials in Settings.');
            return;
        }

        if (!draft) {
            alert('No draft to send.');
            return;
        }

        setLoading(true);
        try {
            await sendEmail(
                email.senderEmail,
                `Re: ${email.subject}`,
                draft,
                settings.gmailEmail,
                settings.gmailPassword
            );
            if (onSendSuccess) onSendSuccess();
            alert('Reply sent successfully!');
        } catch (error) {
            console.error('Failed to send reply:', error);
            alert('Failed to send reply. Please check your Gmail App Password.');
        } finally {
            setLoading(false);
        }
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
                            onClick={() => handleToneChange(t)}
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
                        <div className="space-y-4 animate-pulse p-4 border rounded-lg h-[420px]">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </div>
                    ) : (
                        <textarea
                            className="w-full h-[420px] p-4 text-sm text-gray-800 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none leading-relaxed"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="AI is generating draft..."
                        />
                    )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pb-2">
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
                <button
                    onClick={handleSend}
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 rounded-lg text-sm font-semibold text-white hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50"
                >
                    <Send className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
                    <span>{loading ? 'Sending...' : 'Send Reply'}</span>
                </button>
                <button className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">
                    <Copy className="w-4 h-4" />
                    <span>Copy to Clipboard</span>
                </button>
            </div>
        </div>
    );
}

