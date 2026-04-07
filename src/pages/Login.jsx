import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardFooter } from '../components/ui/Card';
import { GraduationCap, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';

// Floating food emojis config
const FOOD_EMOJIS = [
    '🍔', '🍕', '🌮', '☕', '🍩', '🧁', '🍜', '🥗',
    '🍟', '🧃', '🍝', '🥐', '🍰', '🫖', '🥤', '🍱',
];

function FloatingEmoji({ emoji, style }) {
    return (
        <span className="pointer-events-none absolute select-none" style={style}>
            {emoji}
        </span>
    );
}

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const containerRef = useRef(null);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const animFrameRef = useRef(null);

    const [isForgotMode, setIsForgotMode] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleMouseMove = useCallback((e) => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = requestAnimationFrame(() => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            setMousePos({
                x: (e.clientX - rect.left) / rect.width,
                y: (e.clientY - rect.top) / rect.height,
            });
        });
    }, []);

    useEffect(() => {
        return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);
        try {
            await login({ email, password });
            navigate('/canteens');
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        
        if (newPassword.length < 6) {
            setError('New password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            const data = await authAPI.resetPassword({ email, newPassword });
            setSuccessMsg(data.message || 'Password successfully changed! You can log in now.');
            setNewPassword('');
            // Return to normal mode after 2 seconds
            setTimeout(() => {
                setIsForgotMode(false);
                setSuccessMsg('');
            }, 3000);
        } catch (err) {
            setError(err.message || 'Failed to reset password.');
        } finally {
            setLoading(false);
        }
    };

    const emojiItems = useMemo(() => {
        return FOOD_EMOJIS.map((emoji, i) => {
            const seed = i * 137.508;
            return {
                emoji,
                left: `${(seed * 7.3) % 90 + 5}%`,
                top: `${(seed * 3.7) % 85 + 5}%`,
                size: `${Math.floor((seed % 20) + 18)}px`,
                duration: `${15 + (i % 5) * 4}s`,
                delay: `${-(i * 1.3)}s`,
                animName: `emoji-float-${(i % 4) + 1}`,
                opacity: 0.35 + (i % 4) * 0.1,
                rotate: (seed % 40) - 20,
            };
        });
    }, []);

    const bx = (base, factor) => `calc(${base}% + ${(mousePos.x - 0.5) * factor}px)`;
    const by = (base, factor) => `calc(${base}% + ${(mousePos.y - 0.5) * factor}px)`;

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative min-h-screen overflow-hidden flex items-center justify-center py-12 sm:px-6 lg:px-8"
            style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1025 30%, #0d1520 60%, #111118 100%)' }}
        >
            <style>{`
                @keyframes blob-drift-1 { 0%,100%{transform:translate(0,0) scale(1)} 25%{transform:translate(40px,-50px) scale(1.08)} 50%{transform:translate(-30px,30px) scale(0.94)} 75%{transform:translate(20px,40px) scale(1.04)} }
                @keyframes blob-drift-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-50px,40px) scale(1.1)} 66%{transform:translate(35px,-25px) scale(0.92)} }
                @keyframes blob-drift-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(45px,30px) scale(1.06)} }
                @keyframes blob-drift-4 { 0%,100%{transform:translate(0,0) scale(1)} 40%{transform:translate(-35px,-45px) scale(1.07)} 80%{transform:translate(25px,20px) scale(0.95)} }
                @keyframes emoji-float-1 { 0%,100%{transform:translateY(0) rotate(0deg)} 25%{transform:translateY(-18px) rotate(8deg)} 50%{transform:translateY(5px) rotate(-5deg)} 75%{transform:translateY(-12px) rotate(3deg)} }
                @keyframes emoji-float-2 { 0%,100%{transform:translateY(0) rotate(0deg)} 33%{transform:translateY(-25px) rotate(-10deg)} 66%{transform:translateY(10px) rotate(6deg)} }
                @keyframes emoji-float-3 { 0%,100%{transform:translateX(0) rotate(0deg)} 50%{transform:translateX(15px) rotate(12deg)} }
                @keyframes emoji-float-4 { 0%,100%{transform:translate(0,0) rotate(0deg)} 40%{transform:translate(-10px,-20px) rotate(-8deg)} 80%{transform:translate(8px,12px) rotate(5deg)} }
                @keyframes cursor-pulse { 0%,100%{opacity:0.7;transform:translate(-50%,-50%) scale(1)} 50%{opacity:1;transform:translate(-50%,-50%) scale(1.08)} }
            `}</style>

            {/* Background Layer */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute h-[520px] w-[520px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(103,232,249,0.55) 0%, rgba(34,211,238,0.2) 60%, transparent 100%)', left: bx(-10, 160), top: by(-10, 130), animation: 'blob-drift-1 10s ease-in-out infinite' }} />
                <div className="absolute h-[450px] w-[450px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(251,113,133,0.5) 0%, rgba(244,63,94,0.18) 60%, transparent 100%)', right: bx(-5, -120), top: by(5, 90), animation: 'blob-drift-2 12s ease-in-out infinite' }} />
                <div className="absolute h-[480px] w-[480px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.5) 0%, rgba(139,92,246,0.15) 60%, transparent 100%)', left: bx(50, 70), top: by(55, 50), animation: 'blob-drift-3 14s ease-in-out infinite' }} />
                <div className="absolute h-[380px] w-[380px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.45) 0%, rgba(132,204,22,0.12) 60%, transparent 100%)', left: bx(5, 90), bottom: by(-8, -60), animation: 'blob-drift-4 11s ease-in-out infinite' }} />
                <div className="absolute h-[360px] w-[360px] rounded-full blur-[90px]"
                    style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, rgba(245,158,11,0.12) 60%, transparent 100%)', right: bx(10, -50), bottom: by(5, -40), animation: 'blob-drift-1 16s ease-in-out infinite reverse' }} />
                <div className="absolute h-[280px] w-[280px] rounded-full blur-[80px]"
                    style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.5) 0%, rgba(14,165,233,0.15) 60%, transparent 100%)', right: bx(30, -70), top: by(-5, 100), animation: 'blob-drift-2 9s ease-in-out infinite reverse' }} />
                <div className="absolute h-[300px] w-[300px] rounded-full blur-[80px]"
                    style={{ background: 'radial-gradient(circle, rgba(232,121,249,0.4) 0%, rgba(192,38,211,0.12) 60%, transparent 100%)', left: bx(65, 60), bottom: by(15, -80), animation: 'blob-drift-3 13s ease-in-out infinite reverse' }} />
                <div className="absolute rounded-full transition-all duration-300 ease-out"
                    style={{ width: '500px', height: '500px', left: `${mousePos.x * 100}%`, top: `${mousePos.y * 100}%`, transform: 'translate(-50%, -50%)', background: 'radial-gradient(circle, rgba(167,139,250,0.25) 0%, rgba(103,232,249,0.12) 35%, transparent 65%)', animation: 'cursor-pulse 3s ease-in-out infinite' }} />
                <div className="absolute rounded-full transition-all duration-200 ease-out"
                    style={{ width: '200px', height: '200px', left: `${mousePos.x * 100}%`, top: `${mousePos.y * 100}%`, transform: 'translate(-50%, -50%)', background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)' }} />
                <div className="absolute inset-0 opacity-[0.08]"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
                {emojiItems.map((item, i) => (
                    <FloatingEmoji key={i} emoji={item.emoji} style={{ left: item.left, top: item.top, fontSize: item.size, opacity: item.opacity, animation: `${item.animName} ${item.duration} ease-in-out ${item.delay} infinite`, transform: `rotate(${item.rotate}deg)`, filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.15))' }} />
                ))}
            </div>

            {/* Page Content */}
            <div className="relative z-10 w-full max-w-md space-y-8">
                <div className="flex flex-col items-center text-center">
                    <div className="rounded-xl bg-white/10 backdrop-blur-md p-3.5 shadow-lg border border-white/20">
                        <GraduationCap className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
                        {isForgotMode ? 'Change Password' : 'Welcome back'}
                    </h2>
                    <p className="mt-2 text-sm text-white/60">
                        {isForgotMode ? 'Enter your email and a new password' : 'Sign in to your canteen account'}
                    </p>
                </div>

                <Card className="bg-white/10 backdrop-blur-xl shadow-2xl border border-white/15 text-white">
                    <form onSubmit={isForgotMode ? handleReset : handleLogin}>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                {error && (
                                    <div className="flex items-center gap-2 rounded-lg bg-red-500/15 border border-red-400/30 px-4 py-3 text-sm text-red-300">
                                        <AlertCircle className="h-4 w-4 shrink-0" />
                                        {error}
                                    </div>
                                )}
                                {successMsg && (
                                    <div className="flex items-center gap-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-4 py-3 text-sm text-emerald-300">
                                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                                        {successMsg}
                                    </div>
                                )}
                                
                                <div className="space-y-2">
                                    <label htmlFor="email" className="text-sm font-medium leading-none text-white/80">Email</label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="student@university.com"
                                        required
                                        value={email}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val.length > 0 && (!val.includes('@') || !val.endsWith('.com'))) {
                                                setFieldErrors(prev => ({ ...prev, email: 'Email must contain "@" and end with ".com"' }));
                                            } else {
                                                setFieldErrors(prev => ({ ...prev, email: '' }));
                                            }
                                            setEmail(val);
                                        }}
                                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-cyan-400/50 focus:ring-cyan-400/20"
                                    />
                                    {fieldErrors.email && <p className="text-xs font-medium text-red-400">{fieldErrors.email}</p>}
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label htmlFor={isForgotMode ? "newPassword" : "password"} className="text-sm font-medium leading-none text-white/80">
                                            {isForgotMode ? 'New Password' : 'Password'}
                                        </label>
                                        {!isForgotMode && (
                                            <button 
                                                type="button" 
                                                onClick={() => { setIsForgotMode(true); setError(''); setSuccessMsg(''); }}
                                                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                                            >
                                                Forgot password?
                                            </button>
                                        )}
                                    </div>
                                    <div className="relative">
                                        <Input
                                            id={isForgotMode ? "newPassword" : "password"}
                                            type={showPassword ? "text" : "password"}
                                            required
                                            minLength={isForgotMode ? 6 : undefined}
                                            maxLength={10}
                                            value={isForgotMode ? newPassword : password}
                                            onChange={(e) => isForgotMode ? setNewPassword(e.target.value) : setPassword(e.target.value)}
                                            className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-cyan-400/50 focus:ring-cyan-400/20 pr-10"
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setShowPassword(!showPassword)} 
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-700 hover:text-gray-900 focus:outline-none transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    <p className="text-xs flex justify-between">
                                        <span className="text-white/40">{isForgotMode ? 'Minimum 6, Maximum 10 characters' : 'Maximum 10 characters'}</span>
                                        {((isForgotMode ? newPassword : password).length > 0) && (
                                            <span className={(isForgotMode ? newPassword : password).length > 10 ? 'text-red-400' : 'text-cyan-400'}>
                                                {(isForgotMode ? newPassword : password).length}/10
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                        
                        <CardFooter className="flex flex-col space-y-4">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white border-0 shadow-lg shadow-cyan-500/20 disabled:opacity-60"
                            >
                                {loading ? (isForgotMode ? 'Updating...' : 'Signing in...') : (isForgotMode ? 'Change Password' : 'Sign in')}
                            </Button>
                            
                            <div className="text-center text-sm text-white/50 space-y-2">
                                {isForgotMode ? (
                                    <button type="button" onClick={() => { setIsForgotMode(false); setError(''); setSuccessMsg(''); }} className="font-medium text-cyan-400 hover:text-cyan-300 hover:underline underline-offset-4">
                                        Back to Login
                                    </button>
                                ) : (
                                    <>
                                        Don&apos;t have an account?{' '}
                                        <Link to="/register" className="font-medium text-cyan-400 hover:text-cyan-300 hover:underline underline-offset-4">
                                            Register
                                        </Link>
                                    </>
                                )}
                            </div>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </div>
    );
}
