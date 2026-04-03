import { useState } from 'react';
import type { Email } from '../types';
import { IntentBadge } from './IntentBadge';
import { TimelineView } from './TimelineView';
import { Clock, AlertCircle, Eye, EyeOff } from 'lucide-react';

interface EmailDetailProps {
    email: Email;
}

export function EmailDetail({ email }: EmailDetailProps) {
    const [showFull, setShowFull] = useState(false);

    const displayBody = showFull ? email.body : (email.cleanBody || email.body);

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white min-w-[400px]">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start mb-4">
                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">
                        {email.subject}
                    </h1>
                    <div className="flex items-center space-x-2">
                        {email.cleanBody && email.cleanBody !== email.body && (
                            <button
                                onClick={() => setShowFull(!showFull)}
                                className="flex items-center space-x-1 px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-100 rounded hover:bg-blue-100 transition-colors"
                            >
                                {showFull ? (
                                    <><EyeOff className="w-3.5 h-3.5" /> <span>Show Clean</span></>
                                ) : (
                                    <><Eye className="w-3.5 h-3.5" /> <span>Show Full</span></>
                                )}
                            </button>
                        )}
                        <IntentBadge intent={email.intent} />
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                            {email.sender.charAt(0)}
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-gray-900">
                                {email.sender} <span className="text-gray-500 font-normal">&lt;{email.senderEmail}&gt;</span>
                            </div>
                            <div className="text-xs text-gray-500 flex items-center mt-0.5">
                                <Clock className="w-3 h-3 mr-1" />
                                {email.timestamp}
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Summary Card */}
                {email.threadSummary && (
                    <div className="mt-6 bg-purple-50 border border-purple-100 rounded-lg p-3 flex items-start space-x-3">
                        <AlertCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-xs font-bold text-purple-800 uppercase tracking-wide mb-1">AI Summary</h4>
                            <p className="text-sm text-purple-900 leading-relaxed">
                                {email.threadSummary}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto">
                {email.allThreadEmails && email.allThreadEmails.length > 0 ? (
                    <div className="space-y-4 p-4">
                        {email.allThreadEmails.map((msg, idx) => (
                            <div key={msg.id} className={`p-6 border rounded-xl ${idx === 0 ? 'bg-white shadow-sm border-blue-100' : 'bg-gray-50 border-gray-100'}`}>
                                <div className="flex justify-between items-center mb-4 text-xs text-gray-500">
                                    <span className="font-semibold">{msg.sender}</span>
                                    <span>{msg.timestamp}</span>
                                </div>
                                <div className="prose max-w-none text-gray-800 whitespace-pre-wrap break-words leading-relaxed text-sm">
                                    {showFull ? msg.body : (msg.cleanBody || msg.body)}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-8 prose max-w-none text-gray-800 whitespace-pre-wrap break-words leading-relaxed">
                        {displayBody}
                    </div>
                )}

                <TimelineView email={email} />
            </div>
        </div>
    );
}
