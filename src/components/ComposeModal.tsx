import { useState } from 'react';
import { X, Send, Sparkles, Loader2 } from 'lucide-react';
import { composeEmailAI, sendEmail } from '../api/client';

interface ComposeModalProps {
    onClose: () => void;
    onSendSuccess?: () => void;
    settings: any;
}

export function ComposeModal({ onClose, onSendSuccess, settings }: ComposeModalProps) {
    const [recipient, setRecipient] = useState('');
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState(settings.signature ? `\n\n${settings.signature}` : '');
    const [isPreparing, setIsPreparing] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePrepare = async () => {
        if (!content.trim()) return;
        setIsPreparing(true);
        setError(null);
        try {
            const result = await composeEmailAI(
                content,
                'professional',
                settings.model,
                settings.openRouterKey
            );
            let genContent = result.formatted_body;
            if (settings.signature && !genContent.includes(settings.signature)) {
                genContent = `${genContent}\n\n${settings.signature}`;
            }
            setContent(genContent);
        } catch (err: any) {
            setError(err.message || 'Failed to format email');
        } finally {
            setIsPreparing(false);
        }
    };

    const handleSend = async () => {
        if (!recipient || !subject || !content) {
            setError('Please fill in all fields');
            return;
        }
        setIsSending(true);
        setError(null);
        try {
            await sendEmail(
                recipient,
                subject,
                content,
                settings.gmailEmail,
                settings.gmailPassword
            );
            if (onSendSuccess) onSendSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to send email');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-4 border-b flex items-center justify-between bg-gray-50/50">
                    <h2 className="text-lg font-semibold text-gray-800">New Message</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <div className="p-6 space-y-4 overflow-y-auto">
                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Recipient</label>
                        <input
                            type="email"
                            placeholder="email@example.com"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                            value={recipient}
                            onChange={(e) => setRecipient(e.target.value)}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Subject</label>
                        <input
                            type="text"
                            placeholder="What is this about?"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Message Content</label>
                        <textarea
                            placeholder="Write your rough notes or draft here..."
                            className="w-full h-64 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t bg-gray-50/50 flex items-center justify-between gap-3">
                    <button
                        onClick={handlePrepare}
                        disabled={isPreparing || !content.trim()}
                        className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-blue-700 hover:bg-blue-50 disabled:opacity-50 transition-all font-medium border border-blue-200 group"
                    >
                        {isPreparing ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        )}
                        <span>Prepare with AI</span>
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={onClose}
                            className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-all font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={isSending || !recipient || !subject || !content}
                            className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20 font-medium"
                        >
                            {isSending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                            <span>Send Email</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
