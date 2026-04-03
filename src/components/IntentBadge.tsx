import type { Intent } from '../types';

interface IntentBadgeProps {
    intent: Intent;
}

const styles: Record<Intent, string> = {
    'quote-request': 'bg-purple-100 text-purple-700 border-purple-200',
    'escalation': 'bg-red-100 text-red-700 border-red-200',
    'follow-up': 'bg-blue-100 text-blue-700 border-blue-200',
    'thank-you': 'bg-green-100 text-green-700 border-green-200',
    'general': 'bg-gray-100 text-gray-700 border-gray-200',
};

const labels: Record<Intent, string> = {
    'quote-request': 'Quote Request',
    'escalation': 'Escalation',
    'follow-up': 'Follow-up',
    'thank-you': 'Thank You',
    'general': 'General',
};

export function IntentBadge({ intent }: IntentBadgeProps) {
    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${styles[intent]}`}
        >
            {labels[intent]}
        </span>
    );
}
