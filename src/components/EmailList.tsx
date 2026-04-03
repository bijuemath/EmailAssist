import { useState } from 'react';
import type { Email, FilterType, Intent } from '../types';
import { IntentBadge } from './IntentBadge';
import { Search, RefreshCw } from 'lucide-react';

interface EmailListProps {
    emails: Email[];
    selectedId?: string;
    onSelect: (email: Email | null) => void;
    onToggleRead?: (id: string, read: boolean) => void;
    onSync?: () => void;
    isSyncing?: boolean;
}

export function EmailList({ emails, selectedId, onSelect, onToggleRead, onSync, isSyncing }: EmailListProps) {
    const [filter, setFilter] = useState<FilterType>('all');
    const [search, setSearch] = useState('');

    const intentPriority: Record<Intent, number> = {
        'escalation': 5,
        'quote-request': 4,
        'follow-up': 3,
        'thank-you': 2,
        'general': 1
    };

    // Grouping logic: Show only one entry per subject thread
    const normalizeSubject = (s: string) => {
        let subject = s || '';
        // Repeatedly strip prefixes while they match (e.g. "Re: Re: Subject" -> "Subject")
        while (subject.match(/^(re|fwd|fw|re\[\d+\]|fwd\[\d+\]):\s*/i)) {
            subject = subject.replace(/^(re|fwd|fw|re\[\d+\]|fwd\[\d+\]):\s*/i, '');
        }
        return subject.trim();
    };

    const groupedEmails = emails.reduce((acc, email) => {
        const subject = normalizeSubject(email.subject);
        if (!acc[subject]) {
            acc[subject] = {
                latestEmail: email,
                allEmails: [email],
                count: 1,
                topIntent: email.intent
            };
        } else {
            acc[subject].allEmails.push(email);
            acc[subject].count += 1;

            // Inherit the highest priority intent
            if (intentPriority[email.intent] > intentPriority[acc[subject].topIntent]) {
                acc[subject].topIntent = email.intent;
            }

            // Update latest if this one is newer
            if (new Date(email.timestamp) > new Date(acc[subject].latestEmail.timestamp)) {
                acc[subject].latestEmail = email;
            }
        }
        return acc;
    }, {} as Record<string, { latestEmail: Email; allEmails: Email[]; count: number; topIntent: Intent }>);

    const filteredEmails = Object.values(groupedEmails)
        .map(group => ({
            ...group.latestEmail,
            intent: group.topIntent, // The thread inherits the top intent
            threadCount: group.count,
            allThreadEmails: group.allEmails.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        }))
        .filter((email) => {
            const matchesFilter = filter === 'all' || email.intent === filter;
            const matchesSearch =
                email.sender.toLowerCase().includes(search.toLowerCase()) ||
                email.subject.toLowerCase().includes(search.toLowerCase());
            return matchesFilter && matchesSearch;
        })
        .sort((a, b) => {
            const timeA = new Date(a.timestamp).getTime();
            const timeB = new Date(b.timestamp).getTime();
            return timeB - timeA;
        });

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-200 w-96 flex-shrink-0">
            <div className="p-4 border-b border-gray-200 space-y-3">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Inbox</h2>
                    <button
                        onClick={onSync}
                        disabled={isSyncing}
                        className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${isSyncing ? 'animate-spin' : ''}`}
                        title="Sync Emails"
                    >
                        <RefreshCw className="w-4 h-4 text-gray-600" />
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search emails..."
                        className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Filters */}
                <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                    <FilterButton active={filter === 'all'} onClick={() => setFilter('all')} label="All" />
                    <FilterButton active={filter === 'quote-request'} onClick={() => setFilter('quote-request')} label="Quotes" />
                    <FilterButton active={filter === 'follow-up'} onClick={() => setFilter('follow-up')} label="Follow-ups" />
                    <FilterButton active={filter === 'escalation'} onClick={() => setFilter('escalation')} label="Escalations" />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {filteredEmails.map((email) => (
                    <div
                        key={email.id}
                        onClick={() => onSelect(email)}
                        className={`group p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors relative ${selectedId === email.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'}`}
                    >
                        {!email.read && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-blue-600 rounded-full shadow-sm" />
                        )}
                        <div className="flex justify-between items-start mb-1">
                            <div className="flex items-center space-x-2">
                                <span className={`text-sm font-semibold ${email.read ? 'text-gray-700' : 'text-gray-900'}`}>
                                    {email.sender}
                                </span>
                                {email.read && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleRead?.(email.id, false);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 text-[10px] text-blue-600 hover:underline"
                                    >
                                        Mark unread
                                    </button>
                                )}
                            </div>
                            <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{email.timestamp}</span>
                        </div>

                        <h3 className={`text-sm mb-1 truncate flex items-center justify-between ${email.read ? 'font-medium text-gray-700' : 'font-bold text-gray-900'}`}>
                            <span className="truncate">{email.subject}</span>
                            {(email as any).threadCount > 1 && (
                                <span className="ml-2 px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded-md flex-shrink-0">
                                    {(email as any).threadCount}
                                </span>
                            )}
                        </h3>

                        <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                            {email.preview}
                        </p>

                        <IntentBadge intent={email.intent} />
                    </div>
                ))}

                {filteredEmails.length === 0 && (
                    <div className="p-8 text-center text-gray-500 text-sm">
                        No emails found.
                    </div>
                )}
            </div>
        </div>
    );
}

function FilterButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors ${active
                ? 'bg-gray-800 text-white border-gray-800'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
        >
            {label}
        </button>
    );
}
