import { useParams, Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/ui/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { ArrowLeft, ShoppingBag, Plus, Utensils, CheckCircle, Minus, X } from 'lucide-react';
import { useState, useCallback, useRef, useEffect } from 'react';
import clsx from 'clsx';
import { menuAPI, ordersAPI } from '../api/index';

// Extract unique categories dynamically from loaded menu items
function useScrollReveal() {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
            { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return [ref, isVisible];
}

function AnimatedMenuItem({ children, delay = 0 }) {
    const [ref, isVisible] = useScrollReveal();
    return (
        <div ref={ref} className="transition-all duration-700 ease-out"
            style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.97)', transitionDelay: `${delay}ms` }}>
            {children}
        </div>
    );
}

export default function Menu() {
    const { canteenId } = useParams();
    const navigate = useNavigate();
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [menuError, setMenuError] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [cart, setCart] = useState({});
    const [orderLoading, setOrderLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(null);
    const [orderError, setOrderError] = useState('');
    const [showCart, setShowCart] = useState(false);
    const [paymentStep, setPaymentStep] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const toastTimeoutRef = useRef(null);

    const containerRef = useRef(null);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const animFrameRef = useRef(null);
    const [headerVisible, setHeaderVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setHeaderVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        menuAPI.getByCanteen(canteenId)
            .then(data => setMenuItems(data))
            .catch(err => setMenuError(err.message || 'Failed to load menu.'))
            .finally(() => setLoading(false));
    }, [canteenId]);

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

    const categories = ['All', ...new Set(menuItems.map(item => item.category))];
    const filteredItems = selectedCategory === 'All' ? menuItems : menuItems.filter(item => item.category === selectedCategory);

    const addToCart = (item) => {
        setCart(prev => ({ ...prev, [item.id]: { ...item, qty: (prev[item.id]?.qty || 0) + 1 } }));
        setToastMessage(`Added ${item.name} to cart`);
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        toastTimeoutRef.current = setTimeout(() => setToastMessage(''), 3000);
    };

    const removeFromCart = (itemId) => {
        setCart(prev => {
            const updated = { ...prev };
            if (updated[itemId].qty <= 1) delete updated[itemId];
            else updated[itemId] = { ...updated[itemId], qty: updated[itemId].qty - 1 };
            return updated;
        });
    };

    const cartItems = Object.values(cart);
    const totalItems = cartItems.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    const handleProceedToPay = () => {
        if (cartItems.length === 0) return;
        setPaymentStep(true);
    };

    const [deliveryLocation, setDeliveryLocation] = useState('');

    const handleConfirmPayment = async () => {
        if (!deliveryLocation.trim()) {
            setOrderError('Please enter a delivery location.');
            return;
        }

        setOrderLoading(true);
        setOrderError('');
        try {
            const items = cartItems.map(i => ({ menuItemId: i.id, quantity: i.qty, price: i.price }));
            const result = await ordersAPI.place({ canteenId: parseInt(canteenId), items, deliveryLocation });
            
            setCart({});
            setShowCart(false);
            setPaymentStep(false);
            
            // Redirect to order tracking
            navigate(`/order-status/${result.order.id}`);
        } catch (err) {
            setOrderError(err.message || 'Failed to place order.');
        } finally {
            setOrderLoading(false);
        }
    };

    const bx = (base, factor) => `calc(${base}% + ${(mousePos.x - 0.5) * factor}px)`;
    const by = (base, factor) => `calc(${base}% + ${(mousePos.y - 0.5) * factor}px)`;

    return (
        <div ref={containerRef} onMouseMove={handleMouseMove}
            className="relative min-h-screen overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1025 30%, #0d1520 60%, #111118 100%)' }}>

            <style>{`
                @keyframes blob-move-1 { 0%,100%{transform:translate(0,0) scale(1)} 25%{transform:translate(60px,-70px) scale(1.15)} 50%{transform:translate(-40px,50px) scale(0.9)} 75%{transform:translate(35px,60px) scale(1.08)} }
                @keyframes blob-move-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-70px,55px) scale(1.18)} 66%{transform:translate(50px,-40px) scale(0.88)} }
                @keyframes blob-move-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(65px,45px) scale(1.12)} }
                @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
                @keyframes cursor-glow-alt { 0%,100%{opacity:0.7;transform:translate(-50%,-50%) scale(0.95)} 50%{opacity:1;transform:translate(-50%,-50%) scale(1.1)} }
                @keyframes slide-up { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
            `}</style>

            {/* Background */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute h-[600px] w-[600px] rounded-full blur-[130px]"
                    style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.4) 0%, rgba(139,92,246,0.1) 60%, transparent 100%)', left: bx(60, 100), top: by(10, 80), animation: 'blob-move-3 15s ease-in-out infinite' }} />
                <div className="absolute h-[500px] w-[500px] rounded-full blur-[110px]"
                    style={{ background: 'radial-gradient(circle, rgba(103,232,249,0.45) 0%, rgba(34,211,238,0.12) 60%, transparent 100%)', left: bx(-15, 200), top: by(-15, 150), animation: 'blob-move-1 12s ease-in-out infinite' }} />
                <div className="absolute h-[480px] w-[480px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(251,113,133,0.4) 0%, rgba(244,63,94,0.1) 60%, transparent 100%)', right: bx(-10, -150), top: by(20, 120), animation: 'blob-move-2 14s ease-in-out infinite' }} />
                <div className="absolute h-[420px] w-[420px] rounded-full blur-[100px]"
                    style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.35) 0%, rgba(132,204,22,0.08) 60%, transparent 100%)', right: bx(20, -80), bottom: by(5, -60), animation: 'blob-move-3 18s ease-in-out infinite reverse' }} />
                <div className="absolute rounded-full transition-all duration-300 ease-out"
                    style={{ width: '600px', height: '600px', left: `${mousePos.x * 100}%`, top: `${mousePos.y * 100}%`, transform: 'translate(-50%,-50%)', background: 'radial-gradient(circle, rgba(167,139,250,0.15) 0%, rgba(103,232,249,0.05) 40%, transparent 70%)', animation: 'cursor-glow-alt 4s ease-in-out infinite' }} />
                <div className="absolute inset-0 opacity-[0.05]"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
            </div>

            {/* Order success toast */}
            {orderSuccess && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 backdrop-blur-xl px-6 py-4 text-white shadow-2xl"
                    style={{ animation: 'slide-up 0.4s ease-out' }}>
                    <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
                    <div>
                        <p className="font-semibold text-sm">Order placed! 🎉</p>
                        <p className="text-sm font-bold text-cyan-400 mt-0.5">Token: #{orderSuccess.order.token}</p>
                        <p className="text-xs text-white/60 mt-1">₹{Number(orderSuccess.order.totalAmount).toFixed(0)} • {orderSuccess.order.itemCount} item(s) • Order #{orderSuccess.order.id}</p>
                    </div>
                    <button onClick={() => setOrderSuccess(null)} className="ml-2 text-white/40 hover:text-white transition-colors">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* Add to cart toast */}
            {toastMessage && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 backdrop-blur-xl px-6 py-4 text-white shadow-2xl"
                    style={{ animation: 'slide-up 0.3s ease-out' }}>
                    <CheckCircle className="h-5 w-5 text-cyan-400 shrink-0" />
                    <div>
                        <p className="font-semibold text-sm">{toastMessage}</p>
                    </div>
                </div>
            )}

            {/* Cart drawer overlay */}
            {showCart && (
                <div className="fixed inset-0 z-40 flex justify-end">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowCart(false)} />
                    <div className="relative z-50 w-full max-w-sm bg-[#111118] border-l border-white/10 flex flex-col h-full shadow-2xl">
                        <div className="flex items-center justify-between p-6 border-b border-white/10">
                            <h2 className="text-lg font-bold text-white">{paymentStep ? 'Payment' : 'Your Cart'}</h2>
                            <button onClick={() => { setShowCart(false); setTimeout(() => setPaymentStep(false), 300); }} className="text-white/40 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
                        </div>
                        {paymentStep ? (
                            <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
                                <div className="text-center space-y-2">
                                    <h3 className="text-2xl font-bold text-white tracking-tight">Google Pay</h3>
                                    <p className="text-sm text-white/50">Scan QR Code to pay securely via UPI.</p>
                                </div>
                                <div className="p-4 rounded-3xl bg-white shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                                    <div className="w-48 h-48 rounded-2xl border-4 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3">
                                        <div className="flex items-center gap-1.5 font-bold text-gray-800 text-xl tracking-tight">
                                            <span className="text-blue-500">G</span><span className="text-red-500">P</span><span className="text-yellow-500">a</span><span className="text-green-500">y</span>
                                        </div>
                                        <p className="text-xs text-gray-400 font-medium">UPI QR Code</p>
                                    </div>
                                </div>
                                <p className="text-lg text-white/80">Amount: <span className="font-bold text-white text-2xl ml-1">₹{totalPrice}</span></p>
                                <div className="w-full space-y-3 pt-6">
                                    <Button onClick={handleConfirmPayment} disabled={orderLoading}
                                        className="w-full bg-white hover:bg-gray-100 text-black border-0 font-bold text-base h-12 shadow-xl shadow-white/10">
                                        {orderLoading ? 'Processing Payment...' : 'Simulate Payment'}
                                    </Button>
                                    <button onClick={() => setPaymentStep(false)} className="w-full h-10 text-sm font-medium text-white/50 hover:text-white transition-colors">
                                        Cancel Payment
                                    </button>
                                </div>
                            </div>
                        ) : (
                        <>
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {cartItems.length === 0 ? (
                                <p className="text-white/40 text-center py-10">Your cart is empty.</p>
                            ) : cartItems.map(item => (
                                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 p-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{item.name}</p>
                                        <p className="text-xs text-white/40">₹{item.price} × {item.qty}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => removeFromCart(item.id)} className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                                            <Minus className="h-3 w-3 text-white" />
                                        </button>
                                        <span className="text-white font-bold min-w-[20px] text-center text-sm">{item.qty}</span>
                                        <button onClick={() => addToCart(item)} className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                                            <Plus className="h-3 w-3 text-white" />
                                        </button>
                                    </div>
                                    <span className="text-sm font-bold text-white min-w-[45px] text-right">₹{item.price * item.qty}</span>
                                </div>
                            ))}
                        </div>
                        {cartItems.length > 0 && (
                            <div className="p-6 border-t border-white/10 space-y-4">
                                <div className="space-y-2 mb-4">
                                    <label className="text-sm font-medium text-white/80">Delivery Location</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Block A, Room 101" 
                                        value={deliveryLocation}
                                        onChange={(e) => setDeliveryLocation(e.target.value)}
                                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50"
                                    />
                                </div>
                                <div className="flex justify-between text-white font-bold text-lg">
                                    <span>Total</span>
                                    <span>₹{totalPrice}</span>
                                </div>
                                {orderError && <p className="text-xs text-red-400 text-center">{orderError}</p>}
                                <Button onClick={handleProceedToPay}
                                    className="w-full bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white border-0 shadow-lg shadow-cyan-500/20 disabled:opacity-60">
                                    {`Proceed to Pay • ₹${totalPrice}`}
                                </Button>
                            </div>
                        )}
                        </>
                        )}
                    </div>
                </div>
            )}

            {/* Page Content */}
            <div className="relative z-10 w-full">
                <Layout>
                    {/* Sticky header */}
                    <div className="sticky top-0 z-20 backdrop-blur-xl border-b border-white/5 bg-black/20 -mx-4 px-4 pb-4 pt-4 md:-mx-8 md:px-8 transition-all duration-1000 ease-out"
                        style={{ opacity: headerVisible ? 1 : 0, transform: headerVisible ? 'translateY(0)' : 'translateY(-20px)' }}>
                        <div className="flex items-center justify-between mb-6">
                            <Link to="/canteens" className="flex items-center text-sm font-medium text-white/50 hover:text-cyan-400 transition-colors group">
                                <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to canteens
                            </Link>
                            <Button variant="outline" size="sm"
                                onClick={() => setShowCart(true)}
                                className="relative border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20">
                                <ShoppingBag className="h-4 w-4 mr-2" /> Cart
                                {totalItems > 0 && (
                                    <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-[10px] font-bold text-white shadow-lg shadow-cyan-500/20">
                                        {totalItems}
                                    </span>
                                )}
                            </Button>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Utensils className="h-4 w-4 text-cyan-400" />
                                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">Freshly Prepared</span>
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Canteen Menu</h1>
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                                {categories.map(cat => (
                                    <button key={cat} onClick={() => setSelectedCategory(cat)}
                                        className={clsx(
                                            "rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-300 border whitespace-nowrap",
                                            selectedCategory === cat
                                                ? "bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                                                : "bg-white/5 text-white/60 border-white/5 hover:bg-white/10 hover:text-white"
                                        )}>
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-8 pb-12">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
                            ))}
                        </div>
                    )}

                    {/* Error */}
                    {!loading && menuError && (
                        <div className="text-center py-20">
                            <p className="text-red-400 mb-2">{menuError}</p>
                            <button onClick={() => navigate('/canteens')} className="text-sm text-cyan-400 hover:underline">Back to canteens</button>
                        </div>
                    )}

                    {/* Menu items grid */}
                    {!loading && !menuError && (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-8 pb-12">
                            {filteredItems.length === 0 ? (
                                <div className="col-span-3 text-center py-16 text-white/40">No items in this category.</div>
                            ) : filteredItems.map((item, index) => (
                                <AnimatedMenuItem key={item.id} delay={index * 100}>
                                    <Card className="group flex flex-row overflow-hidden border-white/10 bg-white/5 backdrop-blur-xl h-32 sm:h-auto sm:flex-col transition-all duration-300 hover:border-cyan-500/30 hover:bg-white/10 hover:shadow-2xl hover:shadow-cyan-500/5">
                                        <div className="w-32 sm:w-full sm:h-52 shrink-0 bg-white/5 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10" />
                                            <img src={item.image} alt={item.name}
                                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'; }}
                                            />
                                        </div>
                                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 text-white">
                                            <div>
                                                <h3 className="font-bold text-base sm:text-lg tracking-tight group-hover:text-cyan-400 transition-colors">{item.name}</h3>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/30 px-2 py-0.5 rounded-md bg-white/5 border border-white/5">{item.category}</span>
                                            </div>
                                            <div className="flex items-center justify-between mt-4">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-white/40 font-medium">Price</span>
                                                    <span className="text-xl font-black text-white tracking-tight">₹{item.price}</span>
                                                </div>
                                                <Button onClick={() => addToCart(item)}
                                                    className="h-10 w-10 rounded-xl p-0 bg-white text-black hover:bg-cyan-400 hover:text-white transition-all duration-300 shadow-xl">
                                                    <Plus className="h-5 w-5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                </AnimatedMenuItem>
                            ))}
                        </div>
                    )}
                </Layout>
            </div>
        </div>
    );
}
