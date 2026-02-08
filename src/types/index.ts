export type Intent = 'quote-request' | 'follow-up' | 'escalation' | 'thank-you' | 'general';

export interface Email {
    id: string;
    sender: string;
    senderEmail: string;
    subject: string;
    preview: string;
    body: string;
    timestamp: string;
    intent: Intent;
    read: boolean;
    threadSummary?: string;
}

export type FilterType = 'all' | 'quote-request' | 'follow-up' | 'escalation';
