const API_BASE_URL = 'http://localhost:8000';

export async function fetchEmails() {
    const response = await fetch(`${API_BASE_URL}/emails`);
    if (!response.ok) throw new Error('Failed to fetch emails');
    return response.json();
}

export async function syncEmails(email: string, password: string, settings: any) {
    const response = await fetch(`${API_BASE_URL}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            creds: { email, password },
            settings: {
                open_router_key: settings.openRouterKey || settings.open_router_key,
                model: settings.model,
                gmail_email: email,
                gmail_password: password
            }
        }),
    });
    if (!response.ok) throw new Error('Failed to sync emails');
    return response.json();
}

export async function processEmailAI(content: string, tone: string, model: string, apiKey: string, emailDate: string) {
    const response = await fetch(`${API_BASE_URL}/ai/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, tone, model, api_key: apiKey, email_date: emailDate }),
    });
    if (!response.ok) throw new Error('Failed to process email with AI');
    return response.json();
}

export async function sendEmail(to_email: string, subject: string, body: string, gmail_email: string, gmail_password: string) {
    const response = await fetch(`${API_BASE_URL}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to_email, subject, body, gmail_email, gmail_password }),
    });
    if (!response.ok) throw new Error('Failed to send email');
    return response.json();
}
export async function updateEmailReadStatus(id: string, read: boolean) {
    const response = await fetch(`${API_BASE_URL}/emails/${encodeURIComponent(id)}/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read }),
    });
    if (!response.ok) throw new Error('Failed to update email read status');
    return response.json();
}

export async function fetchAnalytics() {
    const response = await fetch(`${API_BASE_URL}/analytics`);
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
}

export async function composeEmailAI(draft: string, tone: string, model: string, apiKey: string) {
    const response = await fetch(`${API_BASE_URL}/ai/compose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft, tone, model, api_key: apiKey }),
    });
    if (!response.ok) throw new Error('Failed to format draft with AI');
    return response.json();
}
export async function updateEmailMetadata(id: string, metadata: any) {
    const response = await fetch(`${API_BASE_URL}/emails/${encodeURIComponent(id)}/metadata`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metadata),
    });
    if (!response.ok) throw new Error('Failed to update email metadata');
    return response.json();
}
export async function fetchChatResponse(query: string, model: string, apiKey: string) {
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, model, api_key: apiKey }),
    });
    if (!response.ok) throw new Error('Failed to fetch chat response');
    return response.json();
}
