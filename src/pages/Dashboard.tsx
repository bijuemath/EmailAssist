import { useState } from 'react';
import { Layout } from '../components/Layout';
import { EmailList } from '../components/EmailList';
import { EmailDetail } from '../components/EmailDetail';
import { AIDraftPanel } from '../components/AIDraftPanel';
import { mockEmails } from '../data/mockEmails';
import type { Email } from '../types';

export function Dashboard() {
    const [selectedEmail, setSelectedEmail] = useState<Email>(mockEmails[0]);

    return (
        <Layout>
            <div className="flex h-full w-full">
                {/* Left: Email List */}
                <EmailList
                    emails={mockEmails}
                    selectedId={selectedEmail?.id}
                    onSelect={setSelectedEmail}
                />

                {/* Center/Right: Content */}
                {selectedEmail ? (
                    <div className="flex-1 flex min-w-0">
                        <EmailDetail email={selectedEmail} />
                        <AIDraftPanel email={selectedEmail} />
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center bg-gray-50 text-gray-400">
                        Select an email to view details
                    </div>
                )}
            </div>
        </Layout>
    );
}
