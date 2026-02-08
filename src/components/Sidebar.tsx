import { ComponentProps } from "react";
import { Inbox, FileText, BarChart2, Settings, Mail } from "lucide-react";

export function Sidebar() {
    return (
        <aside className="w-64 bg-gray-50 border-r border-gray-200 h-screen flex flex-col flex-shrink-0">
            <div className="p-4 flex items-center space-x-2 border-b border-gray-100">
                <div className="p-2 bg-blue-600 rounded-lg">
                    <Mail className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-semibold text-gray-800">Email Assistant</span>
            </div>

            <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
                <SidebarItem icon={Inbox} label="Inbox" active badge={12} />
                <SidebarItem icon={FileText} label="Drafts" />
                <SidebarItem icon={BarChart2} label="Analytics" />
            </nav>

            <div className="p-4 border-t border-gray-200">
                <SidebarItem icon={Settings} label="Settings" />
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
