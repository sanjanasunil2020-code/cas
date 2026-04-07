import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { BadgeCheck, Clock, MapPin, ArrowRight, Utensils, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { useState, useCallback, useRef, useEffect } from 'react';
import { canteensAPI } from '../api/index';
import { useAuth } from '../context/AuthContext';

function useScrollReveal() {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return [ref, isVisible];
}

function AnimatedCard({ children, delay = 0 }) {
    const [ref, isVisible] = useScrollReveal();
    return (
        <div ref={ref} className="transition-all duration-700 ease-out"
            style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.95)', transitionDelay: `${delay}ms` }}>
            {children}
        </div>
    );
}

export default function CanteenSelection() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const containerRef = useRef(null);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const animFrameRef = useRef(null);
    const [headerVisible, setHeaderVisible] = useState(false);

    const [canteens, setCanteens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => setHeaderVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        canteensAPI.getAll()
            .then(data => setCanteens(data))
            .catch(err => setError(err.message || 'Failed to load canteens.'))
            .finally(() => setLoading(false));
    }, []);

    const handleMouseMove = useCallback((e) => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = requestAnimationFrame(() => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            setMousePos({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
        });
    }, []);

    useEffect(() => {
        return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
    }, []);

    const bx = (base, factor) => `calc(${base}% + ${(mousePos.x - 0.5) * factor}px)`;
    const by = (base, factor) => `calc(${base}% + ${(mousePos.y - 0.5) * factor}px)`;

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <div ref={containerRef} onMouseMove={handleMouseMove}
            className="relative min-h-screen overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1025 30%, #0d1520 60%, #111118 100%)' }}>
            <style>{`
                @keyframes blob-move-1 { 0%,100%{transform:translate(0,0) scale(1)} 25%{transform:translate(50px,-60px) scale(1.1)} 50%{transform:translate(-30px,40px) scale(0.92)} 75%{transform:translate(25px,50px) scale(1.05)} }
                @keyframes blob-move-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-60px,45px) scale(1.12)} 66%{transform:translate(40px,-30px) scale(0.9)} }
                @keyframes blob-move-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(55px,35px) scale(1.08)} }
                @keyframes blob-move-4 { 0%,100%{transform:translate(0,0) scale(1)} 40%{transform:translate(-40px,-55px) scale(1.1)} 80%{transform:translate(30px,25px) scale(0.93)} }
                @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
                @keyframes cursor-glow { 0%,100%{opacity:0.8;transform:translate(-50%,-50%) scale(1)} 50%{opacity:1;transform:translate(-50%,-50%) scale(1.06)} }
            `}</style>

            {/* Background */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute h-[550px] w-[550px] rounded-full blur-[120px]"
                    style={{ background: 'radial-gradient(circle, rgba(47, 222, 245, 0.93) 0%, rgba(34,211,238,0.15) 60%, transparent 100%)', left: bx(-12, 180), top: by(-12, 140), animation: 'blob-move-1 10s ease-in-out infinite' }} />
                <div className="absolute h-[480px] w-[480px] rounded-full blur-[110px]"
                    style={{ background: 'radial-gradient(circle, rgba(219, 32, 60, 0.45) 0%, rgba(244,63,94,0.12) 60%, transparent 100%)', right: bx(-8, -140), top: by(8, 100), animation: 'blob-move-2 13s ease-in-out infinite' }} />
                <div className="absolute h-[500px] w-[500px] rounded-full blur-[110px]"
                    style={{ background: 'radial-gradient(circle, rgba(117, 79, 230, 0.5) 0%, rgba(139,92,246,0.12) 60%, transparent 100%)', left: bx(40, 80), bottom: by(-15, -70), animation: 'blob-move-3 15s ease-in-out infinite' }} />
                <div className="absolute h-[400px] w-[400px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(159, 236, 34, 0.4) 0%, rgba(132,204,22,0.08) 60%, transparent 100%)', right: bx(15, -60), bottom: by(10, -50), animation: 'blob-move-4 12s ease-in-out infinite' }} />
                <div className="absolute h-[350px] w-[350px] rounded-full blur-[90px]"
                    style={{ background: 'radial-gradient(circle, rgba(253, 237, 16, 0.84) 0%, rgba(245,158,11,0.1) 60%, transparent 100%)', left: bx(70, 50), top: by(20, 70), animation: 'blob-move-1 17s ease-in-out infinite reverse' }} />
                <div className="absolute h-[300px] w-[300px] rounded-full blur-[80px]"
                    style={{ background: 'radial-gradient(circle, rgba(230, 71, 254, 0.35) 0%, rgba(192,38,211,0.08) 60%, transparent 100%)', left: bx(10, 100), top: by(60, 60), animation: 'blob-move-2 11s ease-in-out infinite reverse' }} />
                <div className="absolute rounded-full transition-all duration-300 ease-out"
                    style={{ width: '550px', height: '550px', left: `${mousePos.x * 100}%`, top: `${mousePos.y * 100}%`, transform: 'translate(-50%,-50%)', background: 'radial-gradient(circle, rgba(167,139,250,0.2) 0%, rgba(103,232,249,0.1) 35%, transparent 65%)', animation: 'cursor-glow 3s ease-in-out infinite' }} />
                <div className="absolute inset-0 opacity-[0.06]"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.7) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            </div>

            {/* Page Content */}
            <div className="relative z-10 mx-auto max-w-5xl px-4 py-10 md:px-8">
                {/* Header */}
                <div className="mb-10 transition-all duration-1000 ease-out"
                    style={{ opacity: headerVisible ? 1 : 0, transform: headerVisible ? 'translateY(0)' : 'translateY(-30px)' }}>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10">
                                <Utensils className="h-6 w-6 text-cyan-400" />
                            </div>
                            <span className="text-xs font-semibold tracking-widest uppercase text-transparent bg-clip-text"
                                style={{ backgroundImage: 'linear-gradient(90deg, #67e8f9, #a78bfa, #fb7185)', backgroundSize: '200% auto', animation: 'shimmer 4s linear infinite' }}>
                                Campus Dining
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            {user && (
                                <span className="text-sm text-white/50">
                                    Welcome, <span className="text-white/80 font-medium">{user.firstName}</span>
                                </span>
                            )}
                            <button onClick={handleLogout}
                                className="flex items-center gap-1.5 text-xs text-white/40 hover:text-red-400 transition-colors">
                                <LogOut className="h-3.5 w-3.5" /> Logout
                            </button>
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">Select a Canteen</h1>
                    <p className="mt-3 text-lg text-white/50 max-w-lg">Choose where you'd like to order from. Fresh, hot, and ready for you.</p>
                </div>

                {/* Loading state */}
                {loading && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-64 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
                        ))}
                    </div>
                )}

                {/* Error state */}
                {!loading && error && (
                    <div className="text-center py-20">
                        <p className="text-red-400 mb-2">{error}</p>
                        <button onClick={() => window.location.reload()} className="text-sm text-cyan-400 hover:underline">Try again</button>
                    </div>
                )}

                {/* Canteen cards */}
                {!loading && !error && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {canteens.map((canteen, index) => (
                            <AnimatedCard key={canteen.id} delay={index * 150}>
                                <Link
                                    to={canteen.status === 'Open' ? `/order/${canteen.id}` : '#'}
                                    className={clsx(
                                        "group block transition-transform duration-300 hover:-translate-y-2",
                                        canteen.status === 'Closed' && "opacity-50 cursor-not-allowed pointer-events-none"
                                    )}>
                                    <div className="h-full rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl shadow-black/30 transition-all duration-300 group-hover:border-white/20 group-hover:bg-white/10 group-hover:shadow-cyan-500/10">
                                        <div className="aspect-video w-full overflow-hidden relative">
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent z-10" />
                                            <img src={canteen.image} alt={canteen.name}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                            <div className="absolute top-3 right-3 z-20">
                                                <span className={clsx(
                                                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md border",
                                                    canteen.status === 'Open' ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30" : "bg-red-500/20 text-red-300 border-red-400/30"
                                                )}>
                                                    <span className={clsx("mr-1.5 h-1.5 w-1.5 rounded-full", canteen.status === 'Open' ? "bg-emerald-400 animate-pulse" : "bg-red-400")} />
                                                    {canteen.status}
                                                </span>
                                            </div>
                                            <div className="absolute bottom-3 left-4 z-20">
                                                <h3 className="text-xl font-bold text-white drop-shadow-lg">{canteen.name}</h3>
                                            </div>
                                        </div>
                                        <div className="p-5">
                                            <div className="flex items-center gap-1.5 text-white/50 text-sm mb-2">
                                                <MapPin className="h-3.5 w-3.5 text-cyan-400/70" /> {canteen.location}
                                            </div>
                                            <p className="text-sm text-white/40 line-clamp-2 mb-4">{canteen.description}</p>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 text-xs text-white/35">
                                                    <div className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> 10-15 min</div>
                                                    <div className="flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5 text-cyan-400/50" /> Verified</div>
                                                </div>
                                                {canteen.status === 'Open' && (
                                                    <div className="flex items-center gap-1 text-xs font-medium text-cyan-400/80 group-hover:text-cyan-300 transition-colors">
                                                        Order <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </AnimatedCard>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
