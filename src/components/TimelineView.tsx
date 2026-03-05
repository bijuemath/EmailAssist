import { AlertTriangle, CheckCircle, Mail, MessageCircle, Clock } from 'lucide-react';
import type { Email } from '../types';

interface TimelineViewProps {
    email: Email;
}

const iconMap: Record<string, any> = {
    'mail': Mail,
    'check-circle': CheckCircle,
    'clock': Clock,
    'alert-triangle': AlertTriangle,
    'message-circle': MessageCircle
};

export function TimelineView({ email }: TimelineViewProps) {
    // Collect all emails in the thread for the timeline
    const allEmailsInThread = email.allThreadEmails || [email];

    // Base events from AI if available, otherwise start with a list of received emails
    let events = email.timeline && email.timeline.length > 0 ? [...email.timeline] : [];

    // If we have multiple emails but the AI only gave us one milestone (or none), 
    // we should add "Email Received" for each email in the thread to the timeline.
    if (allEmailsInThread.length > 1) {
        // Find existing "email-received" or generic "received" milestones to avoid duplicates
        const existingReceivedTitles = new Set(events.map(e => e.title.toLowerCase()));

        allEmailsInThread.forEach((msg, idx) => {
            const title = idx === allEmailsInThread.length - 1 ? 'Initial Inquiry Received' : `Follow-up Received (${msg.sender})`;

            // Only add if not already clearly represented
            if (!existingReceivedTitles.has(title.toLowerCase())) {
                events.push({
                    id: 1000 + idx,
                    type: 'email-received',
                    title: title,
                    date: msg.timestamp,
                    icon: 'mail',
                    color: 'bg-blue-500',
                });
            }
        });
    }

    // Default mock data only if we truly have nothing
    if (events.length === 0) {
        events = [
            {
                id: 1,
                type: 'email-received',
                title: 'Email Received',
                date: email.timestamp,
                icon: 'mail',
                color: 'bg-blue-500',
            }
        ];
    }

    // Sort events by date if possible (very basic string comparison or timestamp)
    // For now, let's just make sure they appear.

    // Sort events to be chronological (or reverse depending on UI preference)
    events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Show timeline for everything now, as it's a core feature
    // if (email.intent !== 'escalation' && email.intent !== 'follow-up') {
    //     return null;
    // }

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
                    {events.map((event) => {
                        const IconComponent = iconMap[event.icon] || Mail;
                        return (
                            <div key={event.id} className="relative flex items-start group">
                                {/* Icon */}
                                <div
                                    className={`flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-sm z-10 ${event.warning ? 'bg-amber-100 text-amber-600' : event.highlight ? 'bg-red-100 text-red-600' : 'bg-white text-gray-500'
                                        }`}
                                >
                                    <IconComponent className="w-4 h-4" />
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
                        );
                    })}
                </div>
            </div>

            {/* Suggestion Cards */}
            <div className="mt-6 flex space-x-3">
                {email.actions && email.actions.length > 0 ? (
                    email.actions.map((action, idx) => (
                        <div key={idx} className={`flex-1 bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer border-l-4 ${action.type === 'recommended' ? 'border-l-blue-500' : 'border-l-purple-500'}`}>
                            <div className={`text-xs font-bold mb-1 uppercase ${action.type === 'recommended' ? 'text-blue-600' : 'text-purple-600'}`}>
                                {action.type === 'recommended' ? 'Recommended Action' : 'Alternative'}
                            </div>
                            <div className="text-sm font-medium text-gray-900">{action.title}</div>
                            <p className="text-xs text-gray-500 mt-1">{action.description}</p>
                        </div>
                    ))
                ) : (
                    <>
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
                    </>
                )}
            </div>
        </div>
    );
}
