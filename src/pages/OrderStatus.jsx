import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/ui/Layout';
import { Card } from '../components/ui/Card';
import { ArrowLeft, CheckCircle2, Clock, MapPin, Package, User, ExternalLink, ShieldCheck, PartyPopper } from 'lucide-react';
import { ordersAPI } from '../api';
import { Button } from '../components/ui/Button';
import clsx from 'clsx';

export default function OrderStatus() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [showNotification, setShowNotification] = useState(false);
    
    const containerRef = useRef(null);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const animFrameRef = useRef(null);

    const fetchOrder = useCallback(() => {
        ordersAPI.getById(orderId)
            .then(data => {
                setOrder(prev => {
                    // Only show notification if we are transitioning to completed
                    if (data.status === 'completed' && prev?.status !== 'completed') {
                        setShowNotification(true);
                    }
                    return { ...data, payment_status: data.payment_status || 'unpaid' };
                });
            })
            .catch(err => {
                setError(prev => prev || err.message || 'Failed to fetch order details.');
            })
            .finally(() => setLoading(false));
    }, [orderId]);

    // Fetch initially and poll every 2 seconds
    useEffect(() => {
        fetchOrder();
        const interval = setInterval(fetchOrder, 2000);
        return () => clearInterval(interval);
    }, [fetchOrder]);

    // Auto-advance simulation hook
    useEffect(() => {
        if (!order || order.payment_status !== 'paid' || order.status === 'completed') return;
        
        const advanceTimer = setTimeout(async () => {
            try {
                await ordersAPI.advanceStatus(orderId);
                fetchOrder();
            } catch (err) {
                console.error("Auto advance failed", err);
            }
        }, 4000); // 4 seconds
        
        return () => clearTimeout(advanceTimer);
    }, [order?.status, order?.payment_status, orderId, fetchOrder]);

    const handlePayment = async () => {
        setPaymentProcessing(true);
        try {
            await ordersAPI.confirmPayment(orderId);
            fetchOrder(); // Force instant refresh on UI
        } catch (err) {
            alert('Failed to simulate payment');
        } finally {
            setPaymentProcessing(false);
        }
    };

    // Background animation mouse tracking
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

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-4 animate-pulse">
                    <div className="h-12 w-12 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin" />
                    <p className="text-cyan-400 font-medium tracking-widest uppercase text-sm z-10 relative">Loading Order Details</p>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-screen bg-[#0f0f1a] flex flex-col items-center justify-center text-white p-6 relative">
                 <div className="text-center space-y-4 relative z-10 w-full max-w-md bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl">
                    <div className="h-16 w-16 bg-red-500/20 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Package className="h-8 w-8" />
                    </div>
                    <h2 className="text-2xl font-bold">Order Not Found</h2>
                    <p className="text-white/50">{error}</p>
                    <Link to="/canteens" className="inline-block mt-4 px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-cyan-400 hover:text-white transition-colors">
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    // Determine status steps
    const statuses = ['pending', 'preparing', 'ready', 'out_for_delivery', 'completed'];
    const currentStepIndex = statuses.indexOf(order.status) >= 0 ? statuses.indexOf(order.status) : 0;
    const isPaid = order.payment_status === 'paid';

    return (
        <div ref={containerRef} onMouseMove={handleMouseMove} className="relative min-h-screen overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1025 30%, #0d1520 60%, #111118 100%)' }}>
            
            <style>{`
                @keyframes blob-move-1 { 0%,100%{transform:translate(0,0) scale(1)} 25%{transform:translate(60px,-70px) scale(1.15)} 50%{transform:translate(-40px,50px) scale(0.9)} 75%{transform:translate(35px,60px) scale(1.08)} }
                @keyframes blob-move-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-70px,55px) scale(1.18)} 66%{transform:translate(50px,-40px) scale(0.88)} }
                @keyframes blob-move-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(65px,45px) scale(1.12)} }
                @keyframes slide-up-fade { 0% { opacity: 0; transform: translateY(50px) scale(0.9); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
            `}</style>
            
            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute h-[600px] w-[600px] rounded-full blur-[130px]"
                    style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.2) 0%, transparent 70%)', left: bx(60, 100), top: by(10, 80), animation: 'blob-move-3 15s ease-in-out infinite' }} />
                <div className="absolute h-[500px] w-[500px] rounded-full blur-[110px]"
                    style={{ background: 'radial-gradient(circle, rgba(103,232,249,0.2) 0%, transparent 70%)', left: bx(-15, 200), top: by(-15, 150), animation: 'blob-move-1 12s ease-in-out infinite' }} />
                <div className="absolute inset-0 opacity-[0.03]"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
            </div>

            {/* Delivery Notification Overlay Toast */}
            {showNotification && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0 pointer-events-none">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-none" />
                    <div style={{ animation: 'slide-up-fade 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards' }} 
                         className="pointer-events-auto relative w-full max-w-sm bg-gradient-to-b from-[#1c1c28] to-[#12121a] border border-white/20 p-8 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.5),0_0_40px_rgba(34,211,238,0.2)] text-center">
                        <button onClick={() => setShowNotification(false)} className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors">✕</button>
                        <div className="mx-auto w-20 h-20 bg-gradient-to-tr from-cyan-400 to-emerald-400 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.4)] mb-6 transform hover:scale-110 transition-transform">
                            <PartyPopper className="h-10 w-10 text-white" />
                        </div>
                        <h2 className="text-2xl font-black text-white tracking-tight mb-2">Food is Delivered! 🎉</h2>
                        <p className="text-white/60 mb-8 max-w-[260px] mx-auto text-sm leading-relaxed">Your piping hot order from {order.canteen_name} has successfully arrived! Enjoy your meal.</p>
                        <Link to="/canteens" className="block w-full py-4 bg-white text-black font-bold rounded-2xl shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-[1.02] transition-all">
                            Order Something Else
                        </Link>
                    </div>
                </div>
            )}

            <Layout>
                <div className="relative z-10 max-w-4xl mx-auto pt-8 pb-20">
                    <Link to="/canteens" className="inline-flex items-center text-sm font-medium text-white/50 hover:text-cyan-400 transition-colors group mb-8">
                        <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to canteens
                    </Link>

                    <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-8 border-b border-white/10 pb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-wider border border-cyan-500/30">
                                    Order #{order.id}
                                </span>
                                {isPaid && (
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1">
                                        <CheckCircle2 className="h-3 w-3" /> Paid
                                    </span>
                                )}
                                <span className="text-white/40 text-sm">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">Track Your Order</h1>
                            <p className="text-white/50 mt-1">{order.canteen_name}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        
                        {/* Main Status Column */}
                        <div className="lg:col-span-2 space-y-6">
                            
                            {/* Tracking Timeline */}
                            <Card className="bg-white/5 border-white/10 backdrop-blur-xl p-6 transition-all duration-300">
                                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-cyan-400" /> Order Progress
                                </h3>
                                
                                {!isPaid ? (
                                    <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-200">
                                        <h4 className="font-bold flex items-center gap-2 max-w-lg">Waiting for Payment...</h4>
                                        <p className="text-sm opacity-80 mt-1">We'll start preparing your food right after payment is received!</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-cyan-500 before:via-white/10 before:to-transparent">
                                        {['Order Placed', 'Food is Preparing', 'Ready for Pickup/Delivery', 'Out for Delivery', 'Delivered'].map((step, idx) => {
                                            const isCompleted = idx <= currentStepIndex;
                                            const isCurrent = idx === currentStepIndex;
                                            return (
                                                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#111118] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors duration-500"
                                                        style={{ backgroundColor: isCurrent ? '#22d3ee' : isCompleted ? '#a855f7' : '#1f2937' }}>
                                                        {isCompleted && !isCurrent ? <CheckCircle2 className="h-4 w-4 text-white" /> : <div className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-white' : 'bg-transparent'}`} />}
                                                    </div>
                                                    <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border transition-all duration-300 ${isCurrent ? 'bg-cyan-500/10 border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.1)]' : isCompleted ? 'bg-white/5 border-white/10' : 'bg-transparent border-transparent opacity-40'}`}>
                                                        <h4 className={`font-bold ${isCurrent ? 'text-cyan-400' : 'text-white'}`}>{step}</h4>
                                                        {isCurrent && <p className="text-xs text-white/50 mt-1">We are currently at this step.</p>}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </Card>

                            {/* Order Summary Items */}
                            <Card className="bg-white/5 border-white/10 backdrop-blur-xl p-6">
                                <h3 className="text-lg font-bold text-white mb-4">Order Items</h3>
                                <div className="space-y-3">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-white/10 text-white font-bold text-sm">
                                                    {item.quantity}x
                                                </div>
                                                <span className="text-white font-medium">{item.name}</span>
                                            </div>
                                            <span className="text-white/70 font-medium">₹{item.price * item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-lg font-bold">
                                    <span className="text-white">Total Amount</span>
                                    <span className="text-cyan-400 text-xl tracking-tight">₹{order.total_amount}</span>
                                </div>
                            </Card>
                        </div>

                        {/* Sidebar: Delivery & Payment Details */}
                        <div className="space-y-6">
                            
                            {/* Payment Section */}
                            <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl">
                                {isPaid ? (
                                    <div className="p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent">
                                        <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                                            <ShieldCheck className="h-10 w-10" />
                                        </div>
                                        <h3 className="text-2xl font-black text-emerald-400">Payment Successful</h3>
                                        <p className="text-white/50 mt-2 text-sm">Your transaction was verified securely.</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="p-6 border-b border-white/10 bg-gradient-to-br from-indigo-500/10 to-transparent">
                                            <h3 className="text-lg font-bold text-white mb-1">Make Payment</h3>
                                            <p className="text-sm text-white/50">Scan QR to pay ₹{order.total_amount}</p>
                                        </div>
                                        <div className="p-6 flex flex-col items-center justify-center bg-black/20">
                                            <div className="bg-white p-3 rounded-2xl shadow-2xl shadow-cyan-500/20 mb-6 transition-transform hover:scale-105 duration-300">
                                                <img src={order.payment_qr} alt="Payment QR Code" className="w-48 h-48 rounded-xl object-contain" />
                                            </div>
                                            <Button 
                                                onClick={handlePayment} 
                                                disabled={paymentProcessing}
                                                className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-3 rounded-xl shadow-lg border-0">
                                                {paymentProcessing ? 'Verifying...' : '✅ I have completed payment'}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Card>

                            {/* Delivery Info */}
                            {order.delivery_location && (
                                <Card className="bg-white/5 border-white/10 backdrop-blur-xl p-6">
                                    <h3 className="text-lg font-bold text-white mb-4">Delivery Details</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 shrink-0">
                                                <MapPin className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-white/40 font-medium uppercase tracking-wider">Location</p>
                                                <p className="text-white font-medium mt-0.5">{order.delivery_location}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400 shrink-0">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-white/40 font-medium uppercase tracking-wider">Delivery Partner</p>
                                                <p className="text-white font-medium mt-0.5">{order.delivery_person}</p>
                                                <p className="text-xs text-cyan-400 mt-0.5 inline-flex items-center gap-1">
                                                    Assigned <CheckCircle2 className="h-3 w-3" />
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            )}

                        </div>
                    </div>
                </div>
            </Layout>
        </div>
    );
}
