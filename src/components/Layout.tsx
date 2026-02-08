import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    return (
        <div className="flex h-screen bg-white overflow-hidden font-sans">
            <Sidebar />
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white">
                {children}
            </main>
        </div>
    );
}
