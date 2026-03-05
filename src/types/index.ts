export type Intent = 'quote-request' | 'follow-up' | 'escalation' | 'thank-you' | 'general';

export interface TimelineEvent {
    id: number;
    type: string;
    title: string;
    date: string;
    icon: string; // lucide icon name
    color: string;
    warning?: boolean;
    highlight?: boolean;
}

export interface RecommendedAction {
    type: 'recommended' | 'alternative';
    title: string;
    description: string;
    color: string;
}

export interface Email {
    id: string;
    sender: string;
    senderEmail: string;
    subject: string;
    preview: string;
    body: string;
    cleanBody?: string;
    timestamp: string;
    intent: Intent;
    read: boolean;
    threadSummary?: string;
    timeline?: TimelineEvent[];
    actions?: RecommendedAction[];
    recipient?: string;
    folder: 'inbox' | 'sent';
    sentiment?: number;
    is_deal?: boolean;
}

export interface AnalyticsData {
    total_emails: number;
    avg_sentiment: number;
    conversion_rate: number;
    escalation_rate: number;
    intent_counts: Record<string, number>;
    avg_response_time: string;
}

export type FilterType = 'all' | 'quote-request' | 'follow-up' | 'escalation';
