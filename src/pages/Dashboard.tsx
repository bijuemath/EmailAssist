import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { EmailList } from '../components/EmailList';
import { EmailDetail } from '../components/EmailDetail';
import { AIDraftPanel } from '../components/AIDraftPanel';
import { SettingsPanel } from '../components/SettingsPanel';
import { AnalyticsDashboard } from '../components/AnalyticsDashboard';
import { SmartChat } from '../components/SmartChat';
import { fetchEmails, syncEmails, updateEmailReadStatus } from '../api/client';
import type { Email } from '../types';

import { ComposeModal } from '../components/ComposeModal';

export function Dashboard() {
    const [emails, setEmails] = useState<Email[]>([]);
    const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [activeView, setActiveView] = useState<'inbox' | 'sent' | 'analytics' | 'smart-chat'>('inbox');

    const filteredEmails = emails.filter(email => {
        if (activeView === 'inbox') return email.folder === 'inbox';
        if (activeView === 'sent') return email.folder === 'sent';
        return true;
    });

    const [settings, setSettings] = useState({
        openRouterKey: localStorage.getItem('openRouterKey') || '',
        model: localStorage.getItem('model') || 'openrouter/free',
        gmailEmail: localStorage.getItem('gmailEmail') || '',
        gmailPassword: localStorage.getItem('gmailPassword') || '',
        signature: localStorage.getItem('signature') || '',
    });

    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadEmails();
    }, []);

    const loadEmails = async () => {
        if (isLoading) return;
        setIsLoading(true);
        try {
            const data = await fetchEmails();
            const sortedData = [...data].sort((a, b) => {
                return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
            });
            setEmails(sortedData);

            setSelectedEmail(prev => {
                if (prev) {
                    const refreshed = sortedData.find(e => e.id === prev.id);
                    return refreshed || prev;
                }
                // Try to select the first email of the current view
                const initial = sortedData.find(e => {
                    const view = activeView === 'analytics' ? 'inbox' : activeView;
                    return e.folder === view;
                });
                return initial || null;
            });
        } catch (error) {
            console.error('Failed to load emails:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSync = async () => {
        if (!settings.gmailEmail || !settings.gmailPassword) {
            setIsSettingsOpen(true);
            return;
        }
        setIsSyncing(true);
        try {
            await syncEmails(settings.gmailEmail, settings.gmailPassword, settings);
            await loadEmails();
        } catch (error) {
            console.error('Sync failed:', error);
            alert('Sync failed. Please check your credentials.');
        } finally {
            setIsSyncing(false);
        }
    };

    const handleSaveSettings = (newSettings: any) => {
        setSettings(newSettings);
        localStorage.setItem('openRouterKey', newSettings.openRouterKey);
        localStorage.setItem('model', newSettings.model);
        localStorage.setItem('gmailEmail', newSettings.gmailEmail);
        localStorage.setItem('gmailPassword', newSettings.gmailPassword);
        localStorage.setItem('signature', newSettings.signature || '');
    };

    return (
        <Layout
            onSettingsClick={() => setIsSettingsOpen(true)}
            onComposeClick={() => setIsComposeOpen(true)}
            activeView={activeView}
            onViewChange={setActiveView}
        >
            <div className="flex h-full w-full">
                {activeView === 'analytics' ? (
                    <AnalyticsDashboard />
                ) : activeView === 'smart-chat' ? (
                    <SmartChat settings={settings} />
                ) : (
                    <>
                        <EmailList
                            emails={filteredEmails}
                            selectedId={selectedEmail?.id}
                            onSelect={(email) => {
                                setSelectedEmail(email);
                                if (email && !email.read) {
                                    setEmails(prev => prev.map(e => e.id === email.id ? { ...e, read: true } : e));
                                    updateEmailReadStatus(email.id, true).catch(err => console.error('Failed to persist read status:', err));
                                }
                            }}
                            onToggleRead={(id, read) => {
                                const updatedEmails = emails.map(e => e.id === id ? { ...e, read } : e);
                                setEmails(updatedEmails);
                                if (selectedEmail?.id === id) {
                                    setSelectedEmail({ ...selectedEmail, read });
                                }
                                updateEmailReadStatus(id, read).catch(err => console.error('Failed to persist read status:', err));
                            }}
                            onSync={handleSync}
                            isSyncing={isSyncing}
                        />

                        {selectedEmail ? (
                            <div className="flex-1 flex min-w-0">
                                <EmailDetail email={selectedEmail} />
                                <AIDraftPanel
                                    email={selectedEmail}
                                    settings={settings}
                                    onSendSuccess={handleSync}
                                    onUpdateEmail={(updatedEmail) => {
                                        setEmails(prev => prev.map(e => e.id === updatedEmail.id ? updatedEmail : e));
                                        setSelectedEmail(prev => {
                                            if (prev?.id === updatedEmail.id) {
                                                return updatedEmail;
                                            }
                                            return prev;
                                        });
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center bg-gray-50 text-gray-400">
                                {isSyncing ? 'Syncing emails...' : `Select a ${activeView} item to view details`}
                            </div>
                        )}
                    </>
                )}
            </div>

            {isSettingsOpen && (
                <SettingsPanel
                    initialSettings={settings}
                    onClose={() => setIsSettingsOpen(false)}
                    onSave={handleSaveSettings}
                />
            )}

            {isComposeOpen && (
                <ComposeModal
                    onClose={() => setIsComposeOpen(false)}
                    onSendSuccess={handleSync}
                    settings={settings}
                />
            )}
        </Layout>
    );
}
