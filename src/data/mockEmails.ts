import type { Email } from '../types';

export const mockEmails: Email[] = [
    {
        id: '1',
        sender: 'Alice Johnson',
        senderEmail: 'alice.j@enterprise.com',
        subject: 'Request for Quote - Q1 Supplies',
        preview: 'Hi team, I would like to request a quote for the new batch of...',
        body: 'Hi team,\n\nI would like to request a quote for the new batch of office supplies for Q1 using the standard enterprise licensing model.\n\nCould you please send over the pricing details by Friday?\n\nThanks,\nAlice',
        timestamp: '10:30 AM',
        intent: 'quote-request',
        read: false,
        threadSummary: 'Alice is asking for Q1 office supply pricing under enterprise license. Deadline: Friday.'
    },
    {
        id: '2',
        sender: 'Mark Davis',
        senderEmail: 'mark.d@techcorp.io',
        subject: 'Checking on my ticket #4829',
        preview: 'It has been 5 days since I logged this issue and I have not heard back...',
        body: 'It has been 5 days since I logged this issue and I have not heard back. This is blocking our deployment.\n\nPlease update me ASAP.',
        timestamp: 'Yesterday',
        intent: 'escalation',
        read: true,
        threadSummary: 'Mark is escalating ticket #4829 due to 5-day silence blocking deployment.'
    },
    {
        id: '3',
        sender: 'Sarah Williams',
        senderEmail: 'sarah.w@partners.net',
        subject: 'Re: Partnership Agreement Draft',
        preview: 'Just following up on the agreement sent last week. do you have any...',
        body: 'Hi,\n\nJust following up on the agreement sent last week. Do you have any feedback or edits before we proceed to signing?\n\nBest,\nSarah',
        timestamp: '2 days ago',
        intent: 'follow-up',
        read: true,
        threadSummary: 'Sarah is following up on the partnership agreement sent last week.'
    },
    {
        id: '4',
        sender: 'David Chen',
        senderEmail: 'david.c@startups.co',
        subject: 'Thanks for the quick call',
        preview: 'Great speaking with you earlier. I appreciate the insights...',
        body: 'Great speaking with you earlier. I appreciate the insights.\n\nI will review the docs and get back to you.\n\nCheers,\nDavid',
        timestamp: '3 days ago',
        intent: 'thank-you',
        read: true
    },
    {
        id: '5',
        sender: 'Operations Team',
        senderEmail: 'ops@internal.org',
        subject: 'System Maintenance Notice',
        preview: 'Scheduled maintenance will occur on Sunday at 2 AM EST...',
        body: 'Team,\n\nScheduled maintenance will occur on Sunday at 2 AM EST. Expected downtime is 2 hours.\n\nRegards,\nOps',
        timestamp: '4 days ago',
        intent: 'general',
        read: false
    }
];
