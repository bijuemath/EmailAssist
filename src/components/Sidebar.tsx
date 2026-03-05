import type { ComponentProps } from "react";
import { Inbox, BarChart2, Settings, Mail, Send, Plus, Sparkles } from "lucide-react";

export function Sidebar({
    onSettingsClick,
    onComposeClick,
    activeView = 'inbox',
    onViewChange
}: {
    onSettingsClick?: () => void;
    onComposeClick?: () => void;
    activeView?: 'inbox' | 'sent' | 'analytics' | 'smart-chat';
    onViewChange?: (view: 'inbox' | 'sent' | 'analytics' | 'smart-chat') => void;
}) {
    return (
        <aside className="w-64 bg-gray-50 border-r border-gray-200 h-screen flex flex-col flex-shrink-0">
            <div className="p-4 flex items-center space-x-2 border-b border-gray-100">
                <div className="p-2 bg-blue-600 rounded-lg">
                    <Mail className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-semibold text-gray-800">Email Assistant</span>
            </div>

            <div className="p-4">
                <button
                    onClick={onComposeClick}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 font-semibold group"
                >
                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                    <span>Compose</span>
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
                <SidebarItem
                    icon={Inbox}
                    label="Inbox"
                    active={activeView === 'inbox'}
                    onClick={() => onViewChange?.('inbox')}
                />
                <SidebarItem
                    icon={Send}
                    label="Sent Items"
                    active={activeView === 'sent'}
                    onClick={() => onViewChange?.('sent')}
                />
                <SidebarItem
                    icon={BarChart2}
                    label="Analytics"
                    active={activeView === 'analytics'}
                    onClick={() => onViewChange?.('analytics')}
                />
                <SidebarItem
                    icon={Sparkles}
                    label="Smart Chat"
                    active={activeView === 'smart-chat'}
                    onClick={() => onViewChange?.('smart-chat')}
                />
            </nav>

            <div className="p-4 border-t border-gray-200">
                <SidebarItem icon={Settings} label="Settings" onClick={onSettingsClick} />
            </div>
        </aside>
    );
}

interface SidebarItemProps extends ComponentProps<"button"> {
    icon: React.ElementType;
    label: string;
    active?: boolean;
    badge?: number;
}

function SidebarItem({ icon: Icon, label, active, badge, ...props }: SidebarItemProps) {
    return (
        <button
            className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors ${active
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                }`}
            {...props}
        >
            <div className="flex items-center">
                <Icon className={`mr-3 h-5 w-5 ${active ? "text-blue-600" : "text-gray-400 group-hover:text-gray-500"}`} />
                {label}
            </div>
            {badge && (
                <span className="ml-auto bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs font-semibold">
                    {badge}
                </span>
            )}
        </button>
    );
}
