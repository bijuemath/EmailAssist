import { useState } from 'react';
import { Settings as SettingsIcon, X } from 'lucide-react';

interface SettingsPanelProps {
    onClose: () => void;
    onSave: (settings: any) => void;
    initialSettings: any;
}

export function SettingsPanel({ onClose, onSave, initialSettings }: SettingsPanelProps) {
    const [settings, setSettings] = useState(initialSettings);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSettings((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(settings);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl w-[400px] max-w-full overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <div className="flex items-center space-x-2">
                        <SettingsIcon className="w-5 h-5 text-gray-600" />
                        <h2 className="font-semibold text-gray-800">Settings</h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">OpenRouter API Key</label>
                        <input
                            type="password"
                            name="openRouterKey"
                            value={settings.openRouterKey}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="sk-or-..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Model Selection</label>
                        <select
                            name="model"
                            value={settings.model}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="openrouter/free">Auto (Free Models)</option>
                            <option value="google/gemini-pro-1.5-exp:free">Gemini Pro 1.5 (Free)</option>
                            <option value="google/gemma-2-9b-it:free">Gemma 2 9B (Free)</option>
                            <option value="meta-llama/llama-3.2-3b-instruct:free">Llama 3.2 3B (Free)</option>
                            <option value="openai/gpt-3.5-turbo">ChatGPT 3.5 Turbo (Paid)</option>
                            <option value="openai/gpt-4o-mini">ChatGPT 4o mini (Paid)</option>
                            <option value="openai/gpt-5-nano">GPT-5 nano (Experimental)</option>
                            <option value="google/gemini-pro-1.5">Gemini Pro 1.5 (Paid)</option>
                        </select>
                    </div>

                    <div className="pt-2 border-t border-gray-100">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Gmail Address</label>
                        <input
                            type="email"
                            name="gmailEmail"
                            value={settings.gmailEmail}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="user@gmail.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Gmail App Password</label>
                        <input
                            type="password"
                            name="gmailPassword"
                            value={settings.gmailPassword}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="xxxx xxxx xxxx xxxx"
                        />
                    </div>

                    <div className="pt-2 border-t border-gray-100">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email Signature</label>
                        <textarea
                            name="signature"
                            value={settings.signature || ''}
                            onChange={(e) => setSettings((prev: any) => ({ ...prev, signature: e.target.value }))}
                            className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            placeholder="Best regards,&#10;Your Name"
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            Save Settings
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
