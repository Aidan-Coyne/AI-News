import { useEffect, useState } from 'react';
import { Loader2, ExternalLink, Calendar, Info } from 'lucide-react';

interface MonthlyReport {
    type: string;
    date: string;
    content: {
        [provider: string]: {
            title: string;
            description: string;
            link: string;
        }[]
    };
}

export default function MonthlyUpdates() {
    const [report, setReport] = useState<MonthlyReport | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In a real implementation, you might fetch a list and let user select
        // For now, we fetch the latest "monthly-archives" and pick the first one
        fetch('http://localhost:8000/api/monthly-archives')
            .then(res => res.json())
            .then(data => {
                if (data && data.length > 0) {
                    // Find first structured report
                    const structured = data.find((d: any) => d.type === 'monthly_structured');
                    if (structured) setReport(structured);
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!report) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <Info className="w-10 h-10 mb-2 opacity-50" />
                <p>No monthly reports generated yet.</p>
                <p className="text-xs mt-2">Check back on the 1st of next month.</p>
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                    Monthly <span className="text-gradient">Recap</span>
                </h1>
                <p className="text-lg text-slate-600 flex items-center justify-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Report for {new Date(report.date).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {Object.entries(report.content).map(([provider, items]) => (
                    <div key={provider} className="space-y-4">
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
                            <span className={`w-3 h-3 rounded-full ${getProviderColor(provider)}`}></span>
                            {provider}
                        </h2>
                        <div className="space-y-4">
                            {items.map((item, idx) => (
                                <a
                                    key={idx}
                                    href={item.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block p-4 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 group"
                                >
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                            {item.title}
                                        </h3>
                                        <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-400" />
                                    </div>
                                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                                        {item.description}
                                    </p>
                                </a>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function getProviderColor(provider: string) {
    switch (provider.toLowerCase()) {
        case 'openai': return 'bg-emerald-500';
        case 'google': return 'bg-blue-500';
        case 'anthropic': return 'bg-orange-500';
        case 'microsoft': return 'bg-sky-500';
        case 'tools': return 'bg-violet-500';
        default: return 'bg-slate-400';
    }
}
