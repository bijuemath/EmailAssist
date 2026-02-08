import { AlertTriangle, CheckCircle, Mail, MessageCircle, Clock } from 'lucide-react';
import type { Email } from '../types';

interface TimelineViewProps {
    email: Email;
}

export function TimelineView({ email }: TimelineViewProps) {
    // Mock timeline data based on email intent for demonstration
    const events = [
        {
            id: 1,
            type: 'email-received',
            title: 'Initial Inquiry Received',
            date: '5 days ago',
            icon: Mail,
            color: 'bg-blue-500',
        },
        {
            id: 2,
            type: 'internal-note',
            title: 'Ticket Created #4829',
            date: '5 days ago',
            icon: CheckCircle,
            color: 'bg-green-500',
        },
        {
            id: 3,
            type: 'gap',
            title: 'No activity for 4 days',
            date: '4-day gap',
            icon: Clock,
            color: 'bg-gray-300',
            warning: true,
        },
        {
            id: 4,
            type: 'escalation',
            title: 'Escalation Received',
            date: 'Today',
            icon: AlertTriangle,
            color: 'bg-red-500',
            highlight: true,
        },
    ];

    if (email.intent !== 'escalation' && email.intent !== 'follow-up') {
        return null;
    }

    return (
        <div className="border-t border-gray-200 p-6 bg-gray-50">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center">
                <MessageCircle className="w-4 h-4 mr-2 text-gray-500" />
                Thread Timeline & Activity
            </h3>

            <div className="relative">
                {/* Vertical Line */}
                <div className="absolute top-0 bottom-0 left-4 w-0.5 bg-gray-200"></div>

                <div className="space-y-6">
                    {events.map((event) => (
                        <div key={event.id} className="relative flex items-start group">
                            {/* Icon */}
                            <div
                                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-sm z-10 ${event.warning ? 'bg-amber-100 text-amber-600' : event.highlight ? 'bg-red-100 text-red-600' : 'bg-white text-gray-500'
                                    }`}
                            >
                                <event.icon className="w-4 h-4" />
                            </div>

                            {/* Content */}
                            <div className="ml-4 flex-1">
                                <div className="flex justify-between items-center">
                                    <h4
                                        className={`text-sm font-medium ${event.warning ? 'text-amber-700' : event.highlight ? 'text-red-700' : 'text-gray-900'
                                            }`}
                                    >
                                        {event.title}
                                    </h4>
                                    <span className="text-xs text-gray-500">{event.date}</span>
                                </div>
                                {event.warning && (
                                    <div className="mt-1 p-2 bg-amber-50 border border-amber-100 rounded text-xs text-amber-800 flex items-center">
                                        <AlertTriangle className="w-3 h-3 mr-1.5" />
                                        Response Gap Warning: SLA at risk.
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Suggestion Cards */}
            <div className="mt-6 flex space-x-3">
                <div className="flex-1 bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-blue-500">
                    <div className="text-xs font-bold text-blue-600 mb-1 uppercase">Recommended Action</div>
                    <div className="text-sm font-medium text-gray-900">Send "Apology & Status Update"</div>
                    <p className="text-xs text-gray-500 mt-1">Addresses the 4-day silence and provides ticket status.</p>
                </div>
                <div className="flex-1 bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-purple-500">
                    <div className="text-xs font-bold text-purple-600 mb-1 uppercase">Alternative</div>
                    <div className="text-sm font-medium text-gray-900">Escalate to Engineering Lead</div>
                    <p className="text-xs text-gray-500 mt-1">Forward thread to internal engineering queue.</p>
                </div>
            </div>
        </div>
    );
}
