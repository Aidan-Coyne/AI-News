import { useEffect, useState } from 'react';
import { fetchBigUpdates, type BigUpdate } from '../api';
import { Loader2, ExternalLink, Calendar, Layers } from 'lucide-react';

export default function QuarterlyUpdates() {
    const [updates, setUpdates] = useState<BigUpdate[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBigUpdates()
            .then(setUpdates)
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

    // Grouping Logic
    const latestUpdates = updates.filter(u => u.quarter === 'Q1 2026' || u.date.startsWith('2026'));
    const olderUpdates = updates.filter(u => !latestUpdates.includes(u));

    const groupedOlder = olderUpdates.reduce((acc, update) => {
        const q = update.quarter || 'Archive';
        if (!acc[q]) acc[q] = [];
        acc[q].push(update);
        return acc;
    }, {} as Record<string, BigUpdate[]>);

    // Sort quarters reverse chronologically if possible, or just strict order
    const sortedQuarters = ['Q4 2025', 'Q3 2025', 'Q2 2025', 'Q1 2025'].filter(q => groupedOlder[q]);

    return (
        <div className="max-w-5xl mx-auto space-y-16">

            {/* Header */}
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                    AI <span className="text-gradient">Timeline</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                    Tracking the velocity of artificial intelligence, quarter by quarter.
                </p>
            </div>

            {/* Latest Section */}
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center gap-4">
                    <div className="h-px flex-grow bg-gradient-to-r from-transparent to-indigo-200"></div>
                    <h2 className="text-2xl font-bold text-indigo-900 flex items-center gap-2 px-4 py-1 bg-indigo-50 rounded-full border border-indigo-100">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                        Latest Breakthroughs (2026)
                    </h2>
                    <div className="h-px flex-grow bg-gradient-to-l from-transparent to-indigo-200"></div>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {latestUpdates.map(update => (
                        <UpdateCard key={update.title} update={update} />
                    ))}
                </div>
            </section>

            {/* Quarterly Archives */}
            {sortedQuarters.map(quarter => (
                <section key={quarter} className="space-y-8">
                    <div className="relative flex items-center justify-center">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-slate-50 px-4 text-sm font-semibold text-slate-400 tracking-wider uppercase">
                                {quarter}
                            </span>
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 opacity-90 hover:opacity-100 transition-opacity duration-500">
                        {groupedOlder[quarter].map(update => (
                            <UpdateCard key={update.title} update={update} />
                        ))}
                    </div>
                </section>
            ))}

        </div>
    );
}

function UpdateCard({ update }: { update: BigUpdate }) {
    return (
        <a
            href={update.link}
            target="_blank"
            rel="noreferrer"
            className="block group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 transition-all duration-300 flex flex-col h-full"
        >
            <div className="flex justify-between items-start mb-3">
                <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide text-white ${getCategoryColor(update.category)}`}>
                    {update.category}
                </span>
                <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
            </div>

            <h3 className="font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                {update.title}
            </h3>

            <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-grow">
                {update.description}
            </p>

            <div className="pt-4 border-t border-slate-50 flex items-center gap-2 text-xs text-slate-400">
                <Layers className="w-3 h-3" />
                {update.date}
            </div>
        </a>
    )
}

function getCategoryColor(category: string) {
    switch (category.toLowerCase()) {
        case 'openai': return 'bg-emerald-500';
        case 'anthropic': return 'bg-orange-500';
        case 'google': return 'bg-blue-500';
        case 'microsoft': return 'bg-sky-500';
        case 'perplexity': return 'bg-teal-600';
        case 'tools': return 'bg-violet-600';
        case 'agentic': return 'bg-violet-600'; // Fallback
        default: return 'bg-slate-500';
    }
}
