import { useState, useEffect } from 'react';
import { fetchAnalytics } from '../api/client';
import type { AnalyticsData } from '../types';
import { BarChart2, TrendingUp, AlertTriangle, CheckCircle, Users, Clock, Smile } from 'lucide-react';

export function AnalyticsDashboard() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadAnalytics = async () => {
            try {
                const result = await fetchAnalytics();
                setData(result);
            } catch (error) {
                console.error('Failed to load analytics:', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadAnalytics();
    }, []);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!data) return null;

    const stats = [
        { label: 'Total Emails', value: data.total_emails, icon: BarChart2, color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Client Sentiment', value: `${data.avg_sentiment}/10`, icon: Smile, color: 'text-green-600', bg: 'bg-green-100' },
        { label: 'Conversion Rate', value: `${data.conversion_rate}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
        { label: 'Escalation Alert', value: `${data.escalation_rate}%`, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-100' },
        { label: 'Avg Resp Time', value: data.avg_response_time, icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    ];

    return (
        <div className="flex-1 bg-gray-50 p-8 overflow-y-auto w-full">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Email Analysis Dashboard</h1>
                    <div className="text-sm text-gray-500">Last updated: {new Date().toLocaleTimeString()}</div>
                </div>

                {/* Main Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
                    {stats.map((stat) => (
                        <div key={stat.label} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className={`${stat.bg} w-10 h-10 rounded-lg flex items-center justify-center mb-4`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                            <div className="text-sm text-gray-500">{stat.label}</div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Intent Distribution */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Intent Distribution</h3>
                        <div className="space-y-4">
                            {Object.entries(data.intent_counts).map(([intent, count]) => (
                                <div key={intent}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="capitalize text-gray-600">{intent.replace('-', ' ')}</span>
                                        <span className="font-semibold text-gray-900">{count}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                            style={{ width: `${(count / data.total_emails) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Insights Card */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-xl shadow-lg text-white">
                        <h3 className="text-xl font-bold mb-6">AI Performance Insights</h3>
                        <div className="space-y-6">
                            <div className="flex items-start space-x-4">
                                <div className="bg-white/20 p-2 rounded-lg">
                                    <CheckCircle className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-1">High Conversion Potential</h4>
                                    <p className="text-blue-100 text-sm">Your "Quote Request" conversion rate is at {data.conversion_rate}%. Focus on follow-ups to hit 25%.</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="bg-white/20 p-2 rounded-lg">
                                    <AlertTriangle className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-1">Escalation Management</h4>
                                    <p className="text-blue-100 text-sm">{data.escalation_rate}% of your inbox requires urgent attention. Prioritize these threads.</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="bg-white/20 p-2 rounded-lg">
                                    <Users className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-1">Client Satisfaction</h4>
                                    <p className="text-blue-100 text-sm">Sentiment score is {data.avg_sentiment}/10. Most clients are satisfied with responses.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
