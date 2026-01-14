import { useEffect, useState } from 'react';
import { fetchLatestWeekly, type SummaryData } from '../api';
import { Loader2, AlertCircle, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Home() {
    const [data, setData] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchLatestWeekly()
            .then(setData)
            .catch((err) => {
                console.error(err);
                setError("Failed to load latest updates. Make sure the backend is running.");
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-red-500 gap-2">
                <AlertCircle className="w-8 h-8" />
                <p className="font-medium">{error}</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-10 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium mb-4">
                    <Sparkles className="w-4 h-4" />
                    <span>Weekly Digest</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl mb-4">
                    This Week in <span className="text-gradient">AI</span>
                </h1>
                <p className="text-lg text-slate-600">
                    Curated updates filtered for signal, not noise.
                    <span className="block mt-2 text-sm text-slate-400 font-mono">
                        Generating Agent: Antigravity • {new Date(data?.date || "").toLocaleDateString()}
                    </span>
                </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden ring-1 ring-slate-900/5">
                <div className="p-8 md:p-10">
                    {/* 
              In a real app, I'd parse this markdown into structured cards. 
              For now, I'll style the raw output to look cleaner in light mode.
            */}
                    <div className="prose prose-lg prose-indigo max-w-none text-slate-600">
                        <ReactMarkdown>{data?.content}</ReactMarkdown>
                    </div>
                </div>
                <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Powered by OpenAI
                    </span>
                </div>
            </div>
        </div>
    );
}
