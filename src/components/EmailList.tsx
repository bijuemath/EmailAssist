import { useState } from 'react';
import type { Email, FilterType } from '../types';
import { IntentBadge } from './IntentBadge';
import { Search } from 'lucide-react';

interface EmailListProps {
    emails: Email[];
    selectedId?: string;
    onSelect: (email: Email) => void;
}

export function EmailList({ emails, selectedId, onSelect }: EmailListProps) {
    const [filter, setFilter] = useState<FilterType>('all');
    const [search, setSearch] = useState('');

    const filteredEmails = emails.filter((email) => {
        const matchesFilter = filter === 'all' || email.intent === filter;
        const matchesSearch =
            email.sender.toLowerCase().includes(search.toLowerCase()) ||
            email.subject.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-200 w-96 flex-shrink-0">
            <div className="p-4 border-b border-gray-200 space-y-3">
                <h2 className="text-lg font-semibold text-gray-800">Inbox</h2>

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
                        className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gra-50 transition-colors ${selectedId === email.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'
                            }`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className={`text-sm font-semibold ${email.read ? 'text-gray-700' : 'text-gray-900'}`}>
                                {email.sender}
                            </span>
                            <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{email.timestamp}</span>
                        </div>

                        <h3 className={`text-sm mb-1 truncate ${email.read ? 'font-medium text-gray-700' : 'font-bold text-gray-900'}`}>
                            {email.subject}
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
