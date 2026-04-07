import { useState, useEffect, useCallback, useRef } from 'react';
import { Layout } from '../components/ui/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { adminAPI, canteensAPI, menuAPI } from '../api';
import { CheckCircle2, XCircle, Users, Store, ClipboardList, Wallet, ExternalLink, Activity, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'canteens'
  
  // Users state
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);

  // Canteens state
  const [canteens, setCanteens] = useState([]);
  const [canteensLoading, setCanteensLoading] = useState(true);
  const [selectedCanteen, setSelectedCanteen] = useState(null);
  const [canteenActiveTab, setCanteenActiveTab] = useState('menu'); // 'menu' or 'transactions'
  const [canteenMenu, setCanteenMenu] = useState([]);
  const [canteenOrders, setCanteenOrders] = useState([]);
  const [canteenDataLoading, setCanteenDataLoading] = useState(false);

  // Mouse animation
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const animFrameRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
    });
  }, []);

  useEffect(() => {
      fetchUsers();
      fetchCanteens();
      return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
  }, []);

  const fetchUsers = () => {
    setUsersLoading(true);
    adminAPI.getUsers().then(setUsers).catch(console.error).finally(() => setUsersLoading(false));
  };

  const fetchCanteens = () => {
    setCanteensLoading(true);
    canteensAPI.getAll().then(setCanteens).catch(console.error).finally(() => setCanteensLoading(false));
  };

  const handleUpdateStatus = async (userId, newStatus) => {
    try {
      await adminAPI.updateUserStatus(userId, newStatus);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const loadCanteenData = async (canteen) => {
    setSelectedCanteen(canteen);
    setCanteenDataLoading(true);
    try {
      const [menu, orders] = await Promise.all([
        menuAPI.getByCanteen(canteen.id),
        adminAPI.getCanteenOrders(canteen.id)
      ]);
      setCanteenMenu(menu);
      setCanteenOrders(orders);
    } catch (err) {
      console.error(err);
    } finally {
      setCanteenDataLoading(false);
    }
  };

  const bx = (base, factor) => `calc(${base}% + ${(mousePos.x - 0.5) * factor}px)`;
  const by = (base, factor) => `calc(${base}% + ${(mousePos.y - 0.5) * factor}px)`;

  return (
    <div ref={containerRef} onMouseMove={handleMouseMove} className="relative min-h-screen overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1025 30%, #0d1520 60%, #111118 100%)' }}>
        
        <style>{`
            @keyframes blob-move-1 { 0%,100%{transform:translate(0,0) scale(1)} 25%{transform:translate(60px,-70px) scale(1.15)} 50%{transform:translate(-40px,50px) scale(0.9)} 75%{transform:translate(35px,60px) scale(1.08)} }
            @keyframes blob-move-2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-70px,55px) scale(1.18)} 66%{transform:translate(50px,-40px) scale(0.88)} }
            @keyframes blob-move-3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(65px,45px) scale(1.12)} }
            .glass-panel { background: rgba(255,255,255,0.03); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.05); }
        `}</style>

        {/* Dynamic Blobs */}
        <div className="pointer-events-none absolute inset-0">
            <div className="absolute h-[500px] w-[500px] rounded-full blur-[130px]"
                style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.2) 0%, transparent 70%)', left: bx(60, 100), top: by(10, 80), animation: 'blob-move-3 15s ease-in-out infinite' }} />
            <div className="absolute h-[600px] w-[600px] rounded-full blur-[110px]"
                style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)', left: bx(-15, 200), top: by(-15, 150), animation: 'blob-move-1 12s ease-in-out infinite' }} />
            <div className="absolute inset-0 opacity-[0.03]"
                style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        </div>

        <Layout>
            <div className="relative z-10 w-full mb-8 pt-6">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                        <Activity className="h-6 w-6 text-cyan-400" />
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">Admin Panel</span>
                    </div>
                    <button 
                        onClick={logout} 
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all text-sm font-bold shadow-[0_0_15px_rgba(239,68,68,0.15)]"
                    >
                        <LogOut className="h-4 w-4" /> Logout
                    </button>
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-8">Dashboard Overview</h1>

                <div className="flex space-x-2 mb-8 border-b border-white/10 pb-4">
                  <button onClick={() => setActiveTab('users')}
                    className={clsx("flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all", 
                      activeTab === 'users' ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)]" : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white")}>
                    <Store className="h-4 w-4" /> Manage Canteens
                  </button>
                  <button onClick={() => setActiveTab('canteens')}
                    className={clsx("flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all", 
                      activeTab === 'canteens' ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)]" : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white")}>
                    <Activity className="h-4 w-4" /> Canteen Insights
                  </button>
                </div>

                {activeTab === 'users' && (
                  <Card className="glass-panel text-white overflow-hidden rounded-3xl">
                    <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
                      <h3 className="font-bold text-lg">Registered Canteens Directory</h3>
                      <button onClick={fetchUsers} className="text-xs text-cyan-400 hover:text-white transition-colors">Refresh</button>
                    </div>
                    {usersLoading ? (
                      <div className="p-12 flex justify-center"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"/></div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                          <thead className="bg-black/30 text-white/50 text-xs uppercase tracking-wider">
                            <tr>
                              <th className="p-4 font-medium">Canteen Details</th>
                              <th className="p-4 font-medium">Department</th>
                              <th className="p-4 font-medium">Year</th>
                              <th className="p-4 font-medium">Status</th>
                              <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {users.map((user) => (
                              <tr key={user.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4">
                                  <p className="font-bold text-white">{user.name}</p>
                                  <p className="text-xs text-white/40 mt-0.5">{user.email}</p>
                                </td>
                                <td className="p-4 text-white/80">{user.department}</td>
                                <td className="p-4 text-white/80">{user.year || '-'}</td>
                                <td className="p-4">
                                  <span className={clsx("px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border",
                                    user.status === 'accepted' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                    user.status === 'rejected' ? "bg-red-500/10 text-red-400 border-red-500/20" :
                                    "bg-yellow-500/10 text-yellow-400 border-yellow-500/20")}>
                                    {user.status || 'pending'}
                                  </span>
                                </td>
                                <td className="p-4 text-right flex items-center justify-end gap-2">
                                  <button onClick={() => handleUpdateStatus(user.id, 'accepted')} disabled={user.status === 'accepted'}
                                    className="p-2 border border-emerald-500/30 text-emerald-400 rounded-lg hover:bg-emerald-500/20 disabled:opacity-30 disabled:hover:bg-transparent transition-all">
                                    <CheckCircle2 className="h-4 w-4" />
                                  </button>
                                  <button onClick={() => handleUpdateStatus(user.id, 'rejected')} disabled={user.status === 'rejected'}
                                    className="p-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 disabled:opacity-30 disabled:hover:bg-transparent transition-all">
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                            {users.length === 0 && (
                              <tr><td colSpan="5" className="p-8 text-center text-white/40">No canteens found.</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>
                )}

                {activeTab === 'canteens' && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Canteen List Sidebar */}
                    <div className="md:col-span-1 space-y-3">
                      {canteensLoading ? (
                        [...Array(4)].map((_, i) => <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />)
                      ) : (
                        canteens.map(canteen => (
                          <div key={canteen.id} onClick={() => loadCanteenData(canteen)}
                            className={clsx("p-4 rounded-2xl cursor-pointer border transition-all duration-300",
                              selectedCanteen?.id === canteen.id ? "bg-white/10 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]" : "glass-panel border-white/5 hover:bg-white/10")}>
                            <h4 className="font-bold text-white tracking-tight">{canteen.name}</h4>
                            <p className="text-xs text-white/50 truncate mt-1">{canteen.location}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Right Details Panel */}
                    <div className="md:col-span-3">
                      {!selectedCanteen ? (
                        <div className="h-full min-h-[400px] glass-panel rounded-3xl flex items-center justify-center text-white/30 border-dashed border-2 font-medium">
                          Select a canteen to view insights
                        </div>
                      ) : (
                        <Card className="glass-panel text-white overflow-hidden rounded-3xl h-full flex flex-col">
                          <div className="p-6 border-b border-white/5 flex flex-wrap gap-4 items-center justify-between bg-black/20">
                            <div>
                              <h2 className="text-2xl font-bold tracking-tight">{selectedCanteen.name}</h2>
                              <p className="text-sm text-cyan-400 mt-1">{selectedCanteen.location}</p>
                            </div>
                            <div className="flex bg-white/5 rounded-xl p-1">
                              <button onClick={() => setCanteenActiveTab('menu')}
                                className={clsx("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                                canteenActiveTab === 'menu' ? "bg-white text-black" : "text-white/60 hover:text-white")}>
                                <ClipboardList className="h-4 w-4" /> Menu
                              </button>
                              <button onClick={() => setCanteenActiveTab('transactions')}
                                className={clsx("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                                canteenActiveTab === 'transactions' ? "bg-white text-black" : "text-white/60 hover:text-white")}>
                                <Wallet className="h-4 w-4" /> Transactions
                              </button>
                            </div>
                          </div>

                          <div className="p-6 flex-1 overflow-y-auto min-h-[400px]">
                            {canteenDataLoading ? (
                              <div className="flex justify-center items-center h-full"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"/></div>
                            ) : canteenActiveTab === 'menu' ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {canteenMenu.map(item => (
                                  <div key={item.id} className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors">
                                    <div className="w-16 h-16 rounded-lg bg-black/40 overflow-hidden shrink-0">
                                      <img src={item.image} alt="" className="w-full h-full object-cover opacity-80" />
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-sm tracking-tight">{item.name}</h4>
                                      <p className="text-xl font-black text-cyan-400 tracking-tight mt-1">₹{item.price}</p>
                                    </div>
                                  </div>
                                ))}
                                {canteenMenu.length === 0 && <p className="col-span-full text-center text-white/40 py-10">No menu items found.</p>}
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {canteenOrders.map(order => (
                                  <div key={order.id} className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                                    <div>
                                      <div className="flex items-center gap-3 mb-2">
                                        <span className="font-bold text-lg">#{order.id}</span>
                                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-cyan-500/20 text-cyan-400 rounded-md border border-cyan-500/30">₹{order.total_amount}</span>
                                      </div>
                                      <p className="text-sm font-bold text-white mb-1">{order.user_name} <span className="text-white/40 font-normal ml-2">{order.user_email}</span></p>
                                      <p className="text-xs text-white/50">{order.items ? order.items.map(i => `${i.quantity}x ${i.name}`).join(', ') : 'No items'}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2 text-right">
                                      <p className="text-xs text-white/40">{new Date(order.created_at).toLocaleString()}</p>
                                      <a href={order.payment_qr} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300">
                                        <ExternalLink className="h-3 w-3" /> View QR Transaction
                                      </a>
                                    </div>
                                  </div>
                                ))}
                                {canteenOrders.length === 0 && <p className="text-center text-white/40 py-10">No transactions yet.</p>}
                              </div>
                            )}
                          </div>
                        </Card>
                      )}
                    </div>
                  </div>
                )}
            </div>
        </Layout>
    </div>
  );
}
