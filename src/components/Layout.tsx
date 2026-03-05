import { Sidebar } from "./Sidebar";

interface LayoutProps {
    children: React.ReactNode;
    onSettingsClick?: () => void;
    onComposeClick?: () => void;
    activeView?: 'inbox' | 'sent' | 'analytics' | 'smart-chat';
    onViewChange?: (view: 'inbox' | 'sent' | 'analytics' | 'smart-chat') => void;
}

export function Layout({
    children,
    onSettingsClick,
    onComposeClick,
    activeView,
    onViewChange
}: LayoutProps) {
    return (
        <div className="flex h-screen bg-white">
            <Sidebar
                onSettingsClick={onSettingsClick}
                onComposeClick={onComposeClick}
                activeView={activeView}
                onViewChange={onViewChange}
            />
            <main className="flex-1 overflow-hidden">
                {children}
            </main>
        </div>
    );
}
