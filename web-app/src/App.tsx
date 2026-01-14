import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import QuarterlyUpdates from './pages/QuarterlyUpdates';
import MonthlyUpdates from './pages/MonthlyUpdates';
import { Newspaper, Zap, Calendar } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans bg-slate-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform">
                <Newspaper className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">AI News</span>
            </Link>

            <nav className="flex items-center gap-1 bg-slate-100/50 p-1 rounded-full border border-slate-200/60">
              <NavLink to="/" label="Weekly" />
              <NavLink to="/monthly-updates" label="Monthly" icon={<Calendar className="w-3.5 h-3.5" />} />
              <NavLink to="/quarterly-updates" label="Quarterly" icon={<Zap className="w-3.5 h-3.5" />} />
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow container mx-auto px-4 py-12">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/monthly-updates" element={<MonthlyUpdates />} />
            <Route path="/quarterly-updates" element={<QuarterlyUpdates />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white py-8 mt-auto">
          <div className="container mx-auto px-4 text-center">
            <p className="text-slate-500 text-sm">
              &copy; {new Date().getFullYear()} AI News Scraper.
              Built with <span className="text-indigo-600 font-semibold">Antigravity</span>.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

function NavLink({ to, label, icon }: { to: string, label: string, icon?: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white hover:shadow-sm transition-all"
    >
      {icon}
      {label}
    </Link>
  )
}

export default App;
