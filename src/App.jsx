import React, { useState, useEffect, useRef } from 'react';
import { signInWithGoogle, logoutFirebase } from "./firebase";
import { io } from 'socket.io-client';
import AdminPromotionsPanel from './AdminPromotionsPanel';
const HOST = window.location.hostname;
const API_URL = `https://zippy-backend-vc4w.onrender.com/api`;
const socket = io(`https://zippy-backend-vc4w.onrender.com`); // <--- YAHAN ADD HOGA SOCKET CONNECTION
// 👇👇 BAS YE 4 LINES YAHAN PASTE KAR DO 👇👇
const getImgSrc = (path) => {
  if (!path) return 'https://via.placeholder.com/150';
  return path.startsWith('http') ? path : `https://zippy-backend-vc4w.onrender.com/uploads/${path}`;
};
// 👆👆 =================================== 👆👆

// Razorpay ka popup kholne ke liye script load karna padta hai
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};
// 👆👆 =================================== 👆👆

/* =========================================
   CRYSTAL-CLEAR LIQUID GLASS MOBILE NAV
   (True Transparent Glass + Live Light Reflection + Persistent Over Cart)
========================================= */
function LiquidGlassMobileNav({
  view,
  setView,
  isCartOpen,
  setIsCartOpen,
  cartItemCount = 0,
}) {
  const navRef = React.useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragLeftPct, setDragLeftPct] = useState(null);
  const [lightX, setLightX] = useState(50);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [velocityScale, setVelocityScale] = useState(1);
  const lastXRef = React.useRef(0);
  const lastIdxRef = React.useRef(null);

  const NAV_ITEMS = [
    {
      id: 'home',
      label: 'Home',
      action: () => {
        setIsCartOpen(false);
        setView('home');
      },
      icon: (active) => (
        <svg
          className="w-[22px] h-[22px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={active ? 1.6 : 2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 01-1.5 1.5h-4.75a.75.75 0 01-.75-.75v-5.25a2 2 0 00-2-2h0a2 2 0 00-2 2v5.25a.75.75 0 01-.75.75H4.5A1.5 1.5 0 013 20v-9.5z"
          />
        </svg>
      ),
    },
    {
      id: 'categories',
      label: 'Categories',
      action: () => {
        setIsCartOpen(false);
        setView('categories');
      },
      icon: (active) => (
        <svg
          className="w-[22px] h-[22px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={active ? 1.6 : 2}
        >
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
        </svg>
      ),
    },
    {
      id: 'cart',
      label: 'Cart',
      badge: cartItemCount,
      action: () => setIsCartOpen(true),
      icon: (active) => (
        <svg
          className="w-[22px] h-[22px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={active ? 1.6 : 2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.5 3.5h2.2l2.1 10.2a2 2 0 002 1.6h8.9a2 2 0 001.95-1.55l1.6-6.75H6.1"
          />
          <circle cx="9.5" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      id: 'help',
      label: 'Support',
      action: () => {
        setIsCartOpen(false);
        setView('help');
      },
      icon: (active) => (
        <svg
          className="w-[22px] h-[22px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2.1 : 1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.75 11V10a7.25 7.25 0 0114.5 0v1" />
          <rect
            x="3"
            y="11"
            width="3.5"
            height="5.5"
            rx="1.75"
            fill={active ? 'currentColor' : 'none'}
          />
          <rect
            x="17.5"
            y="11"
            width="3.5"
            height="5.5"
            rx="1.75"
            fill={active ? 'currentColor' : 'none'}
          />
          <path d="M19.25 16.5c0 2.1-1.6 3.5-4.25 3.5h-1" />
          <rect
            x="10.5"
            y="18.75"
            width="3.5"
            height="2.5"
            rx="1.25"
            fill={active ? 'currentColor' : 'none'}
          />
        </svg>
      ),
    },
  ];

  const activeIdx = isCartOpen
    ? 2
    : Math.max(
        0,
        NAV_ITEMS.findIndex((item) => item.id === view)
      );

  const count = NAV_ITEMS.length;
  const slotWidthPct = 100 / count;

  const getPosFromClientX = (clientX) => {
    const rect = navRef.current?.getBoundingClientRect();
    if (!rect) return { idx: activeIdx, clampedLeft: activeIdx * slotWidthPct, rawPct: 50 };
    const relX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const rawPct = (relX / rect.width) * 100;
    const idx = Math.min(count - 1, Math.max(0, Math.floor(rawPct / slotWidthPct)));
    const clampedLeft = Math.max(
      0,
      Math.min(100 - slotWidthPct, rawPct - slotWidthPct / 2)
    );
    return { idx, clampedLeft, rawPct };
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { idx, clampedLeft, rawPct } = getPosFromClientX(e.clientX);
    setIsDragging(true);
    setDragLeftPct(clampedLeft);
    setLightX(rawPct);
    setHoveredIdx(idx);
    lastXRef.current = e.clientX;
    lastIdxRef.current = idx;
    if (navigator.vibrate) navigator.vibrate(8);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const { idx, clampedLeft, rawPct } = getPosFromClientX(e.clientX);
    const dx = Math.abs(e.clientX - lastXRef.current);
    lastXRef.current = e.clientX;

    setVelocityScale(1 + Math.min(dx * 0.009, 0.16));
    setDragLeftPct(clampedLeft);
    setLightX(rawPct);
    setHoveredIdx(idx);

    if (idx !== lastIdxRef.current) {
      lastIdxRef.current = idx;
      if (navigator.vibrate) navigator.vibrate(6);
    }
  };

  const finishDrag = (e) => {
    if (!isDragging) return;
    const { idx } = getPosFromClientX(e.clientX);
    setIsDragging(false);
    setDragLeftPct(null);
    setHoveredIdx(null);
    setVelocityScale(1);
    setLightX(idx * slotWidthPct + slotWidthPct / 2);
    NAV_ITEMS[idx]?.action();
  };

  const displayIdx = isDragging && hoveredIdx !== null ? hoveredIdx : activeIdx;
  const pillLeftPct =
    isDragging && dragLeftPct !== null ? dragLeftPct : activeIdx * slotWidthPct;
  const activeLightX = isDragging ? lightX : activeIdx * slotWidthPct + slotWidthPct / 2;

  return (
    <div className="md:hidden fixed bottom-8 inset-x-4 z-[9999] flex justify-center pointer-events-none select-none">
      <style>{`
        .zippy-clear-glass {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.44) 0%,
            rgba(255, 255, 255, 0.16) 48%,
            rgba(255, 255, 255, 0.32) 100%
          );
          backdrop-filter: blur(22px) saturate(210%) brightness(1.06);
          -webkit-backdrop-filter: blur(22px) saturate(210%) brightness(1.06);
          border: 1px solid rgba(255, 255, 255, 0.68);
          box-shadow:
            0 18px 40px rgba(15, 23, 42, 0.16),
            0 4px 12px rgba(15, 23, 42, 0.08),
            inset 0 2px 1.5px rgba(255, 255, 255, 0.92),
            inset 0 -2px 3px rgba(11, 92, 255, 0.10),
            inset 1.5px 0 2px rgba(255, 255, 255, 0.65),
            inset -1.5px 0 2px rgba(255, 255, 255, 0.55);
        }

        .zippy-clear-droplet {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.85) 0%,
            rgba(255, 255, 255, 0.38) 52%,
            rgba(255, 255, 255, 0.64) 100%
          );
          backdrop-filter: blur(12px) saturate(180%);
          -webkit-backdrop-filter: blur(12px) saturate(180%);
          box-shadow:
            0 6px 18px rgba(11, 92, 255, 0.14),
            0 2px 6px rgba(15, 23, 42, 0.08),
            inset 0 2px 1.5px rgba(255, 255, 255, 1),
            inset 0 -1.5px 2px rgba(11, 92, 255, 0.16),
            0 0 0 0.75px rgba(255, 255, 255, 0.85);
        }

        .zippy-clear-droplet-drag {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.92) 0%,
            rgba(219, 234, 254, 0.45) 55%,
            rgba(255, 255, 255, 0.72) 100%
          );
          backdrop-filter: blur(14px) saturate(220%);
          -webkit-backdrop-filter: blur(14px) saturate(220%);
          box-shadow:
            0 10px 24px rgba(11, 92, 255, 0.24),
            inset 0 2.5px 2px rgba(255, 255, 255, 1),
            inset 0 -2px 3px rgba(59, 130, 246, 0.28),
            0 0 0 1px rgba(255, 255, 255, 0.95);
        }
      `}</style>

      <nav
        ref={navRef}
        aria-label="Mobile Navigation"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{ touchAction: 'none' }}
        className="zippy-clear-glass pointer-events-auto relative w-full max-w-[368px] h-[66px] rounded-full p-1.5 flex items-center overflow-hidden"
      >
        {/* Dynamic Specular Light Reflection Following Finger / Active Tab */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(120px circle at ${activeLightX}% 0%, rgba(255, 255, 255, 0.95) 0%, rgba(191, 219, 254, 0.35) 38%, transparent 72%)`,
            transition: isDragging ? 'none' : 'background 360ms ease',
          }}
          className="pointer-events-none absolute inset-0 rounded-full"
        />

        {/* Crisp Curved Top Glass Rim Glint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-[1px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white to-transparent opacity-95"
        />

        {/* Bottom Subtle Chromatic Caustic Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-blue-400/50 to-transparent"
        />

        {/* Sliding Liquid Glass Droplet */}
        <div
          aria-hidden="true"
          style={{
            width: `calc(${slotWidthPct}% - 6px)`,
            left: `calc(${pillLeftPct}% + 3px)`,
            transform: isDragging
              ? `scaleX(${velocityScale}) scaleY(1.07)`
              : 'scaleX(1) scaleY(1)',
            transition: isDragging
              ? 'transform 110ms ease-out'
              : 'left 380ms cubic-bezier(0.22, 1.28, 0.36, 1), transform 280ms cubic-bezier(0.22, 1.28, 0.36, 1)',
          }}
          className={`pointer-events-none absolute top-1.5 bottom-1.5 rounded-full overflow-hidden ${
            isDragging ? 'zippy-clear-droplet-drag' : 'zippy-clear-droplet'
          }`}
        >
          {/* Glossy curved light arc inside the droplet */}
          <div className="absolute inset-x-2 top-0.5 h-[42%] rounded-full bg-gradient-to-b from-white/90 to-transparent" />
        </div>

        {/* Navigation Items */}
        {NAV_ITEMS.map((item, idx) => {
          const isActive = displayIdx === idx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                item.action();
              }}
              className={`relative z-10 flex-1 h-full flex flex-col items-center justify-center gap-0.5 rounded-full transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'text-[#0b5cff] scale-[1.05]'
                  : 'text-slate-800/80 hover:text-slate-950'
              }`}
            >
              <div className="relative flex items-center justify-center drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)]">
                {item.icon(isActive)}
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff3b30] text-white text-[10px] font-extrabold flex items-center justify-center shadow-[0_2px_8px_rgba(255,59,48,0.45)] ring-[1.5px] ring-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)] transition-all ${
                  isActive ? 'font-extrabold text-[#0b5cff]' : 'font-semibold text-slate-800/80'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function SellerDashboard({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [togglingIds, setTogglingIds] = useState({});
  const [restockingIds, setRestockingIds] = useState({});
  const togglingIdsRef = useRef({});
  const lastToggledAtRef = useRef({});

  const handleToggleStock = async (product) => {
    const id = product._id || product.id;
    if (togglingIdsRef.current[id]) return;

    const nextInStock = product.inStock === false ? true : false;

    togglingIdsRef.current[id] = true;
    lastToggledAtRef.current[id] = Date.now();
    setTogglingIds((prev) => ({ ...prev, [id]: true }));
    setProducts((prev) =>
      prev.map((item) =>
        (item._id || item.id) === id ? { ...item, inStock: nextInStock } : item
      )
    );

    try {
      const res = await fetch(`${API_URL}/products/${id}/toggle-stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: nextInStock }),
      });

      if (!res.ok) throw new Error('Failed to update stock');
      const updated = await res.json();

      lastToggledAtRef.current[id] = Date.now();
      setProducts((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id
            ? {
                ...item,
                ...updated,
                inStock: typeof updated?.inStock === 'boolean' ? updated.inStock : nextInStock,
              }
            : item
        )
      );
    } catch (err) {
      console.error(err);
      setProducts((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id ? { ...item, inStock: !nextInStock } : item
        )
      );
      showToast('Could not update stock status. Please try again.', 'error');
    } finally {
      delete togglingIdsRef.current[id];
      setTogglingIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };
  const [orders, setOrders] = useState([]);
  const [newProduct, setNewProduct] = useState({ title: '', price: '', category: 'Fresh', file: null });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  const [activeTab, setActiveTab] = useState('orders');
  const [orderFilter, setOrderFilter] = useState('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [inventorySearch, setInventorySearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const EMPTY_COUPON_FORM = {
    code: '',
    discountType: 'FLAT',
    discountValue: '',
    maxDiscount: '',
    minOrderAmount: '',
    description: '',
    startsAt: '',
    expiresAt: '',
    isSingleUse: false,
    usageLimit: '',
  };
  const [coupons, setCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState(EMPTY_COUPON_FORM);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [togglingCouponIds, setTogglingCouponIds] = useState({});
  const togglingCouponIdsRef = useRef({});
  const lastCouponToggledAtRef = useRef({});

  const CATEGORIES = [
    'Fresh', 'Grocery', 'Electronics', 'Fashion', 'Beauty',
    'Home', 'Kids', '50% Off', 'School Time', "Father's Day"
  ];

  const DELIVERY_NOTE_LABELS = {
    door: 'Leave at door',
    call: 'Avoid calling',
    bell: "Don't ring bell",
    guard: 'Leave with guard',
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const resolveImg = (path) =>
    path?.startsWith('http') ? path : `${API_URL.replace('/api', '')}/uploads/${path}`;

  const getGoogleMapsUrl = (addr) => {
    if (!addr) return '#';
    if (addr.lat && addr.lng) {
      return `https://www.google.com/maps/search/?api=1&query=${addr.lat},${addr.lng}`;
    }
    const fullQuery = [addr.houseNo, addr.area, addr.landmark, addr.city, addr.pincode]
      .filter(Boolean)
      .join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`;
  };

  const handleCopyForRider = async (order) => {
    const addr = order.deliveryAddress || {};
    const addressLine = [
      addr.houseNo,
      addr.area,
      addr.landmark ? `Near ${addr.landmark}` : '',
      addr.city,
      addr.pincode,
    ]
      .filter(Boolean)
      .join(', ');

    const noteText = order.deliveryNote
      ? `\nInstruction: ${DELIVERY_NOTE_LABELS[order.deliveryNote] || order.deliveryNote}`
      : '';

    const shareText = `Order #${order._id ? order._id.slice(-6) : '---'}\nCustomer: ${addr.fullName || order.customerName}\nPhone: +91 ${addr.phone || 'N/A'}\nAddress (${addr.label || 'Home'}): ${addressLine}${noteText}\nMap: ${getGoogleMapsUrl(addr)}`;

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Delivery details copied for rider!', 'success');
    } catch {
      showToast('Could not copy address automatically.', 'error');
    }
  };

  const loadData = () => {
    const fetchStartedAt = Date.now();

    fetch(`${API_URL}/products/all`)
      .then((res) => res.json())
      .then((data) => {
        const sellerList = Array.isArray(data)
          ? data.filter((p) => p.sellerId === user.id)
          : [];

        setProducts((prev) =>
          sellerList.map((serverItem) => {
            const id = serverItem._id || serverItem.id;
            const isToggling = Boolean(togglingIdsRef.current[id]);
            const isStalePoll =
              lastToggledAtRef.current[id] &&
              fetchStartedAt < lastToggledAtRef.current[id];

            if (isToggling || isStalePoll) {
              const localItem = prev.find((p) => (p._id || p.id) === id);
              if (localItem) return { ...serverItem, inStock: localItem.inStock };
            }
            return serverItem;
          })
        );
      })
      .catch((err) => console.error(err));

    fetch(`${API_URL}/orders/seller/${user.id}`)
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data) ? data.reverse() : []))
      .catch((err) => console.error(err));
  };
  const couponFetchStartedAt = Date.now();
    fetch(`${API_URL}/coupons?all=true`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setCoupons((prev) =>
          list.map((serverItem) => {
            const id = serverItem._id || serverItem.id;
            const isToggling = Boolean(togglingCouponIdsRef.current[id]);
            const isStalePoll =
              lastCouponToggledAtRef.current[id] &&
              couponFetchStartedAt < lastCouponToggledAtRef.current[id];

            if (isToggling || isStalePoll) {
              const localItem = prev.find((c) => (c._id || c.id) === id);
              if (localItem) return { ...serverItem, isActive: localItem.isActive };
            }
            return serverItem;
          })
        );
      })
      .catch((err) => console.error(err));

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setNewProduct({ ...newProduct, file });
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', newProduct.title);
      formData.append('price', newProduct.price);
      if (newProduct.mrp) formData.append('mrp', newProduct.mrp);
      if (newProduct.stock !== undefined && String(newProduct.stock).trim() !== '') {
   formData.append('stock', String(newProduct.stock));
 }
 formData.append('actorSellerId', user?.email || user?._id || '');
 formData.append('actorRole', user?.role || 'seller');
 if (newProduct.discountActive && Number(newProduct.discountValue) > 0) {
   formData.append('discountActive', 'true');
   formData.append('discountType', newProduct.discountType || 'PERCENTAGE');
   formData.append('discountValue', String(newProduct.discountValue));
   if (newProduct.discountStartsAt) formData.append('discountStartsAt', newProduct.discountStartsAt);
   if (newProduct.discountEndsAt) formData.append('discountEndsAt', newProduct.discountEndsAt);
   if (newProduct.discountBadge) formData.append('discountBadge', newProduct.discountBadge);
 }
      formData.append('category', newProduct.category);
      formData.append('file', newProduct.file);
      formData.append('sellerId', user.id);

      const res = await fetch(`${API_URL}/products/upload`, { method: 'POST', body: formData });
      if (res.ok) {
        setNewProduct({ title: '', price: '', category: 'Fresh', file: null });
        setPreviewUrl(null);
        loadData();
        showToast('Product published to live store!', 'success');
        setActiveTab('inventory');
      } else {
        showToast('Failed to publish product.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error while uploading.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const res = await fetch(`${API_URL}/orders/update?orderId=${orderId}&status=${status}`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      loadData();
      if (!res.ok) {
        showToast(data.message || 'Could not update order status', 'error');
        return;
      }
      showToast(`Order marked as ${status}`, 'success');
    } catch (err) {
      console.error('Status update error:', err);
      showToast('Network error updating order status', 'error');
    }
  };

  const handleDelete = async (productId) => {
    const isConfirmed = window.confirm('Are you sure you want to delete this product from your inventory?');
    if (!isConfirmed) return;

    try {
      const response = await fetch(`${API_URL}/products/delete/${productId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        showToast('Product deleted from inventory', 'success');
        loadData();
      } else {
        showToast('Failed to delete product.', 'error');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      showToast('Error deleting product.', 'error');
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
  };
  const handleDeactivateDiscount = async (product) => {
 try {
   const res = await fetch(
     `${API_URL}/products/${product._id || product.id}/discount/deactivate`,
     {
       method: 'PATCH',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
         actorSellerId: user?.email || user?._id || product.sellerId,
         actorUserId: user?._id || user?.id || '',
         actorEmail: user?.email || '',
         actorRole: user?.role || 'seller',
       }),
     }
   );
   const data = await res.json().catch(() => ({}));
   if (!res.ok) {
     showToast(data.message || 'Could not deactivate discount', 'error');
     return;
   }
   showToast('Seller discount deactivated', 'success');
   loadData();
 } catch (err) {
   console.error(err);
   showToast('Network error deactivating discount', 'error');
 }
};


  const handleQuickRestock = async (product, addQty = 10) => {
const pid = product._id || product.id;
setRestockingIds((prev) => ({ ...prev, [pid]: true }));
try {
const res = await fetch(`${API_URL}/products/${pid}/restock`, {
method: 'PATCH',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
addQty,
actorSellerId: user?.email || user?._id || product.sellerId,
actorUserId: user?._id || user?.id || '',
actorEmail: user?.email || '',
actorRole: user?.role || 'seller',
}),
});
const data = await res.json().catch(() => ({}));
if (!res.ok) {
showToast(data.message || 'Could not restock product', 'error');
return;
}
showToast(data.message || `Added +${addQty} units to stock`, 'success');
loadData();
} catch (err) {
console.error(err);
showToast('Network error while restocking', 'error');
} finally {
setRestockingIds((prev) => ({ ...prev, [pid]: false }));
}
};

  const handleEditCouponClick = (coupon) => {
    const toDateInput = (val) => {
      if (!val) return '';
      const d = new Date(val);
      return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
    };

    setEditingCouponId(coupon._id || coupon.id);
    setNewCoupon({
      code: coupon.code || '',
      discountType: coupon.discountType || 'FLAT',
      discountValue: coupon.discountValue ? String(coupon.discountValue) : '',
      maxDiscount: coupon.maxDiscount ? String(coupon.maxDiscount) : '',
      minOrderAmount: coupon.minOrderAmount ? String(coupon.minOrderAmount) : '',
      description: coupon.description || '',
      startsAt: toDateInput(coupon.startsAt),
      expiresAt: toDateInput(coupon.expiresAt),
      isSingleUse: Boolean(coupon.isSingleUse),
      usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : '',
    });
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) {
      showToast('Enter a coupon code', 'error');
      return;
    }

    setCreatingCoupon(true);
    const payload = {
      code: newCoupon.code.trim().toUpperCase(),
      discountType: newCoupon.discountType,
      discountValue:
        newCoupon.discountType === 'FREE_DELIVERY'
          ? 0
          : Number(newCoupon.discountValue || 0),
      maxDiscount: newCoupon.maxDiscount ? Number(newCoupon.maxDiscount) : null,
      minOrderAmount: Number(newCoupon.minOrderAmount || 0),
      description: newCoupon.description.trim(),
      startsAt: newCoupon.startsAt || null,
      expiresAt: newCoupon.expiresAt || null,
      isSingleUse: Boolean(newCoupon.isSingleUse),
      usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : null,
    };

    try {
      const url = editingCouponId
        ? `${API_URL}/coupons/${editingCouponId}`
        : `${API_URL}/coupons`;
      const method = editingCouponId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Could not save coupon', 'error');
        return;
      }

      if (editingCouponId) {
        setCoupons((prev) =>
          prev.map((c) => ((c._id || c.id) === editingCouponId ? data : c))
        );
        showToast(`Coupon ${data.code} updated!`, 'success');
      } else {
        setCoupons((prev) => [data, ...prev]);
        showToast(`Coupon ${data.code} is now live!`, 'success');
      }

      setEditingCouponId(null);
      setNewCoupon(EMPTY_COUPON_FORM);
    } catch (err) {
      console.error(err);
      showToast('Network error while saving coupon', 'error');
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleToggleCoupon = async (coupon) => {
    const id = coupon._id || coupon.id;
    if (togglingCouponIdsRef.current[id]) return;

    const nextActive = !coupon.isActive;
    togglingCouponIdsRef.current[id] = true;
    lastCouponToggledAtRef.current[id] = Date.now();
    setTogglingCouponIds((prev) => ({ ...prev, [id]: true }));
    setCoupons((prev) =>
      prev.map((c) => ((c._id || c.id) === id ? { ...c, isActive: nextActive } : c))
    );

    try {
      const res = await fetch(`${API_URL}/coupons/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) throw new Error('Failed to toggle coupon');
      const updated = await res.json();

      lastCouponToggledAtRef.current[id] = Date.now();
      setCoupons((prev) =>
        prev.map((c) => ((c._id || c.id) === id ? updated : c))
      );
      showToast(
        `${updated.code} ${updated.isActive ? 'activated' : 'paused'}`,
        'success'
      );
    } catch (err) {
      console.error(err);
      setCoupons((prev) =>
        prev.map((c) => ((c._id || c.id) === id ? { ...c, isActive: !nextActive } : c))
      );
      showToast('Could not update coupon status', 'error');
    } finally {
      delete togglingCouponIdsRef.current[id];
      setTogglingCouponIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    const id = coupon._id || coupon.id;
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;

    try {
      const res = await fetch(`${API_URL}/coupons/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => (c._id || c.id) !== id));
        if (editingCouponId === id) {
          setEditingCouponId(null);
          setNewCoupon(EMPTY_COUPON_FORM);
        }
        showToast(`Deleted coupon ${coupon.code}`, 'success');
      } else {
        showToast('Failed to delete coupon', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error deleting coupon', 'error');
    }
  };

  const cancelledOrders = orders.filter(o => o.status === 'CANCELLED').length;
  const activeOrders = orders.filter(
    o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  ).length;
  const deliveredOrders = orders.filter(o => o.status === 'DELIVERED').length;
  const totalRevenue = orders
    .filter(o => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const nonCancelledCount = orders.length - cancelledOrders;
  const fulfillmentRate =
    nonCancelledCount > 0 ? Math.round((deliveredOrders / nonCancelledCount) * 100) : 100;

  const filteredOrders = orders.filter(o => {
    const matchesStatus = orderFilter === 'ALL' || o.status === orderFilter;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    const nameMatch = String(o.customerName || '').toLowerCase().includes(q);
    const idMatch = String(o._id || '').toLowerCase().includes(q);
    const phoneMatch = String(o.deliveryAddress?.phone || '').toLowerCase().includes(q);
    const areaMatch = String(o.deliveryAddress?.area || '').toLowerCase().includes(q);
    const pinMatch = String(o.deliveryAddress?.pincode || '').toLowerCase().includes(q);
    return matchesStatus && (nameMatch || idMatch || phoneMatch || areaMatch || pinMatch);
  });

  const filteredProducts = products.filter(p => {
    const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return matchesCat;
    return matchesCat && String(p.title || '').toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-[#f6f7fb] pb-24 relative z-10 selection:bg-blue-200 selection:text-blue-900">
      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          user={user}
          onClose={() => {
            setEditingProduct(null);
            loadData();
          }}
        />
      )}

      {toast && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-[120] px-5 py-3.5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] text-xs md:text-sm font-black flex items-center gap-2.5 border bg-white ${
            toast.type === 'success' ? 'border-emerald-200 text-emerald-700' : 'border-rose-200 text-rose-700'
          }`}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
          {toast.message}
        </div>
      )}

      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 -right-40 w-[28rem] h-[28rem] bg-blue-200/40 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 -left-40 w-[28rem] h-[28rem] bg-indigo-200/35 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-6 md:pt-8 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center justify-between sm:justify-start gap-3.5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0b5cff] to-indigo-600 flex items-center justify-center text-white text-xl shadow-lg shadow-blue-500/25 shrink-0">
                ⚡
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none">
                  Partner Central
                </h1>
                <p className="text-xs font-bold text-gray-400 mt-1">
                  Zippy Seller Hub · {user.name}
                </p>
              </div>
            </div>

            <div className="flex sm:hidden items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-full text-[10px] font-black shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Online
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-2 rounded-full text-xs font-black">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Store Online
            </div>

            <button
              onClick={() => setActiveTab('add')}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl sm:rounded-full bg-[#0b5cff] hover:bg-blue-700 text-white font-black text-xs transition-all cursor-pointer shadow-md shadow-blue-500/20 text-center"
            >
              + Add Item
            </button>

            <button
              onClick={onLogout}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl sm:rounded-full bg-white border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white hover:border-rose-600 font-black text-xs transition-all cursor-pointer shadow-2xs text-center"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch mb-6">
          <div className="lg:col-span-7 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b5cff] via-blue-700 to-[#111827] p-6 md:p-7 text-white shadow-[0_20px_50px_rgba(11,92,255,0.22)] flex flex-col justify-between">
            <div className="absolute -top-20 -right-20 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-20 -left-16 w-48 h-48 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10 pb-5 border-b border-white/15">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full text-blue-100 mb-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Verified Partner Store
              </span>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                Welcome back, {user.name}
              </h2>
              <p className="text-xs md:text-sm font-semibold text-blue-100/80 mt-1">
                {activeOrders > 0
                  ? `You have ${activeOrders} active order${activeOrders > 1 ? 's' : ''} requiring immediate action.`
                  : 'All incoming orders are fulfilled. Ready for new orders!'}
              </p>
            </div>

            <div className="relative z-10 mt-5 bg-black/20 rounded-2xl p-4 border border-white/10">
              <div className="flex justify-between items-center text-xs font-bold mb-2">
                <span className="text-blue-100">Order Fulfillment Rate</span>
                <span className="text-white font-black">{fulfillmentRate}% Completed</span>
              </div>
              <div className="w-full bg-white/15 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-300 to-cyan-300 rounded-full transition-all duration-700"
                  style={{ width: `${fulfillmentRate}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {[
              { label: 'Total Revenue', value: `₹${totalRevenue.toFixed(0)}`, color: 'text-[#0b5cff]', dot: 'bg-[#0b5cff]', sub: `${orders.length} total orders` },
              { label: 'Active Orders', value: activeOrders, color: 'text-amber-600', dot: 'bg-amber-500', sub: 'Needs packing/dispatch' },
              { label: 'Live Items', value: products.length, color: 'text-indigo-600', dot: 'bg-indigo-500', sub: 'In your catalog' },
              { label: 'Delivered', value: deliveredOrders, color: 'text-emerald-600', dot: 'bg-emerald-500', sub: 'Completed orders' },
            ].map((kpi, i) => (
              <div key={i} className="bg-white rounded-[1.5rem] border border-gray-200/80 p-4 md:p-5 shadow-2xs flex flex-col justify-between hover:border-blue-200 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{kpi.label}</span>
                  <span className={`w-2 h-2 rounded-full ${kpi.dot}`}></span>
                </div>
                <div>
                  <p className={`text-2xl md:text-3xl font-black tracking-tight ${kpi.color}`}>{kpi.value}</p>
                  <p className="text-[11px] font-bold text-gray-400 mt-0.5">{kpi.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[1.5rem] sm:rounded-[1.75rem] border border-gray-200/80 p-1.5 sm:p-2 shadow-2xs mb-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
          {[
            { id: 'orders', label: 'Live Orders', shortLabel: 'Orders', count: activeOrders, badgeColor: 'bg-amber-100 text-amber-700' },
            { id: 'inventory', label: 'Inventory', shortLabel: 'Inventory', count: products.length, badgeColor: 'bg-blue-100 text-[#0b5cff]' },
            { id: 'coupons', label: 'Coupons', shortLabel: 'Coupons', count: coupons.filter((c) => c.isActive).length, badgeColor: 'bg-emerald-100 text-emerald-700' },
            { id: 'add', label: '+ Restock / Add Item', shortLabel: '+ Add Item', count: null },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl text-[11px] sm:text-sm font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-black ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : tab.badgeColor
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'orders' && (
          <div className="bg-white rounded-[2rem] border border-gray-200/80 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] overflow-hidden">
            <div className="p-4 md:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {['ALL', 'RECEIVED', 'PACKING', 'DISPATCHED', 'DELIVERED', 'CANCELLED'].map(st => (
              <button
                key={st}
                onClick={() => setOrderFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-[11px] font-black whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  orderFilter === st
                    ? st === 'CANCELLED'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-[#0b5cff] text-white shadow-sm'
                    : st === 'CANCELLED' && cancelledOrders > 0
                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{st}</span>
                {st === 'CANCELLED' && cancelledOrders > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                      orderFilter === 'CANCELLED'
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-200/80 text-rose-700'
                    }`}
                  >
                    {cancelledOrders}
                  </span>
                )}
              </button>
            ))}
              </div>

              <div className="relative w-full lg:w-72">
                <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search name, phone, area or ID..."
                  className="w-full bg-[#f6f7fb] border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-gray-800 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#0b5cff] focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
            </div>

            <div className="p-4 md:p-6 bg-[#fafafc] space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3">☕</div>
                  <h3 className="text-lg font-black text-gray-900">No orders in this view</h3>
                  <p className="text-xs font-bold text-gray-400 mt-1">
                    New customer orders will appear here automatically every 3 seconds.
                  </p>
                </div>
              ) : (
                filteredOrders.map(o => {
                  const addr = o.deliveryAddress;
              const hasAddress = Boolean(
                addr && (addr.houseNo || addr.area || addr.phone || addr.city)
              );
              const isCancelled = o.status === 'CANCELLED';

              return (
                <div
                  key={o._id}
                  className={`rounded-[1.5rem] border p-5 md:p-6 transition-all ${
                    isCancelled
                      ? 'bg-rose-50/35 border-rose-200/90'
                      : o.status === 'DELIVERED'
                      ? 'bg-white border-gray-200 opacity-70'
                      : 'bg-white border-gray-200/80 shadow-[0_6px_24px_rgba(0,0,0,0.03)] hover:border-blue-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 ${
                          isCancelled
                            ? 'bg-rose-100 text-rose-600'
                            : o.status === 'DELIVERED'
                            ? 'bg-gray-100 text-gray-400'
                            : 'bg-blue-50 text-[#0b5cff]'
                        }`}
                      >
                        {o.customerName?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-black text-base md:text-lg text-gray-900">{o.customerName}</h4>
                          <span className="text-[10px] font-black text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md uppercase">
                            #{o._id ? o._id.substring(o._id.length - 6) : '---'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p
                            className={`font-black text-base ${
                              isCancelled ? 'text-gray-400 line-through' : 'text-[#0b5cff]'
                            }`}
                          >
                            ₹{Number(o.totalAmount).toFixed(0)}
                          </p>
                          {isCancelled && (
                            <span className="text-[10px] font-extrabold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full">
                              Refunded
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`font-black tracking-wider text-[10px] px-3.5 py-2 rounded-xl border uppercase ${
                          isCancelled
                            ? 'bg-rose-600 text-white border-rose-600'
                            : o.status === 'RECEIVED'
                            ? 'bg-rose-50 text-rose-600 border-rose-200'
                            : o.status === 'PACKING'
                            ? 'bg-amber-50 text-amber-600 border-amber-200'
                            : o.status === 'DISPATCHED'
                            ? 'bg-blue-50 text-[#0b5cff] border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {o.status}
                      </span>

                      {o.status === 'RECEIVED' && (
                        <button
                          onClick={() => updateOrderStatus(o._id, 'PACKING')}
                          className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl shadow-md shadow-amber-500/20 text-xs font-black transition-all cursor-pointer"
                        >
                          Start Packing →
                        </button>
                      )}
                      {o.status === 'PACKING' && (
                        <button
                          onClick={() => updateOrderStatus(o._id, 'DISPATCHED')}
                          className="bg-[#0b5cff] hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/20 text-xs font-black transition-all cursor-pointer"
                        >
                          Dispatch Rider →
                        </button>
                      )}
                      {o.status === 'DISPATCHED' && (
                        <button
                          onClick={() => updateOrderStatus(o._id, 'DELIVERED')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl shadow-md shadow-emerald-500/20 text-xs font-black transition-all cursor-pointer"
                        >
                          Mark Delivered ✓
                        </button>
                      )}
                    </div>
                  </div>

                  {isCancelled && (
                    <div className="mt-4 rounded-2xl bg-white border border-rose-200/90 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="space-y-0.5">
                        <p className="text-xs font-black text-rose-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
                          Cancelled by Customer — Do Not Pack or Dispatch
                        </p>
                        <p className="text-[11px] font-semibold text-gray-600">
                          Reason: <span className="font-bold text-gray-800">{o.cancelReason || 'Cancelled by customer'}</span>
                          {o.cancelledAt && (
                            <span className="text-gray-400">
                              {' '}·{' '}
                              {new Date(o.cancelledAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </p>
                      </div>

                      {o.refundAmount > 0 && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span className="text-[11px] font-black px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                            ₹{o.refundAmount}{' '}
                            {o.refundMethod === 'WALLET'
                              ? '→ Zippy Wallet (Credited)'
                              : `→ Original Payment (${o.refundStatus === 'COMPLETED' ? 'Done' : 'Initiated'})`}
                          </span>
                          {o.refundId && (
                            <span className="text-[10px] font-mono font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                              {o.refundId}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                      {/* REAL DELIVERY ADDRESS & RIDER DISPATCH DETAILS */}
                      {hasAddress && (
                        <div className="mt-4 rounded-2xl bg-[#f6f8fd] border border-blue-100/90 p-3.5 md:p-4">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#0b5cff] text-white">
                                  {addr.label || 'Home'}
                                </span>
                                <span className="text-xs font-black text-gray-900">
                                  {addr.fullName || o.customerName}
                                </span>
                                {addr.phone && (
                                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                    +91 {addr.phone}
                                  </span>
                                )}
                              </div>

                              <p className="text-xs font-semibold text-gray-700 leading-relaxed">
                                {addr.houseNo}
                                {addr.area ? `, ${addr.area}` : ''}
                                {addr.landmark ? `, Near ${addr.landmark}` : ''}
                                {addr.city ? `, ${addr.city}` : ''}
                                {addr.pincode ? ` - ${addr.pincode}` : ''}
                              </p>

                              {o.deliveryNote && (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                                  Note: {DELIVERY_NOTE_LABELS[o.deliveryNote] || o.deliveryNote}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                              {addr.phone && (
                                <a
                                  href={`tel:${addr.phone}`}
                                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                  </svg>
                                  Call
                                </a>
                              )}

                              <a
                                href={getGoogleMapsUrl(addr)}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-2 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-[11px] font-black flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Maps
                              </a>

                              <button
                                type="button"
                                onClick={() => handleCopyForRider(o)}
                                className="px-3 py-2 rounded-xl bg-white hover:bg-gray-100 text-gray-800 border border-gray-200 text-[11px] font-black flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Copy
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {o.items && o.items.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-dashed border-gray-200">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2.5">
                            Items to Pack ({o.items.length})
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {o.items.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-3 bg-[#f6f7fb] p-2.5 rounded-xl border border-gray-100">
                                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center p-1 border border-gray-100 shrink-0">
                                  <img
                                    src={resolveImg(item.imagePath)}
                                    alt={item.title}
                                    className="w-full h-full object-contain mix-blend-multiply"
                                    onError={(e) => (e.target.src = 'https://via.placeholder.com/50')}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h6 className="text-xs font-black text-gray-800 truncate">{item.title}</h6>
                                  <p className="text-[11px] font-black text-[#0b5cff] mt-0.5">Qty: {item.quantity}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="bg-white rounded-[2rem] border border-gray-200/80 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] overflow-hidden">
            <div className="p-4 md:p-6 border-b border-gray-100 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-black text-lg text-gray-900">Your Live Catalog ({filteredProducts.length})</h3>
                <div className="relative w-full sm:w-72">
                  <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    placeholder="Search your products..."
                    className="w-full bg-[#f6f7fb] border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-xs font-bold text-gray-800 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#0b5cff] focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {['ALL', ...CATEGORIES].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-black whitespace-nowrap transition-all cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#0b5cff] text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 md:p-6 bg-[#fafafc]">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3">📦</div>
                  <h4 className="font-black text-lg text-gray-900">No items found</h4>
                  <p className="text-xs font-bold text-gray-400 mt-1 mb-5">
                    Add your first product or switch the category filter.
                  </p>
                  <button
                    onClick={() => setActiveTab('add')}
                    className="bg-[#0b5cff] text-white text-xs font-black px-6 py-3 rounded-xl hover:bg-blue-700 transition cursor-pointer shadow-md"
                  >
                    + Add New Product
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredProducts.map((p) => {
                 const stockQty =
                   p.inStock === false ? 0 : Math.max(0, Math.round(Number(p.stock ?? 25)));
                 const isOutOfStock = p.inStock === false || stockQty <= 0;
                 const isLowStock = !isOutOfStock && stockQty <= 5;
                 return (
                      <div
                        key={p._id}
                        className={`bg-white p-4 rounded-[1.5rem] border shadow-2xs transition-all flex flex-col justify-between ${
                          isOutOfStock
                            ? 'border-rose-200/80 bg-rose-50/20'
                            : 'border-gray-200/80 hover:shadow-md hover:border-blue-200'
                        }`}
                      >
                        <div>
                          <div className="relative h-36 w-full bg-[#f6f7fb] rounded-xl flex items-center justify-center mb-3 p-3 overflow-hidden">
                            <span className="absolute top-2 left-2 text-[10px] font-black bg-white/90 text-gray-700 border border-gray-200 px-2 py-0.5 rounded-full">
                              {p.category || 'General'}
                            </span>

                            <span
                           className={`absolute top-2 right-2 text-[10px] font-black px-2 py-0.5 rounded-full ${
                             isOutOfStock
                               ? 'bg-rose-100 text-rose-700 border border-rose-200'
                               : isLowStock
                               ? 'bg-amber-100 text-amber-800 border border-amber-200'
                               : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                           }`}
                         >
                           {isOutOfStock
                             ? 'Out of Stock'
                             : isLowStock
                             ? `Low · ${stockQty} left`
                             : `${stockQty} in stock`}
                         </span>

                            <img
                              src={resolveImg(p.imagePath)}
                              alt={p.title}
                              className={`max-h-full max-w-full object-contain mix-blend-multiply transition-all ${
                                isOutOfStock ? 'opacity-45 grayscale' : ''
                              }`}
                              onError={(e) => (e.target.src = 'https://via.placeholder.com/150')}
                            />
                          </div>

                          <h4 className="font-black text-sm text-gray-900 truncate">{p.title}</h4>
                          {(() => {
                         const finalP = Number(p.finalPrice ?? p.price ?? 0);
                         const mrpP = Math.max(finalP, Number(p.mrp ?? finalP));
                         const offPct = Number(p.discountPercent || 0);
                         const sd = p.sellerDiscount || {};
                         const approval = sd.approvalStatus || 'NONE';
                         const sdExpired = Boolean(p.pricing?.sellerDiscountExpired);
                         const sdLive = Boolean(p.pricing?.sellerDiscountActive);

                         return (
                           <div className="mt-1 mb-3 space-y-1.5">
                             <div className="flex items-baseline gap-1.5 flex-wrap">
                               <span className="text-[#0b5cff] font-black text-lg">₹{finalP}</span>
                               {mrpP > finalP && (
                                 <span className="text-xs font-bold text-gray-400 line-through">
                                   ₹{mrpP}
                                 </span>
                               )}
                               {offPct > 0 && (
                                 <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                                   {offPct}% OFF
                                 </span>
                               )}
                             </div>

                             {(sd.isActive || approval === 'PENDING' || approval === 'REJECTED') && (
                               <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                 <span
                                   className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                     sdExpired
                                       ? 'bg-gray-100 text-gray-500 border-gray-200'
                                       : approval === 'PENDING'
                                       ? 'bg-amber-50 text-amber-700 border-amber-200'
                                       : approval === 'REJECTED'
                                       ? 'bg-rose-50 text-rose-600 border-rose-200'
                                       : sdLive
                                       ? 'bg-blue-50 text-[#0b5cff] border-blue-200'
                                       : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                   }`}
                                 >
                                   {sdExpired
                                     ? 'Deal Expired'
                                     : approval === 'PENDING'
                                     ? 'Pending Approval'
                                     : approval === 'REJECTED'
                                     ? 'Deal Rejected'
                                     : sdLive
                                     ? `Deal Live (-${sd.discountType === 'FLAT' ? `₹${sd.discountValue}` : `${sd.discountValue}%`})`
                                     : 'Scheduled Deal'}
                                 </span>

                                 {sd.isActive && (
                                   <button
                                     type="button"
                                     onClick={() => handleDeactivateDiscount(p)}
                                     className="text-[10px] font-black text-rose-500 hover:text-rose-700 cursor-pointer"
                                   >
                                     Stop Deal
                                   </button>
                                 )}
                               </div>
                             )}
                           </div>
                         );
                       })()}
                        </div>

                        <div className="space-y-2.5 mt-auto">
                          {/* Stock Toggle & Quick Restock Row */}
                       <div className="flex items-center justify-between gap-2 bg-[#f6f7fb] rounded-xl px-3 py-2 border border-gray-200/60">
                         <span
                           className={`text-[11px] font-extrabold ${
                             isOutOfStock
                               ? 'text-rose-600'
                               : isLowStock
                               ? 'text-amber-600'
                               : 'text-emerald-700'
                           }`}
                         >
                           {isOutOfStock ? '0 left · Out' : `${stockQty} left`}
                         </span>

                         <div className="flex items-center gap-2">
                           <button
                             type="button"
                             disabled={Boolean(restockingIds[p._id || p.id])}
                             onClick={() => handleQuickRestock(p, 10)}
                             className="px-2 py-0.5 rounded-lg bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-[10px] font-black transition-colors cursor-pointer disabled:opacity-50"
                             title="Add 10 units to stock"
                           >
                             {restockingIds[p._id || p.id] ? '...' : '+10'}
                           </button>

                           <button
                             type="button"
                             disabled={Boolean(togglingIds[p._id || p.id])}
                             onClick={() => handleToggleStock(p)}
                             className={`relative w-10 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer disabled:opacity-60 ${
                               isOutOfStock ? 'bg-gray-300' : 'bg-emerald-500'
                             }`}
                             aria-label={`Toggle stock for ${p.title}`}
                           >
                             <span
                               className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                                 isOutOfStock ? 'translate-x-0' : 'translate-x-5'
                               }`}
                             />
                           </button>
                         </div>
                       </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditClick(p)}
                              className="flex-1 bg-blue-50 text-[#0b5cff] font-black py-2 rounded-xl text-xs hover:bg-[#0b5cff] hover:text-white transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(p._id || p.id)}
                              className="flex-1 bg-rose-50 text-rose-600 font-black py-2 rounded-xl text-xs hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* CREATE / EDIT COUPON FORM */}
            <div className="lg:col-span-5 bg-white rounded-[2rem] border border-gray-200/80 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] overflow-hidden">
              <div className="bg-gradient-to-r from-gray-900 to-[#0b5cff] px-6 py-5 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-white text-lg">
                    {editingCouponId ? 'Edit Promo Coupon' : 'Create Promo Coupon'}
                  </h3>
                  <p className="text-xs font-semibold text-blue-100/80 mt-0.5">
                    Real-time validation, date windows &amp; single-use rules enforced server-side.
                  </p>
                </div>
                {editingCouponId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCouponId(null);
                      setNewCoupon(EMPTY_COUPON_FORM);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-black cursor-pointer shrink-0"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <form onSubmit={handleCreateCoupon} className="p-6 space-y-4">
                {!editingCouponId && (
                  <div>
                    <span className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">
                      Quick Fill Presets
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { code: 'ZIPPY50', discountType: 'FLAT', discountValue: '50', minOrderAmount: '299', maxDiscount: '', isSingleUse: false, description: 'Flat ₹50 off on orders ₹299+' },
                        { code: 'WELCOME20', discountType: 'PERCENT', discountValue: '20', maxDiscount: '120', minOrderAmount: '199', isSingleUse: true, description: '20% off up to ₹120 (Single-use)' },
                        { code: 'FREEDEL', discountType: 'FREE_DELIVERY', discountValue: '0', minOrderAmount: '149', maxDiscount: '', isSingleUse: false, description: 'Free express delivery on ₹149+' },
                      ].map((preset) => (
                        <button
                          key={preset.code}
                          type="button"
                          onClick={() => setNewCoupon((prev) => ({ ...prev, ...preset }))}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-100 text-[11px] font-black transition cursor-pointer"
                        >
                          + {preset.code}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                    Coupon Code
                  </label>
                  <input
                    type="text"
                    required
                    value={newCoupon.code}
                    onChange={(e) =>
                      setNewCoupon({
                        ...newCoupon,
                        code: e.target.value.toUpperCase().replace(/\s+/g, ''),
                      })
                    }
                    placeholder="e.g. ZIPPY50"
                    className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-black text-sm text-gray-900 uppercase tracking-wider focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Discount Type
                    </label>
                    <select
                      value={newCoupon.discountType}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, discountType: e.target.value })
                      }
                      className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-3.5 rounded-xl font-bold text-xs text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none cursor-pointer"
                    >
                      <option value="FLAT">Flat Amount (₹)</option>
                      <option value="PERCENT">Percentage (%)</option>
                      <option value="FREE_DELIVERY">Free Delivery</option>
                    </select>
                  </div>

                  {newCoupon.discountType !== 'FREE_DELIVERY' && (
                    <div>
                      <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                        {newCoupon.discountType === 'PERCENT' ? 'Discount (%)' : 'Discount (₹)'}
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max={newCoupon.discountType === 'PERCENT' ? '90' : undefined}
                        value={newCoupon.discountValue}
                        onChange={(e) =>
                          setNewCoupon({ ...newCoupon, discountValue: e.target.value })
                        }
                        placeholder={newCoupon.discountType === 'PERCENT' ? '20' : '50'}
                        className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Min Cart Value (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newCoupon.minOrderAmount}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })
                      }
                      placeholder="0 (No min)"
                      className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Max Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      disabled={newCoupon.discountType === 'FREE_DELIVERY'}
                      value={newCoupon.maxDiscount}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, maxDiscount: e.target.value })
                      }
                      placeholder="Optional cap"
                      className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Start Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={newCoupon.startsAt}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, startsAt: e.target.value })
                      }
                      className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-3.5 rounded-xl font-bold text-xs text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      End Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={newCoupon.expiresAt}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, expiresAt: e.target.value })
                      }
                      className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-3.5 rounded-xl font-bold text-xs text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Total Usage Limit
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newCoupon.usageLimit}
                      onChange={(e) =>
                        setNewCoupon({ ...newCoupon, usageLimit: e.target.value })
                      }
                      placeholder="Unlimited"
                      className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="h-11 bg-[#f6f7fb] border border-gray-200 px-3.5 rounded-xl flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-gray-700">
                      Single-use / user
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewCoupon((prev) => ({
                          ...prev,
                          isSingleUse: !prev.isSingleUse,
                        }))
                      }
                      className={`relative w-10 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer shrink-0 ${
                        newCoupon.isSingleUse ? 'bg-[#0b5cff]' : 'bg-gray-300'
                      }`}
                      aria-label="Toggle single use per user"
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                          newCoupon.isSingleUse ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={newCoupon.description}
                    onChange={(e) =>
                      setNewCoupon({ ...newCoupon, description: e.target.value })
                    }
                    placeholder="e.g. Flat ₹50 off on orders above ₹299"
                    className="w-full h-11 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-xs text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingCoupon}
                  className="w-full h-12 bg-[#0b5cff] hover:bg-blue-700 text-white rounded-xl font-black text-sm shadow-lg shadow-blue-500/25 transition-all cursor-pointer disabled:opacity-60"
                >
                  {creatingCoupon
                    ? 'Saving Coupon...'
                    : editingCouponId
                    ? 'Save Coupon Changes ✓'
                    : 'Publish Live Coupon →'}
                </button>
              </form>
            </div>

            {/* LIVE COUPONS LIST */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] border border-gray-200/80 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] overflow-hidden">
              <div className="p-5 md:p-6 border-b border-gray-100 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-black text-lg text-gray-900">
                    Active &amp; Saved Coupons ({coupons.length})
                  </h3>
                  <p className="text-xs font-semibold text-gray-400 mt-0.5">
                    Edit rules, schedule windows, or pause promo codes instantly.
                  </p>
                </div>
                <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  {coupons.filter((c) => c.isActive).length} Live
                </span>
              </div>

              <div className="p-4 md:p-6 bg-[#fafafc] space-y-3">
                {coupons.length === 0 ? (
                  <div className="text-center py-14 bg-white rounded-2xl border border-gray-100">
                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3">
                      🎟️
                    </div>
                    <h4 className="font-black text-base text-gray-900">No coupons created yet</h4>
                    <p className="text-xs font-bold text-gray-400 mt-1">
                      Use the Quick Fill presets on the left to launch your first offer.
                    </p>
                  </div>
                ) : (
                  coupons.map((c) => {
                    const id = c._id || c.id;
                    const now = new Date();
                    const isScheduled = c.startsAt && new Date(c.startsAt) > now;
                    const isExpired = c.expiresAt && new Date(c.expiresAt) < now;
                    const isLimitReached = c.usageLimit && (c.usedCount || 0) >= c.usageLimit;

                    return (
                      <div
                        key={id}
                        className={`bg-white rounded-2xl border p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          c.isActive && !isExpired && !isLimitReached
                            ? 'border-gray-200/80 hover:border-blue-200 shadow-2xs'
                            : 'border-gray-200/70 opacity-75 bg-gray-50/50'
                        }`}
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-3 py-1 rounded-lg bg-blue-50 border border-dashed border-[#0b5cff] text-[#0b5cff] font-black text-xs tracking-wider">
                              {c.code}
                            </span>
                            <span className="text-[11px] font-black text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-full">
                              {c.discountType === 'FREE_DELIVERY'
                                ? 'FREE DELIVERY'
                                : c.discountType === 'PERCENT'
                                ? `${c.discountValue}% OFF${c.maxDiscount ? ` (Max ₹${c.maxDiscount})` : ''}`
                                : `₹${c.discountValue} OFF${c.maxDiscount ? ` (Cap ₹${c.maxDiscount})` : ''}`}
                            </span>
                            {c.isSingleUse && (
                              <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full">
                                1x / User
                              </span>
                            )}
                            {isExpired ? (
                              <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                                Expired
                              </span>
                            ) : isLimitReached ? (
                              <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                                Limit Reached
                              </span>
                            ) : isScheduled ? (
                              <span className="text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                                Scheduled
                              </span>
                            ) : (
                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                  c.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-gray-100 text-gray-500'
                                }`}
                              >
                                {c.isActive ? 'Active' : 'Paused'}
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-bold text-gray-700">
                            {c.description || 'Storefront promo code'}
                          </p>

                          <div className="flex items-center gap-3 flex-wrap text-[11px] font-semibold text-gray-400">
                            <span>Min: ₹{c.minOrderAmount || 0}</span>
                            {c.startsAt && (
                              <span>
                                Starts: {new Date(c.startsAt).toLocaleDateString('en-IN')}
                              </span>
                            )}
                            {c.expiresAt && (
                              <span>
                                Ends: {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                              </span>
                            )}
                            <span>
                              Used: {c.usedCount || 0}
                              {c.usageLimit ? ` / ${c.usageLimit}` : 'x'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={Boolean(togglingCouponIds[id])}
                            onClick={() => handleToggleCoupon(c)}
                            className={`relative w-10 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer disabled:opacity-60 ${
                              c.isActive ? 'bg-emerald-500' : 'bg-gray-300'
                            }`}
                            aria-label={`Toggle coupon ${c.code}`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                                c.isActive ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditCouponClick(c)}
                            className="px-2.5 py-1.5 rounded-xl bg-blue-50 text-[#0b5cff] hover:bg-[#0b5cff] hover:text-white font-black text-xs transition-colors cursor-pointer"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white font-black text-xs transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'add' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-[2rem] border border-gray-200/80 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] overflow-hidden">
              <div className="bg-gradient-to-r from-gray-900 to-[#0b5cff] px-6 py-5">
                <h3 className="font-black text-white text-lg">Publish New Product</h3>
                <p className="text-xs font-semibold text-blue-100/80 mt-0.5">
                  Set real MRP, selling price, and optional scheduled store discounts.
                </p>
              </div>

              <form onSubmit={handleUpload} className="p-6 md:p-8 space-y-5">
                <div>
                  <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                    Product Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newProduct.title}
                    onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                    placeholder="e.g. Fresh Kashmiri Apples (1 kg)"
                    className="w-full h-12 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Category
                    </label>
                    <select
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="w-full h-12 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none cursor-pointer"
                    >
                      {CATEGORIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                 <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                   Initial Stock Qty
                 </label>
                 <input
                   type="number"
                   min="0"
                   value={newProduct.stock ?? '25'}
                   onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                   placeholder="25"
                   className="w-full h-12 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                 />
               </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newProduct.mrp || ''}
                      onChange={(e) => setNewProduct({ ...newProduct, mrp: e.target.value })}
                      placeholder="e.g. 220"
                      className="w-full h-12 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-gray-800 focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                      Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      placeholder="e.g. 186"
                      className="w-full h-12 bg-[#f6f7fb] border border-gray-200 px-4 rounded-xl font-bold text-sm text-[#0b5cff] focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* OPTIONAL SCHEDULED SELLER DISCOUNT */}
                <div className="rounded-2xl bg-[#f8faff] border border-blue-100 p-4 space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-black text-gray-900">
                        Add Scheduled Seller Discount (Optional)
                      </p>
                      <p className="text-[11px] font-semibold text-gray-500">
                        Submitted for Admin approval before going live on the storefront.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setNewProduct((prev) => ({
                          ...prev,
                          discountActive: !prev.discountActive,
                          discountType: prev.discountType || 'PERCENTAGE',
                        }))
                      }
                      className={`relative w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                        newProduct.discountActive ? 'bg-[#0b5cff]' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          newProduct.discountActive ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {newProduct.discountActive && (
                    <div className="space-y-3 pt-2 border-t border-blue-100">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                            Discount Type
                          </label>
                          <select
                            value={newProduct.discountType || 'PERCENTAGE'}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, discountType: e.target.value })
                            }
                            className="w-full h-10 bg-white border border-gray-200 px-3 rounded-xl font-bold text-xs text-gray-800 outline-none"
                          >
                            <option value="PERCENTAGE">Percentage (%)</option>
                            <option value="FLAT">Flat (₹)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                            {(newProduct.discountType || 'PERCENTAGE') === 'FLAT'
                              ? 'Discount (₹)'
                              : 'Discount (%)'}
                          </label>
                          <input
                            type="number"
                            min="1"
                            max={(newProduct.discountType || 'PERCENTAGE') === 'PERCENTAGE' ? '95' : undefined}
                            value={newProduct.discountValue || ''}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, discountValue: e.target.value })
                            }
                            placeholder="e.g. 10"
                            className="w-full h-10 bg-white border border-gray-200 px-3 rounded-xl font-black text-xs text-gray-900 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                            Offer Badge
                          </label>
                          <input
                            type="text"
                            maxLength={28}
                            value={newProduct.discountBadge || ''}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, discountBadge: e.target.value })
                            }
                            placeholder="e.g. LAUNCH DEAL"
                            className="w-full h-10 bg-white border border-gray-200 px-3 rounded-xl font-bold text-xs text-gray-800 outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                            Start Date
                          </label>
                          <input
                            type="date"
                            value={newProduct.discountStartsAt || ''}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, discountStartsAt: e.target.value })
                            }
                            className="w-full h-10 bg-white border border-gray-200 px-3 rounded-xl font-bold text-xs text-gray-800 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                            End Date
                          </label>
                          <input
                            type="date"
                            value={newProduct.discountEndsAt || ''}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, discountEndsAt: e.target.value })
                            }
                            className="w-full h-10 bg-white border border-gray-200 px-3 rounded-xl font-bold text-xs text-gray-800 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-400 mb-1.5 uppercase tracking-wider">
                    Product Image
                  </label>
                  <div className="bg-[#f6f7fb] border-2 border-dashed border-gray-200 hover:border-[#0b5cff] rounded-2xl p-4 transition-colors">
                    <input
                      type="file"
                      required
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full text-xs font-bold text-gray-600 file:mr-4 file:bg-[#0b5cff] file:text-white file:border-0 file:px-4 file:py-2 file:rounded-xl file:font-black cursor-pointer hover:file:bg-blue-700"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full h-12 bg-[#0b5cff] hover:bg-blue-700 text-white rounded-xl font-black text-sm shadow-lg shadow-blue-500/25 transition-all cursor-pointer disabled:opacity-60"
                >
                  {uploading ? 'Publishing Item...' : 'Publish to Live Store →'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-4 bg-white rounded-[2rem] border border-gray-200/80 p-6 shadow-2xs">
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">
                Live Storefront Preview
              </p>
              {(() => {
                const sell = Number(newProduct.price) || 0;
                const mrp = Math.max(sell, Number(newProduct.mrp) || sell);
                let finalP = sell;
                if (newProduct.discountActive && Number(newProduct.discountValue) > 0 && sell > 0) {
                  finalP =
                    (newProduct.discountType || 'PERCENTAGE') === 'FLAT'
                      ? Math.max(1, Math.round(sell - Number(newProduct.discountValue)))
                      : Math.max(
                          1,
                          Math.round(sell - (sell * Math.min(95, Number(newProduct.discountValue))) / 100)
                        );
                }
                const pctOff = mrp > 0 && finalP < mrp ? Math.round(((mrp - finalP) / mrp) * 100) : 0;

                return (
                  <div className="bg-[#fafafc] rounded-2xl border border-gray-200/80 p-4">
                    <div className="relative h-44 w-full bg-white rounded-xl flex items-center justify-center mb-3 p-3 border border-gray-100 overflow-hidden">
                      <span className="absolute top-2 left-2 text-[10px] font-black bg-blue-50 text-[#0b5cff] px-2.5 py-0.5 rounded-full">
                        {newProduct.category}
                      </span>
                      {newProduct.discountActive && newProduct.discountBadge && (
                        <span className="absolute bottom-2 left-2 text-[10px] font-black bg-amber-500 text-white px-2 py-0.5 rounded-full">
                          {newProduct.discountBadge}
                        </span>
                      )}
                      {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-xs font-bold text-gray-300">Image preview</span>
                      )}
                    </div>
                    <h4 className="font-black text-base text-gray-900 truncate">
                      {newProduct.title || 'Product Name'}
                    </h4>
                    <div className="flex items-center justify-between mt-2">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <p className="text-[#0b5cff] font-black text-xl">₹{finalP || '0'}</p>
                          {mrp > finalP && (
                            <span className="text-xs font-bold text-gray-400 line-through">₹{mrp}</span>
                          )}
                        </div>
                        {pctOff > 0 && (
                          <p className="text-[11px] font-extrabold text-[#0b5cff]">
                            {pctOff}% OFF on MRP
                          </p>
                        )}
                      </div>
                      <span className="bg-[#0b5cff] text-white text-[11px] font-black px-3.5 py-1.5 rounded-lg">
                        ADD
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('zippy_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [view, setView] = useState(() => {
    const savedUser = localStorage.getItem('zippy_user');
    if (!savedUser) return 'home';
    
    const parsedUser = JSON.parse(savedUser);
    if (parsedUser.role === 'SELLER') return 'seller';
    if (parsedUser.role === 'PENDING_SELLER') return 'pending';
    if (parsedUser.role === 'ADMIN') return 'admin'; // 🔥 Naya rule add kiya
    return 'home';
  });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [addressModalMode, setAddressModalMode] = useState('list');

  const openAddressModal = (mode = 'list') => {
    setAddressModalMode(mode);
    setIsAddressModalOpen(true);
  };
  const userKey = user?._id || user?.id || user?.email || 'guest';

  const handleSelectAddress = (addr) => {
    setSelectedAddress(addr);
    if (addr) {
      localStorage.setItem(`zippy_selected_addr_${userKey}`, addr._id || addr.id);
    } else {
      localStorage.removeItem(`zippy_selected_addr_${userKey}`);
    }
  };

  useEffect(() => {
    const localKey = `zippy_addresses_${userKey}`;
    const savedSelectedId = localStorage.getItem(`zippy_selected_addr_${userKey}`);

    const pickDefault = (list) => {
      if (!Array.isArray(list) || list.length === 0) return null;
      return list.find((a) => (a._id || a.id) === savedSelectedId) || list[0];
    };

    try {
      const localList = JSON.parse(localStorage.getItem(localKey) || '[]');
      setSavedAddresses(localList);
      setSelectedAddress(pickDefault(localList));
    } catch {
      setSavedAddresses([]);
      setSelectedAddress(null);
    }

    if (!user) return;
    fetch(`${API_URL}/addresses/${encodeURIComponent(userKey)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data)) {
          setSavedAddresses(data);
          setSelectedAddress(pickDefault(data));
          localStorage.setItem(localKey, JSON.stringify(data));
        }
      })
      .catch(() => {});
  }, [userKey, user]);

  const handleAddAddress = async (addrPayload) => {
    const localKey = `zippy_addresses_${userKey}`;
    let savedItem = { ...addrPayload, id: `addr_${Date.now()}`, userId: userKey };

    if (user) {
      try {
        const res = await fetch(`${API_URL}/addresses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...addrPayload, userId: userKey }),
        });
        if (res.ok) savedItem = await res.json();
      } catch {}
    }

    setSavedAddresses((prev) => {
      const updated = [savedItem, ...prev];
      localStorage.setItem(localKey, JSON.stringify(updated));
      return updated;
    });
    handleSelectAddress(savedItem);
  };

  const handleDeleteAddress = async (addrId) => {
    const localKey = `zippy_addresses_${userKey}`;
    setSavedAddresses((prev) => {
      const updated = prev.filter((a) => (a._id || a.id) !== addrId);
      localStorage.setItem(localKey, JSON.stringify(updated));
      setSelectedAddress((curr) => {
        if ((curr?._id || curr?.id) === addrId) {
          const next = updated[0] || null;
          if (next) localStorage.setItem(`zippy_selected_addr_${userKey}`, next._id || next.id);
          else localStorage.removeItem(`zippy_selected_addr_${userKey}`);
          return next;
        }
        return curr;
      });
      return updated;
    });

    try {
      await fetch(`${API_URL}/addresses/${addrId}`, { method: 'DELETE' });
    } catch {}
  };
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletTransactions, setWalletTransactions] = useState([]);

  const refreshWallet = async () => {
    if (!user) {
      setWalletBalance(0);
      setWalletTransactions([]);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/wallet/${encodeURIComponent(userKey)}`);
      if (res.ok) {
        const data = await res.json();
        setWalletBalance(Number(data.balance || 0));
        setWalletTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      }
    } catch {}
  };

  useEffect(() => {
    refreshWallet();
  }, [userKey, user]);

  // 1. App load hote hi pehle LocalStorage check karo
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('zippy_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zippy_wishlist')) || [];
    } catch {
      return [];
    }
  });

  const [ratings, setRatings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zippy_ratings')) || {};
    } catch {
      return {};
    }
  });

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const updated = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem('zippy_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  const syncProductRating = (productId, reviewsList) => {
    const count = reviewsList.length;
    const avg =
      count > 0
        ? Number(
            (
              reviewsList.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
              count
            ).toFixed(1)
          )
        : 0;

    setRatings((prev) => {
      const updated = { ...prev, [productId]: { avg, count } };
      localStorage.setItem('zippy_ratings', JSON.stringify(updated));
      return updated;
    });
  };

  const getProductRating = (product) => {
    const id = product._id || product.id;
    if (ratings[id]) return ratings[id];

    try {
      const savedReviews = JSON.parse(
        localStorage.getItem(`zippy_reviews_${id}`) || '[]'
      );
      if (Array.isArray(savedReviews) && savedReviews.length > 0) {
        const count = savedReviews.length;
        const avg = Number(
          (
            savedReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
            count
          ).toFixed(1)
        );
        return { avg, count };
      }
    } catch {}

    return {
      avg: Number(product.rating || 0),
      count: product.reviewCount || 0,
    };
  };

  const [trackingStatus, setTrackingStatus] = useState(null);

  const startTracking = (orderId) => {
    setTrackingStatus('Waiting for confirmation... ⏳');
    socket.emit('track-order', orderId);
    
    socket.on('status-update', (status) => {
      setTrackingStatus(status);
    });
  };

  // 2. Jaise hi Cart mein kuch change ho, usko LocalStorage mein save kar do
  useEffect(() => {
    localStorage.setItem('zippy_cart', JSON.stringify(cart));
  }, [cart]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('All');
  const [location, setLocation] = useState("Bhagalpur, Bihar");
  const [customLocationInput, setCustomLocationInput] = useState("");
  const [isChangingLocation, setIsChangingLocation] = useState(false);

  // 👇👇 YAHAN PAR PASTE KARNA HAI 👇👇

  // --- NAYA SEARCH ENGINE LOGIC ---
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleSearchChange = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length > 0) {
      try {
        const res = await fetch(`${API_URL}/products/search?q=${query}`);
        const data = await res.json();
        setSearchSuggestions(data);
        setShowSuggestions(true);
      } catch (err) { console.error(err); }
    } else {
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  };
  // --------------------------------

  // 👆👆 IS LINE KE THEEK UPAR 👆👆
  
  useEffect(() => {
    setTimeout(() => {
      fetch(`${API_URL}/products/all`)
        .then(res => res.json())
        .then(data => { setProducts(data); setIsLoading(false); })
        .catch(err => { console.error(err); setIsLoading(false); });
    }, 800); 
    detectLocation();
  }, []);

  const detectLocation = () => {
    setLocation("Detecting...");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await res.json();
            const city = data.address.city || data.address.village || data.address.suburb || data.address.state_district || "Bhagalpur";
            const state = data.address.state || "Bihar";
            setLocation(`${city}, ${state}`);
          } catch (error) { fetchIpLocation(); }
        }, 
        () => fetchIpLocation(), { enableHighAccuracy: true, timeout: 5000 }
      );
    } else { fetchIpLocation(); }
  };

  const fetchIpLocation = async () => {
    try {
      const res = await fetch('https://ipapi.co/json/');
      const data = await res.json();
      if(data.city && data.city !== "Patna") setLocation(`${data.city}, ${data.region}`);
      else setLocation("Bhagalpur, Bihar");
    } catch (err) { setLocation("Bhagalpur, Bihar"); }
  };

  const handleManualLocationSubmit = (e) => {
    e.preventDefault();
    if (customLocationInput.trim() !== "") {
      setLocation(customLocationInput);
      setIsChangingLocation(false);
      setCustomLocationInput("");
    }
  };

  const handleLoginSuccess = (userData) => {
  setUser(userData);
  localStorage.setItem('zippy_user', JSON.stringify(userData));
  setIsAuthOpen(false);

  const role = String(userData?.role || '').toUpperCase();
  if (role === 'SELLER') {
    setView('seller');
    setCart([]);
  } else if (role === 'PENDING_SELLER' || role === 'REJECTED_SELLER' || role === 'REJECTED') {
    setView('pending');
    setCart([]);
  } else if (role === 'ADMIN') {
    setView('admin');
    setCart([]);
  } else {
    setView('home');
  }
};

  const handleLogout = async () => {
  await logoutFirebase();
  setUser(null);
  localStorage.removeItem("zippy_user");
  localStorage.removeItem("user");
  setView("home"); // Replace setView with your actual page state setter
  window.scrollTo({ top: 0, behavior: "smooth" });
};
  // ==========================================
  // EDIT AND DELETE LOGIC
  // ==========================================
  
  // State to track which product is currently being edited
  const [editingProduct, setEditingProduct] = useState(null);

  // Function to handle deleting a product
  const handleDelete = async (productId) => {
    const isConfirmed = window.confirm("Are you sure you want to delete this product?");
    if (!isConfirmed) return;

    try {
      // Calling the backend API to delete the product
      const response = await fetch(`https://zippy-backend-vc4w.onrender.com/api/products/delete/${productId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        alert("Product deleted successfully!");
        window.location.reload(); // Refresh the page to update the product list
      } else {
        alert("Failed to delete product.");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  // Function to trigger the edit popup form
  const handleEditClick = (product) => {
    setEditingProduct(product); 
  };

  // --- SMART ADD TO CART (FIXED FOR MONGODB _ID & CAFE ID) ---
  // --- BUG-FREE SMART CART LOGIC ---
  const getUniversalId = (item) => String(item._id || item.id || item.title);

  const addToCart = (product) => {
    if (product?.inStock === false) return;

    setCart((prev) => {
      // 1. Naye product ki universal ID nikalo
      const incomingId = getUniversalId(product);
      
      // 2. Check karo ki cart mein ye exact ID hai ya nahi
      const existingItem = prev.find(item => getUniversalId(item) === incomingId);
      
      // 3. Agar hai, toh SIRF usi specific item ki quantity badhao
      if (existingItem) {
        return prev.map(item => 
          getUniversalId(item) === incomingId 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      
      // 4. Agar naya item hai, toh cart mein fresh entry karo
      return [...prev, { ...product, quantity: 1 }];
    });
    //setIsCartOpen(true);
  };

  const removeFromCart = (productId) => {
    const targetId = String(productId); // ID ko strict string bana do
    setCart((prev) => 
      prev.map(item => 
        getUniversalId(item) === targetId 
          ? { ...item, quantity: item.quantity - 1 } 
          : item
      ).filter(item => item.quantity > 0)
    );
  };
  // ---------------------------------

  const openProduct = (product) => {
    setSelectedProduct(product);
    setView('product');
  };

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const displayLocation = selectedAddress
    ? `${selectedAddress.label || 'Home'} · ${selectedAddress.area}, ${selectedAddress.city}`
    : location;

  const isMainTab = ['home', 'categories', 'help'].includes(view);
  const showMobileNav =
    (!user || user.role === 'CUSTOMER') &&
    !isAuthOpen &&
    !isPaying &&
    !trackingStatus &&
    !isAddressModalOpen &&
    (isMainTab || isCartOpen);

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#0f172a] font-sans overflow-x-hidden selection:bg-indigo-200 selection:text-indigo-900 pb-28 md:pb-0 relative z-0">
      {/* ========================================== */}
      {editingProduct && (
        <EditProductModal 
          product={editingProduct} 
          onClose={() => setEditingProduct(null)} 
        />
      )}
      {/* ========================================== */}
<style>{`
  :root {
    --zz-primary: #4f46e5;
    --zz-primary-hover: #4338ca;
    --zz-primary-soft: #eef2ff;
    --zz-accent: #f59e0b;
    --zz-surface: #ffffff;
    --zz-surface-soft: #f8f7f4;
    --zz-border: #e7e5e4;
    --zz-text: #0f172a;
    --zz-text-muted: #64748b;
    --zz-success: #059669;
    --zz-danger: #dc2626;
  }
  html.dark {
    --zz-primary: #6366f1;
    --zz-surface: #14141c;
    --zz-surface-soft: #0a0a0f;
    --zz-border: #262633;
    --zz-text: #f3f4f6;
    --zz-text-muted: #9ca3af;
  }

  @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  .animate-fade-in-up { animation: fadeInUp 0.6s ease-out forwards; }
  
  .hide-scroll::-webkit-scrollbar { display: none; }
  
  .shimmer {
    background: rgba(200,200,200,0.15);
    background-image: linear-gradient(to right, rgba(200,200,200,0) 0%, rgba(200,200,200,0.15) 20%, rgba(200,200,200,0) 40%, rgba(200,200,200,0) 100%);
    background-repeat: no-repeat; background-size: 800px 100%; 
    animation: placeholderShimmer 1.5s infinite linear forwards;
  }
  @keyframes placeholderShimmer { 0% { background-position: -468px 0; } 100% { background-position: 468px 0; } }
  
  @keyframes float {
    0% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(5deg); }
    100% { transform: translateY(0px) rotate(0deg); }
  }
  .animate-float { animation: float 10s ease-in-out infinite; }

  .sunlit-glow {
    background: radial-gradient(circle at top left, rgba(255, 245, 200, 0.6) 0%, rgba(255, 255, 255, 0) 60%);
  }
  
  .studio-shadow {
    box-shadow: 0 20px 40px -10px rgba(0,0,0,0.06), inset 0 2px 10px rgba(255,255,255,0.7);
  }
  
  .scratch-card-pattern {
    background-image: repeating-linear-gradient(45deg, #cbd5e1 25%, transparent 25%, transparent 75%, #cbd5e1 75%, #cbd5e1), repeating-linear-gradient(45deg, #cbd5e1 25%, #e2e8f0 25%, #e2e8f0 75%, #cbd5e1 75%, #cbd5e1);
    background-position: 0 0, 10px 10px;
    background-size: 20px 20px;
  }
  
  .animate-pop-in {
    animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
  }
  
  @keyframes popIn {
    0% { transform: scale(0.8); opacity: 0; }
    100% { transform: scale(1); opacity: 1; }
  }

`}</style>

      {/* --- AESTHETIC BACKGROUND BLOBS --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-[100px] opacity-50"></div>
      </div>

      {/* --- DESKTOP NAVBAR --- */}
      <nav className="hidden md:block bg-white/80 backdrop-blur-xl px-4 md:px-8 py-3.5 sticky top-0 z-40 border-b border-gray-200/60 shadow-sm transition-all">
        <div className="flex justify-between items-center max-w-[1400px] mx-auto">
          <div className="flex items-center space-x-8">
            <div className="flex items-center gap-1 cursor-pointer hover:scale-105 transition-transform" onClick={() => { if((!user || user.role === 'CUSTOMER')) { setActiveCategory('All'); setView('home'); setSelectedProduct(null); } }}>
              <span className="text-4xl font-black tracking-tighter text-blue-600">zippy</span>
            </div>
            
            {/* 🔥 LEAK FIXED: Only Customers see Location */}
            {(!user || user.role === 'CUSTOMER') && (
              <div
                className="flex flex-col border-l border-gray-200 pl-6 cursor-pointer group"
                onClick={() => setIsAddressModalOpen(true)}
              >
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider group-hover:text-blue-600 transition flex items-center gap-1">
                  Delivery Location <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </span>
                <span className="text-[15px] font-bold text-gray-800 truncate w-56">{displayLocation}</span>
              </div>
            )}
          </div>

          {/* 🔥 LEAK FIXED: Only Customers see Search Bar */}
          {(!user || user.role === 'CUSTOMER') && (
            <div className="flex-1 max-w-2xl mx-8 relative z-50">
               <div className="w-full flex items-center bg-gray-100/80 rounded-2xl px-5 py-3 border border-transparent focus-within:border-blue-300 focus-within:bg-white focus-within:shadow-[0_4px_20px_rgba(37,99,235,0.1)] transition-all">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                 <input type="text" placeholder="Search for 'Apple', 'Milk'..." value={searchQuery} onChange={handleSearchChange} onFocus={() => searchQuery && setShowSuggestions(true)} onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} className="w-full bg-transparent focus:outline-none ml-3 text-sm font-bold text-gray-800" />
               </div>
               
               {showSuggestions && searchSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden py-2 animate-fade-in-up">
                     {searchSuggestions.map(item => (
                        <div key={item._id} onClick={() => { openProduct(item); setSearchQuery(''); setShowSuggestions(false); }} className="px-5 py-3 hover:bg-blue-50 cursor-pointer flex items-center justify-between group transition-colors">
                           <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center p-1 border border-gray-100">
  <img src={item.imagePath?.startsWith('http') ? item.imagePath : getImgSrc(item.imagePath)} className="w-8 h-8 object-contain mix-blend-multiply" alt="" onError={(e) => e.target.src='https://via.placeholder.com/50'} />
</div>
                              <div>
                                <p className="text-sm font-black text-gray-800 group-hover:text-blue-600 transition">{item.title}</p>
                                <span className="text-[10px] font-bold text-gray-400 uppercase">{item.category}</span>
                              </div>
                           </div>
                           <span className="text-sm font-black text-gray-900">₹{item.price}</span>
                        </div>
                     ))}
                  </div>
               )}
            </div>
          )}

          <div className="flex items-center space-x-8">
            {!user ? (
              <button onClick={() => setIsAuthOpen(true)} className="font-bold text-gray-600 hover:text-blue-600 transition cursor-pointer">Login</button>
            ) : (
              // 🔥 LEAK FIXED: Smart Profile Click Routing
              <div className="flex flex-col items-end cursor-pointer group" onClick={() => {
                if (user.role === 'ADMIN') setView('admin');
                else if (user.role === 'PENDING_SELLER') setView('pending');
                else if (user.role === 'SELLER') setView('seller');
                else setView('account');
              }} title="Go to Dashboard">
                <span className="text-xs font-bold text-gray-500">Welcome,</span>
                <span className="text-sm font-black text-blue-600 group-hover:text-blue-800 transition flex items-center gap-1">{user.name}</span>
              </div>
            )}

            {/* 🔥 LEAK FIXED: Only Customers see Cart Button */}
            {(!user || user.role === 'CUSTOMER') && (
              <button onClick={() => setIsCartOpen(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-2xl font-black shadow-[0_4px_15px_rgba(37,99,235,0.3)] hover:-translate-y-0.5 transition-all cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                <span>My Cart</span>
                {cartItemCount > 0 && <span className="bg-white text-blue-600 px-2 py-0.5 rounded-full text-xs ml-1">{cartItemCount}</span>}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* --- MANUAL LOCATION DRAWER --- */}
      {isChangingLocation && (!user || user.role === 'CUSTOMER') && (
        <div className="bg-white/80 backdrop-blur-md border-b border-white/50 py-6 px-4 shadow-lg transition-all duration-300 relative z-30">
          <div className="max-w-2xl mx-auto flex flex-col md:flex-row gap-4 items-center">
            <form onSubmit={handleManualLocationSubmit} className="w-full flex gap-3">
              <input type="text" required placeholder="Enter exact Society, Block or Village..." value={customLocationInput} onChange={(e) => setCustomLocationInput(e.target.value)} className="w-full bg-white/90 border border-violet-200 rounded-xl px-5 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-sm" />
              <button type="submit" className="bg-gradient-to-r from-violet-800 to-indigo-800 text-white font-bold px-8 py-3 rounded-xl text-sm shadow-md cursor-pointer hover:shadow-lg transition-all">Set Location</button>
            </form>
            <button onClick={detectLocation} className="text-xs font-black text-violet-800 hover:text-rose-600 transition whitespace-nowrap uppercase tracking-wide cursor-pointer flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> Auto-Detect
            </button>
          </div>
        </div>
      )}

      {/* --- MAIN VIEWS --- */}
      <main className="w-full relative z-10">
        {/* 🔥 LEAK FIXED: Main View Routing Strict Protection */}
        {view === 'home' && (!user || user.role === 'CUSTOMER') && <HomeView cart={cart} setIsCartOpen={setIsCartOpen} removeFromCart={removeFromCart} products={products} addToCart={addToCart} openProduct={openProduct} location={displayLocation} setIsChangingLocation={() => setIsAddressModalOpen(true)} isLoading={isLoading} user={user} setIsAuthOpen={setIsAuthOpen} setView={setView} activeTheme={activeCategory} setActiveTheme={setActiveCategory} getImgSrc={getImgSrc} searchQuery={searchQuery} handleSearchChange={handleSearchChange} showSuggestions={showSuggestions} searchSuggestions={searchSuggestions} setShowSuggestions={setShowSuggestions} wishlist={wishlist}
  toggleWishlist={toggleWishlist}
  getProductRating={getProductRating} />}
        {view === 'categories' && (!user || user.role === 'CUSTOMER') && <CategoriesView
  setView={setView}
  setActiveCategory={setActiveCategory}
  addToCart={addToCart}
  cart={cart}
  removeFromCart={removeFromCart}
  onSelectProduct={(prod) => {
    setSelectedProduct(prod);
    setView('product');
  }}
/>}
        
        {view === 'product' && (!user || user.role === 'CUSTOMER') && (
          <ProductDetailView
  product={selectedProduct}
  addToCart={addToCart}
  cart={cart}
  removeFromCart={removeFromCart}
  setView={setView}
  onOpenCart={() => setIsCartOpen(true)}
  wishlist={wishlist}
  toggleWishlist={toggleWishlist}
  getProductRating={getProductRating}
  syncProductRating={syncProductRating}
  location={location}
  setIsChangingLocation={setIsChangingLocation}
  selectedAddress={selectedAddress}
  onOpenAddressModal={() => setIsAddressModalOpen(true)}
/>
        )}

        {view === 'account' && (!user || user.role === 'CUSTOMER') && (
  <AccountView
    user={user}
    onLogout={handleLogout}
    setView={setView}
    savedAddresses={savedAddresses}
    selectedAddress={selectedAddress}
    onSelectAddress={handleSelectAddress}
    onOpenAddressModal={openAddressModal}
    onDeleteAddress={handleDeleteAddress}
    walletBalance={walletBalance}
    walletTransactions={walletTransactions}
    refreshWallet={refreshWallet}
  />
)}
        {view === 'help' && (!user || user.role === 'CUSTOMER') && (
  <HelpView setView={setView} user={user} />
)}
        
        {String(user?.role || '').toUpperCase() === 'SELLER' && (
          <SellerDashboard user={user} onLogout={handleLogout} />
        )}
        {(view === 'pending' ||
          ['PENDING_SELLER', 'REJECNTED_SELLER', 'REJECTED'].includes(String(user?.role || '').toUpperCase())) && (
          <PendingApprovalView user={user} onLogout={handleLogout} />
        )}
        {view === 'admin' && <AdminDashboardView user={user} onLogout={handleLogout} />}
      </main>

      {/* --- YAHAN ADD KIYA HAI AYA FOOTER --- */}
      <Footer setView={setView} />

      {showMobileNav && (
  <LiquidGlassMobileNav
    view={view}
    setView={(nextView) => {
      setIsPaying(false);
      setIsCartOpen(false);
      setView(nextView);
    }}
    isCartOpen={isCartOpen}
    setIsCartOpen={(open) => {
      if (!open) setIsPaying(false);
      setIsCartOpen(open);
    }}
    cartItemCount={cartItemCount}
  />
)}

      {/* --- AUTH MODAL --- */}
      {isAuthOpen && (
  <AuthComponent
    onLogin={handleLoginSuccess}
    onClose={() => setIsAuthOpen(false)}
  />
)}

      {/* --- CART DRAWER --- */}
      {isCartOpen && (
        <CartDrawer
          cart={cart}
          setCart={setCart}
          user={user}
          setIsCartOpen={setIsCartOpen}
          setIsAuthOpen={setIsAuthOpen}
          addToCart={addToCart}
          removeFromCart={removeFromCart}
          startTracking={startTracking}
          setIsPaying={setIsPaying}
          selectedAddress={selectedAddress}
          onOpenAddressModal={() => setIsAddressModalOpen(true)}
          walletBalance={walletBalance}
          refreshWallet={refreshWallet}
        />
      )}

      {/* --- REAL ADDRESS MANAGER MODAL --- */}
      <AddressManagerModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        addresses={savedAddresses}
        selectedAddress={selectedAddress}
        onSelectAddress={handleSelectAddress}
        onAddAddress={handleAddAddress}
        onDeleteAddress={handleDeleteAddress}
        user={user}
        initialMode={addressModalMode}
      />
      {/* --- ULTRA PREMIUM INDUSTRY-LEVEL SUCCESS SCREEN --- */}
      {trackingStatus && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 transition-opacity duration-500">
          
          <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] transform transition-all scale-100 animate-fade-in">
             
             {/* TOP HALF: Glowing Success Graphic */}
             <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-8 pb-14 flex flex-col items-center relative overflow-hidden">
                {/* Background Glowing Orbs */}
                <div className="absolute w-64 h-64 bg-green-400/30 rounded-full blur-3xl -top-10 -right-10 animate-pulse"></div>
                <div className="absolute w-64 h-64 bg-emerald-300/30 rounded-full blur-3xl -bottom-10 -left-10 animate-pulse delay-700"></div>
                
                {/* 3D Pop-Out Icon */}
                <div className="relative w-28 h-28 mt-4">
                   {/* Expanding Ripple Effect */}
                   <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-25 duration-1000"></div>
                   <div className="absolute inset-2 bg-green-400 rounded-full opacity-40"></div>
                   {/* Main Glowing Circle */}
                   <div className="absolute inset-4 bg-gradient-to-tr from-green-600 to-green-400 rounded-full shadow-[0_0_40px_rgba(34,197,94,0.6)] flex items-center justify-center z-10 border border-green-300/50">
                      <svg className="w-10 h-10 text-white drop-shadow-md animate-[bounce_2s_ease-in-out_infinite]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                   </div>
                </div>
             </div>

             {/* BOTTOM HALF: Content & Actions */}
             <div className="bg-white p-8 -mt-8 rounded-t-[2.5rem] relative z-20 flex flex-col items-center text-center shadow-[0_-10px_20px_rgba(0,0,0,0.03)]">
                
                <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Order Confirmed!</h2>
                <p className="text-slate-500 font-medium text-sm mb-6 px-4">Your delicious food is being prepared with magic and love.</p>

                {/* Micro-Interaction Status Card */}
                <div className="w-full bg-slate-50 border border-slate-100/80 rounded-3xl p-5 mb-8 shadow-sm">
                   <div className="flex justify-between items-center mb-4">
                     <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Estimated Time</span>
                     <span className="text-slate-800 font-black text-lg">20 - 25 mins</span>
                   </div>
                   
                   {/* Animated Mini Tracker */}
                   <div className="w-full mt-2 flex items-center gap-3">
                      {/* Kitchen Icon */}
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 shadow-sm relative">
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path></svg>
                      </div>
                      
                      {/* Progress Line */}
                      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden relative">
                         <div className="absolute top-0 left-0 h-full bg-green-500 w-[35%] animate-pulse rounded-full"></div>
                      </div>
                      
                      {/* Destination Icon */}
                      <div className="w-8 h-8 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                      </div>
                   </div>
                   
                   <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-400 uppercase px-1">
                      <span>Kitchen</span>
                      <span>Delivery</span>
                   </div>
                </div>

                {/* Premium Buttons */}
                <button 
                  onClick={() => setTrackingStatus(null)} 
                  className="w-full bg-gray-900 text-white px-6 py-4 rounded-2xl font-black text-lg hover:bg-black hover:shadow-2xl hover:shadow-gray-900/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer mb-2"
                >
                  Track Live Order
                </button>
                <button 
                  onClick={() => setTrackingStatus(null)} 
                  className="w-full text-slate-400 font-bold py-3 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
             </div>

          </div>
        </div>
      )}
      {/* 👆👆 ======================================== 👆👆 */}
    </div>
  );
}

/* =========================================
   REAL ADDRESS MANAGER MODAL
   (Saved Addresses + Add New + GPS Auto-Fill)
========================================= */
function AddressManagerModal({
  isOpen,
  onClose,
  addresses,
  selectedAddress,
  onSelectAddress,
  onAddAddress,
  onDeleteAddress,
  user,
  initialMode = 'list',
}) {
  const [showAddForm, setShowAddForm] = useState(addresses.length === 0);
  const [detectingGps, setDetectingGps] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    houseNo: '',
    area: '',
    landmark: '',
    city: '',
    pincode: '',
    lat: null,
    lng: null,
  });

  useEffect(() => {
    if (isOpen) {
      setShowAddForm(initialMode === 'add' || addresses.length === 0);
      setFormError('');
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user?.name || '',
        phone: prev.phone || user?.phone || '',
      }));
    }
  }, [isOpen, initialMode, addresses.length, user]);
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUseCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setFormError('GPS not supported on this device.');
      return;
    }
    setDetectingGps(true);
    setFormError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const addr = data.address || {};
          const areaParts = [
            addr.road,
            addr.neighbourhood,
            addr.suburb,
            addr.village,
          ].filter(Boolean);

          setForm((prev) => ({
            ...prev,
            area: areaParts.join(', ') || prev.area,
            city: addr.city || addr.town || addr.state_district || prev.city,
            pincode: (addr.postcode || '').replace(/\D/g, '').slice(0, 6) || prev.pincode,
            lat: latitude,
            lng: longitude,
          }));
        } catch {
          setFormError('Could not fetch address from GPS. Please enter manually.');
        } finally {
          setDetectingGps(false);
        }
      },
      () => {
        setDetectingGps(false);
        setFormError('Location permission denied. Please enter address manually.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = form.phone.replace(/\D/g, '');
    const cleanPin = form.pincode.replace(/\D/g, '');

    if (!form.fullName.trim()) return setFormError('Enter receiver full name.');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) return setFormError('Enter a valid 10-digit mobile number.');
    if (!form.houseNo.trim()) return setFormError('Enter House / Flat / Building number.');
    if (!form.area.trim()) return setFormError('Enter Street / Colony / Area.');
    if (!form.city.trim()) return setFormError('Enter City.');
    if (!/^\d{6}$/.test(cleanPin)) return setFormError('Enter a valid 6-digit pincode.');

    await onAddAddress({
      ...form,
      fullName: form.fullName.trim(),
      phone: cleanPhone,
      houseNo: form.houseNo.trim(),
      area: form.area.trim(),
      landmark: form.landmark.trim(),
      city: form.city.trim(),
      pincode: cleanPin,
    });

    setForm({
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      houseNo: '',
      area: '',
      landmark: '',
      city: '',
      pincode: '',
      lat: null,
      lng: null,
    });
    setShowAddForm(false);
    onClose();
  };

  const getAddrId = (a) => a?._id || a?.id;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[300] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md max-h-[90dvh] bg-[#f4f6fb] rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="bg-white px-5 py-4 border-b border-slate-200/80 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-[16px] font-extrabold text-slate-900 leading-tight">
              {showAddForm ? 'Add Delivery Address' : 'Select Delivery Address'}
            </h3>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">
              {showAddForm
                ? 'Used by delivery partner to reach your doorstep'
                : 'Choose a saved address or add a new one'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-14 sm:pb-5 space-y-3">
          {!showAddForm ? (
            <>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="w-full py-3 px-4 rounded-2xl bg-white border border-dashed border-[#0b5cff] text-[#0b5cff] hover:bg-blue-50/70 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add New Address
              </button>

              {addresses.map((addr) => {
                const isSelected = getAddrId(selectedAddress) === getAddrId(addr);
                return (
                  <div
                    key={getAddrId(addr)}
                    onClick={() => {
                      onSelectAddress(addr);
                      onClose();
                    }}
                    className={`bg-white rounded-2xl p-4 border transition cursor-pointer ${
                      isSelected
                        ? 'border-[#0b5cff] ring-2 ring-[#0b5cff]/15'
                        : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                            isSelected
                              ? 'bg-[#0b5cff] text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {addr.label || 'Home'}
                        </span>
                        <span className="text-[13px] font-extrabold text-slate-900">
                          {addr.fullName}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAddress(getAddrId(addr));
                        }}
                        className="text-[11px] font-bold text-rose-500 hover:text-rose-700 px-1.5 py-0.5 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>

                    <p className="text-[12px] text-slate-600 font-medium mt-2 leading-relaxed">
                      {addr.houseNo}, {addr.area}
                      {addr.landmark ? `, Near ${addr.landmark}` : ''}
                      <br />
                      {addr.city} - <span className="font-bold text-slate-800">{addr.pincode}</span>
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-700">Phone: +91 {addr.phone}</span>
                      {isSelected && (
                        <span className="font-extrabold text-[#0b5cff] flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          Selected
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={detectingGps}
                className="w-full py-2.5 px-3.5 rounded-xl bg-[#eef4ff] hover:bg-blue-100/80 border border-blue-200 text-[#0b5cff] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {detectingGps ? 'Detecting GPS location...' : 'Use Current GPS Location'}
              </button>

              <div className="flex items-center gap-2">
                {['Home', 'Work', 'Other'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, label: type })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      form.label === type
                        ? 'bg-[#0b5cff] border-[#0b5cff] text-white'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 space-y-2.5">
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Receiver's Full Name *"
                  className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                />
                <input
                  type="tel"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  placeholder="10-Digit Mobile Number *"
                  className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                />
                <input
                  type="text"
                  value={form.houseNo}
                  onChange={(e) => setForm({ ...form, houseNo: e.target.value })}
                  placeholder="Flat / House No. / Floor / Building *"
                  className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                />
                <input
                  type="text"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  placeholder="Area / Street / Sector / Locality *"
                  className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                />
                <input
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                  placeholder="Nearby Landmark (Optional)"
                  className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="City *"
                    className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                  />
                  <input
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                    placeholder="6-Digit Pincode *"
                    className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#0b5cff] outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-bold text-rose-600 px-1">{formError}</p>
              )}

              <div className="flex gap-2 pt-1">
                {addresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 h-11 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-full bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-extrabold shadow-md shadow-blue-500/25 cursor-pointer transition"
                >
                  Save & Deliver Here
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================
   ULTRA-PREMIUM BENTO BOX CATEGORIES
========================================= */
function CategoriesView({ setView, setActiveCategory, addToCart, cart = [], removeFromCart, onSelectProduct }) {
  const CATEGORIES_DATA = [
    { name: 'Fresh', img: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80', items: '120+ Items', eta: '8 mins', trending: true, isNew: false, offer: 'Up to 20% Off', grad: 'from-emerald-500 to-teal-600', soft: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', hoverBorder: 'hover:border-emerald-400', glow: 'hover:shadow-emerald-500/15' },
    { name: 'Grocery', img: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80', items: '450+ Items', eta: '10 mins', trending: false, isNew: false, offer: 'Free Delivery', grad: 'from-amber-500 to-orange-500', soft: 'bg-amber-50 text-amber-700 border-amber-200/80', hoverBorder: 'hover:border-amber-400', glow: 'hover:shadow-amber-500/15' },
    { name: 'Electronics', img: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80', items: '85+ Items', eta: '12 mins', trending: true, isNew: true, offer: 'New Arrivals', grad: 'from-[#0b5cff] to-indigo-600', soft: 'bg-blue-50 text-[#0b5cff] border-blue-200/80', hoverBorder: 'hover:border-[#0b5cff]', glow: 'hover:shadow-blue-500/15' },
    { name: 'Fashion', img: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80', items: '320+ Items', eta: '15 mins', trending: false, isNew: true, offer: 'Flat 50% Off', grad: 'from-pink-500 to-rose-500', soft: 'bg-pink-50 text-pink-700 border-pink-200/80', hoverBorder: 'hover:border-pink-400', glow: 'hover:shadow-pink-500/15' },
    { name: 'Beauty', img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80', items: '150+ Items', eta: '10 mins', trending: true, isNew: false, offer: 'Buy 1 Get 1', grad: 'from-rose-500 to-fuchsia-600', soft: 'bg-rose-50 text-rose-700 border-rose-200/80', hoverBorder: 'hover:border-rose-400', glow: 'hover:shadow-rose-500/15' },
    { name: 'Home', img: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80', items: '90+ Items', eta: '12 mins', trending: false, isNew: false, offer: null, grad: 'from-teal-500 to-cyan-600', soft: 'bg-teal-50 text-teal-700 border-teal-200/80', hoverBorder: 'hover:border-teal-400', glow: 'hover:shadow-teal-500/15' },
    { name: 'Kids', img: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80', items: '210+ Items', eta: '12 mins', trending: false, isNew: true, offer: 'Extra 10% Off', grad: 'from-violet-500 to-purple-600', soft: 'bg-violet-50 text-violet-700 border-violet-200/80', hoverBorder: 'hover:border-violet-400', glow: 'hover:shadow-violet-500/15' },
    { name: '50% Off Zone', img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80', items: 'Clearance', eta: '10 mins', trending: true, isNew: false, offer: 'Mega Sale', grad: 'from-red-500 to-orange-600', soft: 'bg-red-50 text-red-700 border-red-200/80', hoverBorder: 'hover:border-red-400', glow: 'hover:shadow-red-500/15' },
    { name: 'School Time', img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80', items: '60+ Items', eta: '10 mins', trending: false, isNew: false, offer: null, grad: 'from-indigo-500 to-blue-600', soft: 'bg-indigo-50 text-indigo-700 border-indigo-200/80', hoverBorder: 'hover:border-indigo-400', glow: 'hover:shadow-indigo-500/15' },
    { name: "Father's Day", img: 'https://images.unsplash.com/photo-1555529733-0e670560f7e1?auto=format&fit=crop&w=600&q=80', items: 'Gifts', eta: '15 mins', trending: true, isNew: true, offer: 'Special Combo', grad: 'from-slate-700 to-slate-900', soft: 'bg-slate-100 text-slate-700 border-slate-200/80', hoverBorder: 'hover:border-slate-500', glow: 'hover:shadow-slate-500/15' },
  ];

  const QUICK_COLLECTIONS = [
    { label: 'Under 10 Mins', target: 'Fresh', sub: 'Fastest dispatch' },
    { label: 'Daily Staples', target: 'Grocery', sub: 'Kitchen essentials' },
    { label: 'Tech & Gadgets', target: 'Electronics', sub: 'Instant delivery' },
    { label: 'Clearance Picks', target: '50% Off Zone', sub: 'Up to half off' },
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [layoutMode, setLayoutMode] = useState('grid');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [priceFilter, setPriceFilter] = useState('ALL');
  const [flashSeconds, setFlashSeconds] = useState(6145);

  const [pinnedCategories, setPinnedCategories] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('zippy_pinned_categories') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('zippy_wishlist') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [recentCategories, setRecentCategories] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('zippy_recent_categories') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setFlashSeconds(prev => (prev > 0 ? prev - 1 : 7200));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    let active = true;
    setLoadingProducts(true);

    fetch(`${API_URL}/products/all`)
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (!active) return;
        setAllProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setAllProducts([]);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const formatTimer = (secs) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const resolveImg = (path) =>
    path?.startsWith('http') ? path : `${API_URL.replace('/api', '')}/uploads/${path}`;

  const togglePinCategory = (e, catName) => {
    e.stopPropagation();
    const updated = pinnedCategories.includes(catName)
      ? pinnedCategories.filter(n => n !== catName)
      : [catName, ...pinnedCategories];
    setPinnedCategories(updated);
    try {
      localStorage.setItem('zippy_pinned_categories', JSON.stringify(updated));
    } catch {}
  };

  const toggleWishlist = (e, itemId) => {
    e.stopPropagation();
    const updated = wishlistIds.includes(itemId)
      ? wishlistIds.filter(id => id !== itemId)
      : [...wishlistIds, itemId];
    setWishlistIds(updated);
    try {
      localStorage.setItem('zippy_wishlist', JSON.stringify(updated));
    } catch {}
  };

  const getCategoryIcon = (name, sizeClass = 'w-4 h-4') => {
    const key = name.toLowerCase();
    if (key.includes('fresh')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      );
    }
    if (key.includes('grocery')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      );
    }
    if (key.includes('electronics')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    }
    if (key.includes('fashion')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      );
    }
    if (key.includes('beauty')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      );
    }
    if (key.includes('home')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      );
    }
    if (key.includes('kids')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    if (key.includes('50%') || key.includes('off')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    }
    if (key.includes('school')) {
      return (
        <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      );
    }
    return (
      <svg className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
      </svg>
    );
  };

  const filters = [
    { id: 'All', label: 'All Aisles' },
    { id: 'Trending', label: 'Trending' },
    { id: 'Offers', label: 'Top Offers' },
    { id: 'New', label: 'New In' },
    { id: 'Saved', label: `Saved (${pinnedCategories.length})` },
  ];

  const priceFilters = [
    { id: 'ALL', label: 'All Prices' },
    { id: 'UNDER100', label: 'Under ₹100' },
    { id: '100TO500', label: '₹100 – ₹500' },
    { id: 'ABOVE500', label: '₹500+' },
  ];

  const filteredCategories = CATEGORIES_DATA.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'Trending') return cat.trending;
    if (activeFilter === 'Offers') return cat.offer !== null;
    if (activeFilter === 'New') return cat.isNew;
    if (activeFilter === 'Saved') return pinnedCategories.includes(cat.name);
    return true;
  });

  const trendingCategories = CATEGORIES_DATA.filter(cat => cat.trending);

  const handleOpenCategory = (catObj) => {
    setSelectedCategory(catObj);
    setProductSearch('');
    setSortBy('featured');
    setPriceFilter('ALL');
    if (setActiveCategory) setActiveCategory(catObj.name);
    try {
      const updated = [catObj.name, ...recentCategories.filter(n => n !== catObj.name)].slice(0, 4);
      setRecentCategories(updated);
      localStorage.setItem('zippy_recent_categories', JSON.stringify(updated));
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedCategory) {
    const categoryProducts = allProducts
      .filter(p => {
        const pCat = String(p.category || '').toLowerCase();
        const target = selectedCategory.name.toLowerCase();
        const matchesCat =
          pCat === target ||
          pCat.includes(target) ||
          target.includes(pCat) ||
          target.includes('50%');
        const matchesQuery = String(p.title || '')
          .toLowerCase()
          .includes(productSearch.trim().toLowerCase());
        const numPrice = Number(p.price || 0);
        const matchesPrice =
          priceFilter === 'ALL' ||
          (priceFilter === 'UNDER100' && numPrice < 100) ||
          (priceFilter === '100TO500' && numPrice >= 100 && numPrice <= 500) ||
          (priceFilter === 'ABOVE500' && numPrice > 500);
        return matchesCat && matchesQuery && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
        if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
        return 0;
      });

    const hasActiveFilters = productSearch.trim() !== '' || priceFilter !== 'ALL' || sortBy !== 'featured';

    return (
      <div className="min-h-screen bg-[#f4f7fc] pb-24 relative z-10 selection:bg-blue-100 selection:text-blue-900">
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-200/35 rounded-full blur-[110px]"></div>
          <div className="absolute bottom-0 -left-32 w-96 h-96 bg-indigo-200/30 rounded-full blur-[110px]"></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 md:pt-7 animate-fade-in-up">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                onClick={() => setSelectedCategory(null)}
                className="w-11 h-11 sm:w-12 sm:h-12 bg-white rounded-full flex items-center justify-center shadow-[0_4px_16px_rgba(15,23,42,0.08)] border border-gray-100 text-[#0f172a] hover:text-[#0b5cff] active:scale-95 transition cursor-pointer shrink-0"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight leading-none truncate">
                  {selectedCategory.name}
                </h1>
                <p className="text-xs sm:text-sm font-bold text-slate-400 mt-1 truncate">
                  {categoryProducts.length} Live Products · {selectedCategory.eta} Delivery
                </p>
              </div>
            </div>

            <button
              onClick={() => setView('home')}
              className="bg-white rounded-full px-4 py-2.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-gray-100 text-[#0f172a] hover:text-[#0b5cff] text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Store
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scroll pb-4 mb-2">
            {CATEGORIES_DATA.map((cat) => {
              const active = cat.name === selectedCategory.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => handleOpenCategory(cat)}
                  className={`whitespace-nowrap px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#0b5cff] text-white border-[#0b5cff] shadow-[0_6px_16px_rgba(11,92,255,0.25)]'
                      : 'bg-white text-slate-600 border-gray-200/80 hover:border-[#0b5cff] hover:text-[#0b5cff]'
                  }`}
                >
                  {getCategoryIcon(cat.name, 'w-3.5 h-3.5')}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0b5cff] text-white p-6 sm:p-8 mb-6 shadow-[0_18px_45px_-15px_rgba(11,92,255,0.28)]">
            <img
              src={selectedCategory.img}
              alt={selectedCategory.name}
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/95 via-[#0f172a]/75 to-transparent"></div>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className={`inline-flex items-center gap-2 bg-gradient-to-r ${selectedCategory.grad} px-3 py-1 rounded-full text-[11px] font-bold text-white shadow-sm mb-3`}>
                  {getCategoryIcon(selectedCategory.name, 'w-3.5 h-3.5')}
                  <span>{selectedCategory.offer || 'Zippy Curated'}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Fresh Picks in {selectedCategory.name}
                </h2>
                <p className="text-xs sm:text-sm text-blue-100/80 font-medium mt-1">
                  Dispatched from your nearest Zippy micro-hub in under 4 minutes
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3.5 py-1.5 rounded-full text-xs font-bold self-start sm:self-auto">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Express Hub Active
              </span>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-gray-200/80 p-3.5 mb-6 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder={`Search in ${selectedCategory.name}...`}
                  className="w-full h-10 bg-[#f4f7fc] border border-gray-200 pl-10 pr-4 rounded-xl text-xs sm:text-sm font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff]"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-10 bg-[#f4f7fc] border border-gray-200 px-3 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-[#0b5cff] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>

                <div className="flex items-center bg-[#f4f7fc] p-1 rounded-xl border border-gray-200">
                  <button
                    onClick={() => setLayoutMode('grid')}
                    className={`p-1.5 rounded-lg transition cursor-pointer ${layoutMode === 'grid' ? 'bg-white text-[#0b5cff] shadow-2xs' : 'text-slate-400'}`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setLayoutMode('list')}
                    className={`p-1.5 rounded-lg transition cursor-pointer ${layoutMode === 'list' ? 'bg-white text-[#0b5cff] shadow-2xs' : 'text-slate-400'}`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 overflow-x-auto hide-scroll">
                {priceFilters.map(pf => (
                  <button
                    key={pf.id}
                    onClick={() => setPriceFilter(pf.id)}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer border ${
                      priceFilter === pf.id
                        ? 'bg-[#0f172a] text-white border-[#0f172a]'
                        : 'bg-[#f4f7fc] text-slate-600 border-gray-200/80 hover:border-[#0b5cff]'
                    }`}
                  >
                    {pf.label}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  onClick={() => {
                    setProductSearch('');
                    setPriceFilter('ALL');
                    setSortBy('featured');
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 shrink-0 cursor-pointer px-2 py-1"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="bg-white rounded-3xl border border-gray-200/80 p-4 h-64 animate-pulse">
                  <div className="h-32 bg-gray-100 rounded-2xl mb-3"></div>
                  <div className="h-4 bg-gray-100 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          ) : categoryProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-200/80 py-16 px-4 text-center shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0b5cff] flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-gray-900">No products match your filter</h3>
              <p className="text-xs text-gray-500 mt-1 mb-5">Reset filters or explore another aisle.</p>
              <button
                onClick={() => {
                  setPriceFilter('ALL');
                  setProductSearch('');
                  setSortBy('featured');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition"
              >
                Reset Filters
              </button>
            </div>
          ) : layoutMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {categoryProducts.map(item => {
                const itemId = item._id || item.id;
                const cartItem = cart.find(c => (c._id || c.id) === itemId);
                const qty = cartItem ? cartItem.quantity : 0;
                const isWish = wishlistIds.includes(itemId);
                const price = Number(item.price || 0).toFixed(0);
                const mrp = (Number(item.price || 0) * 1.15).toFixed(0);

                return (
                  <div
                    key={itemId}
                    className="bg-white rounded-3xl border border-gray-200/80 p-3.5 flex flex-col justify-between hover:border-[#0b5cff] hover:shadow-[0_14px_30px_-12px_rgba(11,92,255,0.18)] transition-all duration-200 group"
                  >
                    <div
                      onClick={() => onSelectProduct && onSelectProduct(item)}
                      className={onSelectProduct ? 'cursor-pointer' : ''}
                    >
                      <div className="h-36 w-full bg-[#f8fafc] rounded-2xl p-3 flex items-center justify-center mb-3 overflow-hidden relative">
                        <span className="absolute top-2 left-2 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                          10m
                        </span>
                        <button
                          onClick={(e) => toggleWishlist(e, itemId)}
                          className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer border ${
                            isWish
                              ? 'bg-rose-50 border-rose-200 text-rose-500'
                              : 'bg-white/90 border-gray-200/80 text-gray-400 hover:text-rose-500'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5" fill={isWish ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                        <img
                          src={resolveImg(item.imagePath)}
                          alt={item.title}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => (e.target.src = 'https://via.placeholder.com/200')}
                        />
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#0b5cff]">
                        {item.category || selectedCategory.name}
                      </p>
                      <h3 className="text-sm font-bold text-gray-900 line-clamp-2 mt-0.5 leading-snug min-h-[2.5rem]">
                        {item.title}
                      </h3>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-base font-extrabold text-gray-900">₹{price}</span>
                        <span className="text-[11px] text-gray-400 line-through ml-1.5">₹{mrp}</span>
                      </div>

                      {addToCart && (
                        qty === 0 ? (
                          <button
                            onClick={() => addToCart(item)}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Add
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 bg-[#0b5cff] text-white px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-xs">
                            <button onClick={() => removeFromCart && removeFromCart(itemId)} className="cursor-pointer">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                              </svg>
                            </button>
                            <span>{qty}</span>
                            <button onClick={() => addToCart(item)} className="cursor-pointer">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {categoryProducts.map(item => {
                const itemId = item._id || item.id;
                const cartItem = cart.find(c => (c._id || c.id) === itemId);
                const qty = cartItem ? cartItem.quantity : 0;
                const isWish = wishlistIds.includes(itemId);
                const price = Number(item.price || 0).toFixed(0);
                const mrp = (Number(item.price || 0) * 1.15).toFixed(0);

                return (
                  <div
                    key={itemId}
                    className="bg-white rounded-2xl border border-gray-200/80 p-3.5 flex items-center gap-4 hover:border-[#0b5cff] hover:shadow-sm transition"
                  >
                    <div
                      onClick={() => onSelectProduct && onSelectProduct(item)}
                      className={`w-20 h-20 bg-[#f8fafc] rounded-xl p-2 flex items-center justify-center shrink-0 relative ${onSelectProduct ? 'cursor-pointer' : ''}`}
                    >
                      <img
                        src={resolveImg(item.imagePath)}
                        alt={item.title}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => (e.target.src = 'https://via.placeholder.com/100')}
                      />
                    </div>
                    <div
                      onClick={() => onSelectProduct && onSelectProduct(item)}
                      className={`flex-1 min-w-0 ${onSelectProduct ? 'cursor-pointer' : ''}`}
                    >
                      <span className="text-[10px] font-bold uppercase text-[#0b5cff]">{item.category || selectedCategory.name}</span>
                      <h3 className="text-sm font-bold text-gray-900 truncate">{item.title}</h3>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-base font-extrabold text-gray-900">₹{price}</span>
                        <span className="text-xs text-gray-400 line-through">₹{mrp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => toggleWishlist(e, itemId)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer border ${
                          isWish
                            ? 'bg-rose-50 border-rose-200 text-rose-500'
                            : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-rose-500'
                        }`}
                      >
                        <svg className="w-4 h-4" fill={isWish ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>
                      {addToCart && (
                        qty === 0 ? (
                          <button
                            onClick={() => addToCart(item)}
                            className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-xs font-bold transition cursor-pointer"
                          >
                            + Add
                          </button>
                        ) : (
                          <div className="flex items-center gap-2.5 bg-[#0b5cff] text-white px-3 py-2 rounded-xl text-xs font-bold">
                            <button onClick={() => removeFromCart && removeFromCart(itemId)} className="cursor-pointer">−</button>
                            <span>{qty}</span>
                            <button onClick={() => addToCart(item)} className="cursor-pointer">+</button>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fc] pb-24 relative z-10 selection:bg-blue-100 selection:text-blue-900">
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-36 -right-36 w-[26rem] h-[26rem] bg-blue-200/35 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/3 -left-36 w-[24rem] h-[24rem] bg-indigo-200/30 rounded-full blur-[120px]"></div>
      </div>

      <div className="sticky top-0 z-30 bg-[#f4f7fc]/90 backdrop-blur-md border-b border-gray-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-4">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                onClick={() => setView('home')}
                className="w-11 h-11 sm:w-12 sm:h-12 bg-white rounded-full flex items-center justify-center shadow-[0_4px_16px_rgba(15,23,42,0.08)] border border-gray-100 text-[#0f172a] hover:text-[#0b5cff] active:scale-95 transition cursor-pointer shrink-0"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight leading-none truncate">
                  Categories
                </h1>
                <p className="text-xs sm:text-sm font-bold text-slate-400 mt-1 truncate">
                  Zippy Curations & 10-Min Aisles
                </p>
              </div>
            </div>

            <button
              onClick={() => handleOpenCategory(CATEGORIES_DATA[7])}
              className="bg-white rounded-full px-4 py-2.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)] border border-gray-100 text-[#0f172a] hover:text-[#0b5cff] text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4 text-[#0b5cff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Deals</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1 group">
              <svg className="w-4 h-4 text-slate-400 group-focus-within:text-[#0b5cff] absolute left-4 top-1/2 -translate-y-1/2 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search categories, fresh, electronics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 bg-white border border-gray-200/90 focus:border-[#0b5cff] focus:ring-2 focus:ring-blue-100 text-gray-900 text-xs sm:text-sm font-semibold rounded-2xl pl-11 pr-4 outline-none transition shadow-2xs placeholder-slate-400"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto hide-scroll">
              {filters.map(f => (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id)}
                  className={`whitespace-nowrap px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer border ${
                    activeFilter === f.id
                      ? 'bg-[#0b5cff] text-white border-[#0b5cff] shadow-[0_6px_18px_rgba(11,92,255,0.28)]'
                      : 'bg-white text-slate-600 border-gray-200/80 hover:border-[#0b5cff] hover:text-[#0b5cff]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 animate-fade-in-up">
        {recentCategories.length > 0 && activeFilter === 'All' && searchQuery === '' && (
          <div className="mb-5 flex items-center gap-2 overflow-x-auto hide-scroll">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recent:
            </span>
            {recentCategories.map(name => {
              const catObj = CATEGORIES_DATA.find(c => c.name === name);
              if (!catObj) return null;
              return (
                <button
                  key={name}
                  onClick={() => handleOpenCategory(catObj)}
                  className="px-3 py-1.5 rounded-full bg-white border border-gray-200/90 hover:border-[#0b5cff] text-xs font-bold text-slate-700 hover:text-[#0b5cff] transition cursor-pointer shrink-0 flex items-center gap-1.5 shadow-2xs"
                >
                  {getCategoryIcon(catObj.name, 'w-3.5 h-3.5 text-[#0b5cff]')}
                  {catObj.name}
                </button>
              );
            })}
          </div>
        )}

        {activeFilter === 'All' && searchQuery === '' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
              <div className="lg:col-span-8 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b5cff] via-blue-700 to-[#0f172a] p-6 sm:p-7 text-white shadow-[0_18px_45px_-15px_rgba(11,92,255,0.35)] flex flex-col justify-between">
                <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
                <div className="absolute -bottom-16 left-1/3 w-44 h-44 bg-cyan-400/20 rounded-full blur-2xl pointer-events-none"></div>

                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-white/15 px-3 py-1 rounded-full text-blue-100 mb-3">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Hyper-Local Express
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                    Everything you need, delivered in 10 mins
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100/85 font-medium mt-1.5 max-w-lg">
                    Tap any aisle to browse live store stock, instant price drops, and verified express dispatch.
                  </p>
                </div>

                <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => handleOpenCategory(CATEGORIES_DATA[0])}
                    className="bg-white text-[#0f172a] hover:bg-blue-50 px-5 py-2.5 rounded-2xl text-xs font-extrabold shadow-md transition cursor-pointer flex items-center gap-2"
                  >
                    Explore Fresh
                    <svg className="w-4 h-4 text-[#0b5cff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <span className="text-xs font-bold text-blue-100/90 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    {CATEGORIES_DATA.length} Live Aisles Open
                  </span>
                </div>
              </div>

              <div
                onClick={() => handleOpenCategory(CATEGORIES_DATA[7])}
                className="lg:col-span-4 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] to-slate-800 p-6 text-white shadow-md cursor-pointer group flex flex-col justify-between border border-slate-700/60"
              >
                <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-rose-500/20 rounded-full blur-2xl pointer-events-none"></div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2.5 py-1 rounded-full">
                      Flash Clearance
                    </span>
                    <span className="text-xs font-mono font-extrabold text-amber-300 bg-white/10 px-2.5 py-1 rounded-lg">
                      {formatTimer(flashSeconds)}
                    </span>
                  </div>
                  <h3 className="text-xl font-black tracking-tight">50% Off Zone</h3>
                  <p className="text-xs text-slate-300 font-medium mt-1">
                    Limited-time markdowns across top daily essentials.
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between text-xs font-bold text-blue-300 group-hover:text-white transition">
                  <span>Shop Clearance</span>
                  <span className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-[#0b5cff] flex items-center justify-center transition">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
              {QUICK_COLLECTIONS.map((col, idx) => {
                const targetObj = CATEGORIES_DATA.find(c => c.name === col.target);
                return (
                  <button
                    key={idx}
                    onClick={() => targetObj && handleOpenCategory(targetObj)}
                    className="bg-white rounded-2xl p-3.5 border border-gray-200/80 hover:border-[#0b5cff] hover:shadow-sm transition text-left cursor-pointer group flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#0f172a] group-hover:text-[#0b5cff] transition truncate">{col.label}</p>
                      <p className="text-[11px] font-medium text-slate-400 truncate mt-0.5">{col.sub}</p>
                    </div>
                    <span className="w-7 h-7 rounded-xl bg-blue-50 text-[#0b5cff] group-hover:bg-[#0b5cff] group-hover:text-white flex items-center justify-center shrink-0 transition">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mb-8">
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-sm sm:text-base font-extrabold text-[#0f172a] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-[#0b5cff] flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </span>
                  Trending Aisles
                </h2>
                <span className="text-xs font-bold text-slate-400">Most shopped today</span>
              </div>

              <div className="flex gap-4 overflow-x-auto hide-scroll pb-2">
                {trendingCategories.map((cat, i) => (
                  <div
                    key={`trend-${i}`}
                    onClick={() => handleOpenCategory(cat)}
                    className="min-w-[260px] sm:min-w-[295px] h-[160px] relative rounded-3xl overflow-hidden group cursor-pointer shadow-sm border border-white/60 shrink-0"
                  >
                    <img
                      src={cat.img}
                      loading="lazy"
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/95 via-[#0f172a]/45 to-transparent"></div>

                    <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <span className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${cat.grad} text-white flex items-center justify-center shadow-md`}>
                          {getCategoryIcon(cat.name, 'w-5 h-5')}
                        </span>
                        {cat.offer && (
                          <span className="bg-white/95 text-[#0f172a] text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-full shadow-xs">
                            {cat.offer}
                          </span>
                        )}
                      </div>
                      <div className="flex items-end justify-between">
                        <div>
                          <h3 className="text-white font-black text-xl leading-tight">{cat.name}</h3>
                          <p className="text-slate-300 font-semibold text-xs mt-0.5">{cat.items} · {cat.eta}</p>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center group-hover:bg-[#0b5cff] transition">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm sm:text-base font-extrabold text-[#0f172a]">
              {searchQuery ? 'Search Results' : activeFilter === 'All' ? 'All Categories' : activeFilter}
            </h2>
            <span className="text-xs font-bold text-[#0b5cff] bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
              {filteredCategories.length}
            </span>
          </div>

          <div className="flex items-center bg-white p-1 rounded-xl border border-gray-200/90 shadow-2xs">
            <button
              onClick={() => setLayoutMode('grid')}
              className={`p-1.5 rounded-lg transition cursor-pointer ${layoutMode === 'grid' ? 'bg-blue-50 text-[#0b5cff]' : 'text-slate-400'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setLayoutMode('list')}
              className={`p-1.5 rounded-lg transition cursor-pointer ${layoutMode === 'list' ? 'bg-blue-50 text-[#0b5cff]' : 'text-slate-400'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200/80 text-center py-16 px-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0b5cff] flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-gray-900">
              {activeFilter === 'Saved' ? 'No saved aisles yet' : 'No categories found'}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {activeFilter === 'Saved'
                ? 'Tap the heart icon on any category to pin it here.'
                : 'Try a different keyword or reset your filter.'}
            </p>
          </div>
        ) : layoutMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCategories.map((cat, i) => {
              const isPinned = pinnedCategories.includes(cat.name);
              return (
                <div
                  key={i}
                  onClick={() => handleOpenCategory(cat)}
                  className={`bg-white rounded-3xl p-3 border border-gray-200/80 ${cat.hoverBorder} ${cat.glow} hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between`}
                >
                  <div className="w-full h-32 sm:h-36 rounded-2xl overflow-hidden relative bg-gray-100 mb-3">
                    <img
                      src={cat.img}
                      loading="lazy"
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"></div>
                    <div className={`absolute top-2.5 left-2.5 w-9 h-9 rounded-xl bg-gradient-to-br ${cat.grad} text-white flex items-center justify-center shadow-md`}>
                      {getCategoryIcon(cat.name, 'w-4 h-4')}
                    </div>
                    <button
                      onClick={(e) => togglePinCategory(e, cat.name)}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition cursor-pointer ${
                        isPinned
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-black/40 text-white/90 hover:bg-white hover:text-rose-500'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill={isPinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                    {cat.offer && (
                      <span className="absolute bottom-2.5 left-2.5 bg-white/95 text-[#0f172a] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
                        {cat.offer}
                      </span>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 bg-black/55 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {cat.eta}
                    </span>
                  </div>

                  <div className="px-1 pb-1">
                    <h3 className="font-extrabold text-[#0f172a] text-sm sm:text-base group-hover:text-[#0b5cff] transition-colors truncate">
                      {cat.name}
                    </h3>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${cat.soft}`}>
                        {cat.items}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 group-hover:bg-[#0b5cff] group-hover:text-white flex items-center justify-center transition">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredCategories.map((cat, i) => {
              const isPinned = pinnedCategories.includes(cat.name);
              return (
                <div
                  key={i}
                  onClick={() => handleOpenCategory(cat)}
                  className={`bg-white rounded-2xl p-3 border border-gray-200/80 ${cat.hoverBorder} hover:shadow-md transition cursor-pointer group flex items-center gap-3.5`}
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden relative shrink-0 bg-gray-100">
                    <img src={cat.img} loading="lazy" alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className={`absolute bottom-1 right-1 w-6 h-6 rounded-lg bg-gradient-to-br ${cat.grad} text-white flex items-center justify-center shadow-xs`}>
                      {getCategoryIcon(cat.name, 'w-3 h-3')}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-[#0f172a] text-sm group-hover:text-[#0b5cff] transition truncate">{cat.name}</h3>
                      {cat.offer && (
                        <span className="text-[10px] font-bold bg-blue-50 text-[#0b5cff] px-2 py-0.5 rounded-full shrink-0">{cat.offer}</span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">{cat.items} · {cat.eta} delivery</p>
                  </div>
                  <button
                    onClick={(e) => togglePinCategory(e, cat.name)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer shrink-0 ${
                      isPinned ? 'bg-rose-50 text-rose-500' : 'bg-slate-100 text-slate-400 hover:text-rose-500'
                    }`}
                  >
                    <svg className="w-4 h-4" fill={isPinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                  <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 group-hover:bg-[#0b5cff] group-hover:text-white flex items-center justify-center transition shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================
   MEGA HOME VIEW 
========================================= */
function HomeView({ cart = [], setIsCartOpen, removeFromCart, products, addToCart, openProduct, location, setIsChangingLocation, isLoading, user, setIsAuthOpen, setView, activeTheme, setActiveTheme, getImgSrc, searchQuery, handleSearchChange, showSuggestions, searchSuggestions, setShowSuggestions, wishlist = [], toggleWishlist, getProductRating }) {
  
  const totalItems = cart.reduce((total, item) => total + (item.quantity || 1), 0);
  const totalPrice = cart.reduce((total, item) => total + (Number(item.price) * (item.quantity || 1)), 0);
  
  const THEMES = {
  'All': {
    bg: 'bg-[#4f46e5]',
    label: 'All',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    )
  },
  'Fresh': {
    bg: 'bg-[#059669]',
    label: 'Fresh',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    )
  },
  'Grocery': {
    bg: 'bg-[#d97706]',
    label: 'Grocery',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  'Electronics': {
    bg: 'bg-[#1e293b]',
    label: 'Electronics',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    )
  },
  'Fashion': {
    bg: 'bg-[#be123c]',
    label: 'Fashion',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    )
  },
  'Beauty': {
    bg: 'bg-[#7e22ce]',
    label: 'Beauty',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    )
  },
  'Home': {
    bg: 'bg-[#0e7490]',
    label: 'Home',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )
  },
  'Kids': {
    bg: 'bg-[#0d9488]',
    label: 'Kids',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  },
  '50% Off': {
    bg: 'bg-[#dc2626]',
    label: '50% Off',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    )
  },
  'School Time': {
    bg: 'bg-[#ea580c]',
    label: 'School Time',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    )
  },
  "Father's Day": {
    bg: 'bg-[#1d4ed8]',
    label: "Father's Day",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    )
  }
};
  
  const currentTheme = THEMES[activeTheme] || THEMES['All'];

  // FIXED FILTERING LOGIC: Direct database ki category se match karega
const filteredProducts = activeTheme === 'All' 
  ? products 
  : products.filter(p => p.category === activeTheme);

  return (
    <div className="w-full pb-10">
      
      {/* 1. DYNAMIC COLOR HEADER SECTION */}
      <div className={`w-full transition-colors duration-500 rounded-b-[2rem] md:rounded-none shadow-md ${currentTheme.bg}`}>
        
        {/* Mobile Header Elements */}
        <div className="md:hidden px-4 pt-4 pb-2 text-white">
           <div className="flex justify-between items-center mb-4">
              <div onClick={() => setIsChangingLocation(true)} className="cursor-pointer">
                 <h2 className="font-black text-[28px] tracking-tight leading-none mb-1 drop-shadow-sm">15 mins</h2>
                 <p className="text-xs font-bold opacity-90 truncate max-w-[250px] flex items-center gap-1 drop-shadow-sm">
                   To {location} <span className="text-[10px]">▼</span>
                 </p>
              </div>
              <div onClick={() => !user ? setIsAuthOpen(true) : setView('account')} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-xl shadow-inner border border-white/30 cursor-pointer hover:bg-white/30 transition">
                 {user ? <span className="text-sm font-black text-white uppercase">{user.name.charAt(0)}</span> : '👤'}
              </div>
           </div>
           
           {/* MOBILE SMART SEARCH BAR */}
           <div className="relative z-50">
             <div className="bg-white rounded-2xl px-4 py-3.5 flex items-center shadow-md border focus-within:border-blue-400 transition-all">
                <svg 
  className="w-5 h-5 text-gray-400 mr-3" 
  fill="none" 
  stroke="currentColor" 
  viewBox="0 0 24 24"
>
  <path 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    strokeWidth="2.5" 
    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
  />
</svg>
                <input type="text" placeholder="Search for 'Protein Atta'" value={searchQuery} onChange={handleSearchChange} onFocus={() => searchQuery && setShowSuggestions(true)} onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} className="w-full bg-transparent ml-2 outline-none text-sm text-gray-900 font-bold placeholder-gray-400" />
             </div>
             
             {/* MOBILE LIVE SUGGESTIONS */}
             {showSuggestions && searchSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden py-2">
                   {searchSuggestions.map(item => (
                      <div key={item._id} onClick={() => { openProduct(item); setSearchQuery(''); setShowSuggestions(false); }} className="px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 border-gray-100 cursor-pointer flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <img 
                 src={item.imagePath.startsWith('http') ? item.imagePath : getImgSrc(item.imagePath)} 
                 className="w-8 h-8 object-contain mix-blend-multiply" 
                 alt=""
                 onError={(e) => e.target.src='https://via.placeholder.com/50'} 
               />
                            <p className="text-xs font-black text-gray-800">{item.title}</p>
                         </div>
                         {item.inStock === false ? (
  <span className="text-[10px] font-black text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
    Out of Stock
  </span>
) : (
  <span className="text-xs font-black text-blue-600">₹{item.price}</span>
)}
                      </div>
                   ))}
                </div>
             )}
           </div>
        </div>

        <div className="max-w-[1400px] mx-auto">
        {/* CATEGORY NAV */}
           <div className="flex overflow-x-auto hide-scroll gap-6 md:gap-8 px-4 md:px-8 pt-3 md:pt-6 border-b border-white/20">
              {Object.values(THEMES).map((tab) => (
                 <div key={tab.label} onClick={() => setActiveTheme(tab.label)} className="flex flex-col items-center cursor-pointer min-w-max relative pb-3 group">
                    <span className={`mb-1 transition-all duration-300 ${activeTheme === tab.label ? 'scale-110 text-white drop-shadow-md' : 'text-white/80 group-hover:text-white group-hover:scale-105'}`}>
  {tab.icon}
</span>
                    <span className={`text-[11px] md:text-sm font-black transition-all mt-1 ${activeTheme === tab.label ? 'text-white drop-shadow-sm' : 'text-white/70 group-hover:text-white'}`}>
                      {tab.label}
                    </span>
                    {activeTheme === tab.label && (
                       <div className="absolute bottom-0 w-full h-1 bg-white rounded-t-md shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                    )}
                 </div>
              ))}
           </div>

           <div className="px-4 md:px-8 py-5 md:py-8 relative overflow-hidden">
  {/* Existing accent — kept */}
  <div className="absolute right-[-20px] top-[-10px] opacity-10 text-[120px] transform rotate-12 pointer-events-none">⚡</div>

  {/* ── Content ── */}
  <div className="relative z-10 ml-2 max-w-2xl">

    {/* Headline — static, no shimmer, no external font */}
    <h2 className="italic text-[38px] md:text-[64px] lg:text-[72px] leading-[0.95] tracking-[-0.02em] mb-1 font-black">
      <span className="text-white">Zippy</span>{' '}
      <span className="text-yellow-300">Super Sale</span>
    </h2>

    {/* Subline */}
    <p className="text-white/85 text-sm md:text-base font-medium">
      Up to <span className="font-bold text-white">70% off</span> on fresh, cafe &amp; essentials
      <span className="text-white/40 mx-2">·</span>
      <span className="font-bold text-yellow-300">Extra 15% back</span>
    </p>

  </div>
</div>  

           {/* UNIFORM EDGE-TO-EDGE BANNERS */}
           <div className="w-full pb-6 md:pb-10">
              <div className="flex overflow-x-auto snap-x hide-scroll gap-4 px-4 md:px-8">
                 
                 <div className="min-w-[280px] md:min-w-[340px] rounded-[1.5rem] md:rounded-[2rem] snap-center relative shadow-sm hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] cursor-pointer group overflow-hidden h-[150px] md:h-[180px] hover:-translate-y-1 transition-all border border-white/20 bg-gray-900">
                    <img src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-0 opacity-80" alt="Snacks"/>
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/80 to-transparent z-10"></div>
                    <div className="relative z-20 p-5 md:p-6 flex flex-col justify-center h-full w-[85%]">
                      <h3 className="text-white font-black text-xl md:text-2xl leading-tight mb-1 drop-shadow-md">Midnight Munchies</h3>
                      <p className="text-rose-400 font-bold text-xs md:text-sm tracking-wide">DELIVERED TILL 3 AM</p>
                    </div>
                 </div>

                 <div className="min-w-[280px] md:min-w-[340px] rounded-[1.5rem] md:rounded-[2rem] snap-center relative shadow-sm hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] cursor-pointer group overflow-hidden h-[150px] md:h-[180px] hover:-translate-y-1 transition-all border border-white/20 bg-green-900">
                    <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-0 opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-green-900 via-green-900/80 to-transparent z-10"></div>
                    <div className="relative z-20 p-5 md:p-6 flex flex-col justify-center h-full w-[85%]">
                      <h3 className="text-white font-black text-xl md:text-2xl leading-tight mb-1 drop-shadow-md">Organic Greens</h3>
                      <p className="text-green-300 font-bold text-xs md:text-sm tracking-wide">DIRECT FROM FARMS</p>
                    </div>
                 </div>

                 <div className="min-w-[280px] md:min-w-[340px] rounded-[1.5rem] md:rounded-[2rem] snap-center relative shadow-sm hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] cursor-pointer group overflow-hidden h-[150px] md:h-[180px] hover:-translate-y-1 transition-all border border-white/20 bg-red-900">
                    <img src="https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-0 opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-red-900 via-red-900/80 to-transparent z-10"></div>
                    <div className="relative z-20 p-5 md:p-6 flex flex-col justify-center h-full w-[85%]">
                      <h3 className="text-white font-black text-xl md:text-2xl leading-tight mb-1 drop-shadow-md">Protein Power</h3>
                      <p className="text-red-300 font-bold text-xs md:text-sm tracking-wide">FRESH CHICKEN & EGGS</p>
                    </div>
                 </div>

                 <div className="min-w-[280px] md:min-w-[340px] rounded-[1.5rem] md:rounded-[2rem] snap-center relative shadow-sm hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] cursor-pointer group overflow-hidden h-[150px] md:h-[180px] hover:-translate-y-1 transition-all border border-white/20 bg-blue-900">
                    <img src="https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-0 opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-900 via-blue-900/80 to-transparent z-10"></div>
                    <div className="relative z-20 p-5 md:p-6 flex flex-col justify-center h-full w-[85%]">
                      <h3 className="text-white font-black text-xl md:text-2xl leading-tight mb-1 drop-shadow-md">Party Essentials</h3>
                      <p className="text-cyan-300 font-bold text-xs md:text-sm tracking-wide">ICE & MIXERS</p>
                    </div>
                 </div>

                 <div className="min-w-[280px] md:min-w-[340px] rounded-[1.5rem] md:rounded-[2rem] snap-center relative shadow-sm hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] cursor-pointer group overflow-hidden h-[150px] md:h-[180px] hover:-translate-y-1 transition-all border border-white/20 bg-fuchsia-900">
                    <img src="https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=600&q=80" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-0 opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-900 via-fuchsia-900/80 to-transparent z-10"></div>
                    <div className="relative z-20 p-5 md:p-6 flex flex-col justify-center h-full w-[85%]">
                      <h3 className="text-white font-black text-xl md:text-2xl leading-tight mb-1 drop-shadow-md">Grooming Kit</h3>
                      <p className="text-fuchsia-300 font-bold text-xs md:text-sm tracking-wide">MENS & WOMENS</p>
                    </div>
                 </div>

                 <div className="min-w-[280px] md:min-w-[340px] rounded-[1.5rem] md:rounded-[2rem] snap-center relative shadow-sm hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] cursor-pointer group overflow-hidden h-[150px] md:h-[180px] hover:-translate-y-1 transition-all border border-white/20 bg-amber-900">
                    <img src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-0 opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-900 via-amber-900/80 to-transparent z-10"></div>
                    <div className="relative z-20 p-5 md:p-6 flex flex-col justify-center h-full w-[85%]">
                      <h3 className="text-white font-black text-xl md:text-2xl leading-tight mb-1 drop-shadow-md">Pet Supplies</h3>
                      <p className="text-amber-300 font-bold text-xs md:text-sm tracking-wide">FOOD & TOYS</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>


      {/* 2. MAIN PRODUCT GRID */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 animate-fade-in-up">
        <div className="relative mb-6 pb-5">
          {/* Gradient underline */}
          <div className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${activeTheme === 'All' ? 'bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-transparent' : 'bg-gradient-to-r from-gray-900 via-gray-700 to-transparent'}`}></div>

          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              {/* Eyebrow with accent dot */}
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${activeTheme === 'All' ? 'bg-[#4f46e5]' : 'bg-gray-900'}`}></span>
                <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.24em] text-gray-400">
                  {activeTheme === 'All' ? 'Handpicked daily' : 'Browse category'}
                </p>
              </div>

              {/* Main heading — editorial serif italic accent */}
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tight leading-[1.05]">
                {activeTheme === 'All' ? (
                  <>
                    <span className={`${activeTheme === 'All' ? 'text-gray-900' : 'text-gray-900'}`}>Lowest Prices</span>
                    <br className="sm:hidden" />
                    <span className="sm:ml-2 italic font-serif text-[#4f46e5]">Only For You</span>
                  </>
                ) : (
                  <>
                    <span className="text-gray-900">{activeTheme}</span>
                    <span className="ml-2 italic font-serif text-[#4f46e5]">Highlights</span>
                  </>
                )}
              </h2>
            </div>

            {/* Right side counter badge */}
            <div className={`shrink-0 hidden sm:flex items-center gap-2 px-4 py-2 rounded-full border ${activeTheme === 'All' ? 'bg-indigo-50 border-indigo-100' : 'bg-gray-50 border-gray-200'}`}>
              <span className={`text-[11px] font-black uppercase tracking-wider ${activeTheme === 'All' ? 'text-[#4f46e5]' : 'text-gray-700'}`}>
                {filteredProducts.length} items
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-5">
          {isLoading ? (
            [1, 2, 3, 4, 5, 6].map((skel) => (
              <div key={skel} className="bg-white rounded-[1.5rem] p-3 border border-gray-100 shadow-sm flex flex-col h-full">
                 <div className="h-28 w-full mb-3 rounded-xl shimmer"></div>
                 <div className="h-3 w-3/4 rounded shimmer mb-2"></div>
                 <div className="h-2 w-1/2 rounded shimmer mb-5"></div>
                 <div className="mt-auto flex justify-between items-center pt-2">
                    <div className="h-5 w-10 rounded shimmer"></div>
                    <div className="h-8 w-8 rounded-full shimmer"></div>
                 </div>
              </div>
            ))
          ) : (
            <>
              {filteredProducts.map((p) => {
  const id = p._id || p.id;
  const availableStock =
    p.inStock === false ? 0 : Math.max(0, Math.round(Number(p.stock ?? 25)));
  const isOutOfStock = p.inStock === false || availableStock <= 0;
  const isLowStock = !isOutOfStock && availableStock <= 5;
  const cartItem = cart.find((c) => (c._id || c.id) === id);
  const qty = cartItem ? cartItem.quantity || 0 : 0;
  const reachedMaxStock = !isOutOfStock && qty >= availableStock;
  const isWishlisted = wishlist.includes(id);
  const ratingInfo = getProductRating(p);

  const pricingObj = p.pricing || {};
  const nowTs = Date.now();
  const isNotExpired = (endsAt) => {
    if (!endsAt) return true;
    const t = new Date(endsAt).getTime();
    return Number.isNaN(t) || t > nowTs;
  };

  const activeOffers = (pricingObj.applicableOffers || []).filter((o) =>
    isNotExpired(o.endsAt)
  );
  const topOffer = activeOffers[0] || null;
  const pricePromoExpired =
    pricingObj.activeOffer?.endsAt &&
    !isNotExpired(pricingObj.activeOffer.endsAt) &&
    !['BOGO', 'FREE_DELIVERY'].includes(pricingObj.activeOffer.type);

  const sellingPrice = Math.max(
    0,
    Math.round(Number(p.sellingPrice ?? p.basePrice ?? p.price ?? 0))
  );
  const displayPrice = pricePromoExpired
    ? sellingPrice
    : Math.max(0, Math.round(Number(p.finalPrice ?? p.price ?? 0)));
  const mrp = Math.max(displayPrice, Math.round(Number(p.mrp ?? displayPrice)));
  const discount =
    mrp > displayPrice ? Math.round(((mrp - displayPrice) / mrp) * 100) : 0;

  const cartPayload = {
    ...p,
    stock: availableStock,
    inStock: !isOutOfStock,
    mrp,
    sellingPrice,
    price: displayPrice,
    finalPrice: displayPrice,
    discountPercent: discount,
  };

  return (
    <div
      key={id}
      onClick={() => openProduct(p)}
      className={`group bg-white rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col h-full overflow-hidden ${
        isOutOfStock
          ? 'border-gray-200/80 opacity-85'
          : 'border-gray-200/80 hover:border-[#0b5cff]/40 hover:shadow-[0_12px_28px_rgba(11,92,255,0.10)]'
      }`}
    >
      <div className="relative w-full aspect-square bg-[#f4f7fc] overflow-visible">
        <div className="w-full h-full rounded-t-2xl overflow-hidden">
          <img
            src={
              p.imagePath?.startsWith('http')
                ? p.imagePath
                : `${API_URL.replace('/api', '')}/uploads/${p.imagePath}`
            }
            alt={p.title}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isOutOfStock ? 'grayscale opacity-50' : 'group-hover:scale-105'
            }`}
            onError={(e) => (e.target.src = 'https://via.placeholder.com/400')}
          />
        </div>

        {!isOutOfStock && topOffer?.badge && (
          <span
            className={`absolute top-2 left-2 z-10 text-white text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-md shadow-xs max-w-[68%] truncate ${
              topOffer.type === 'FLASH_SALE'
                ? 'bg-rose-600'
                : topOffer.type === 'BOGO'
                ? 'bg-purple-600'
                : topOffer.type === 'FESTIVAL_SALE'
                ? 'bg-amber-500'
                : topOffer.type === 'FREE_DELIVERY'
                ? 'bg-emerald-600'
                : 'bg-[#0b5cff]'
            }`}
          >
            {topOffer.badge}
          </span>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 z-10 rounded-t-2xl overflow-hidden flex items-center justify-center pointer-events-none bg-white/15 backdrop-blur-[1px]">
            <div className="-rotate-12 border-2 border-rose-600/95 rounded-md p-0.5 bg-white/85 shadow-[0_8px_20px_rgba(225,29,72,0.18)]">
              <div className="border border-dashed border-rose-500/90 rounded-[3px] px-2.5 py-1 text-center">
                <span className="block text-rose-600 font-black text-[10px] sm:text-xs tracking-[0.16em] uppercase leading-none whitespace-nowrap">
                  OUT OF STOCK
                </span>
                <span className="block text-[7px] font-extrabold text-rose-500 tracking-[0.18em] uppercase mt-0.5 whitespace-nowrap">
                  RESTOCKING SOON
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(id);
          }}
          aria-label="Toggle wishlist"
          className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs border border-gray-200/70 shadow-xs flex items-center justify-center cursor-pointer active:scale-90 transition"
        >
          <svg
            className={`w-4 h-4 transition ${
              isWishlisted
                ? 'fill-rose-500 text-rose-500'
                : 'fill-none text-slate-500 hover:text-rose-500'
            }`}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>

        {p.isVeg !== false && (
          <div
            title="Vegetarian"
            className="absolute right-2 bottom-6 z-10 w-4 h-4 rounded-[4px] bg-white border-[1.5px] border-emerald-600 flex items-center justify-center shadow-2xs"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
          </div>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2 -bottom-4 z-20"
        >
          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="h-8 px-2.5 rounded-xl bg-gray-100 border border-gray-300 text-gray-500 font-extrabold text-[10px] tracking-wide shadow-xs cursor-not-allowed whitespace-nowrap"
            >
              OUT OF STOCK
            </button>
          ) : qty > 0 ? (
            <div className="h-8 min-w-[74px] px-1.5 rounded-xl bg-[#0b5cff] text-white font-extrabold text-xs flex items-center justify-between gap-1.5 shadow-[0_6px_14px_rgba(11,92,255,0.32)]">
              <button
                type="button"
                onClick={() => removeFromCart(id)}
                className="w-5 h-full flex items-center justify-center text-sm font-black hover:opacity-80 cursor-pointer"
              >
                −
              </button>
              <span className="text-xs font-black">{qty}</span>
              <button
                type="button"
                disabled={reachedMaxStock}
                onClick={() => !reachedMaxStock && addToCart(cartPayload)}
                title={reachedMaxStock ? `Max ${availableStock} available` : 'Add one more'}
                className="w-5 h-full flex items-center justify-center text-sm font-black hover:opacity-80 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(cartPayload)}
              className="h-8 min-w-[66px] px-3.5 rounded-xl bg-white hover:bg-[#f4f7fc] border-[1.5px] border-[#0b5cff] text-[#0b5cff] font-extrabold text-xs tracking-wide shadow-[0_6px_14px_rgba(11,92,255,0.18)] active:scale-95 transition cursor-pointer"
            >
              ADD
            </button>
          )}
        </div>
      </div>

      <div className="px-2.5 pt-2.5 pb-3 flex flex-col flex-1">
        <span className="text-[11px] font-bold text-slate-500 mb-1.5">
          {p.weight || p.unit || '1 pack'}
        </span>

        <div className="flex items-baseline gap-1.5">
          <span className={`text-sm md:text-base font-black leading-none ${isOutOfStock ? 'text-gray-400' : 'text-gray-900'}`}>
            ₹{displayPrice}
          </span>
          {discount > 0 && (
            <span className="text-[11px] text-gray-400 line-through font-bold leading-none">
              ₹{mrp}
            </span>
          )}
        </div>

        {discount > 0 && !isOutOfStock && (
          <span className="text-[10px] font-extrabold text-[#0b5cff] mt-1">
            {discount}% OFF on MRP
          </span>
        )}

        <h4 className={`text-xs md:text-[13px] font-bold line-clamp-2 leading-snug mt-1 min-h-[34px] transition-colors ${
          isOutOfStock ? 'text-gray-500' : 'text-gray-900 group-hover:text-[#0b5cff]'
        }`}>
          {p.title}
        </h4>

        <div className="mt-auto pt-2 flex flex-col gap-1">
          <div className="flex items-center gap-1">
            <span className="text-amber-400 text-[11px] leading-none">
              {'★'.repeat(Math.round(ratingInfo.avg))}
              {'☆'.repeat(5 - Math.round(ratingInfo.avg))}
            </span>
            <span className="text-[10px] font-bold text-gray-500">
              {ratingInfo.avg} ({ratingInfo.count})
            </span>
          </div>
          {isLowStock && (
            <span className="text-[10px] font-extrabold text-amber-600 leading-none">
              Only {availableStock} left!
            </span>
          )}
          {isOutOfStock ? (
            <div className="flex items-center gap-1 text-[10px] font-extrabold text-rose-500">
              <span>Currently unavailable</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500">
              <svg
                className="w-3 h-3 text-[#0b5cff] shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>10 mins</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
})}

              {filteredProducts.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center bg-gray-50 rounded-[2rem] border border-dashed border-gray-300">
                   <span className="text-5xl opacity-40">🛒</span>
                   <h3 className="text-xl font-black text-gray-800 mt-4">No items found</h3>
                   <p className="text-gray-500 font-bold mt-1 text-sm">We are restocking soon!</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 3. ZIPPY CAFE SECTION */}
<ZippyCafeSection
  cart={cart}
  addToCart={addToCart}
  removeFromCart={removeFromCart}
  onOpenCart={() => setIsCartOpen(true)}
/>

      {/* =========================================
          🚀 NAYA PREMIUM FLOATING CART (IMAGE REFERENCE STYLE)
      ========================================= */}
      {totalItems > 0 && (
        <>
          {/* 🔥 Custom Spring Bounce Animation */}
          <style>{`
            @keyframes popUpCart {
              0% { transform: translate(-50%, 80px) scale(0.8); opacity: 0; }
              60% { transform: translate(-50%, -10px) scale(1.05); opacity: 1; }
              100% { transform: translate(-50%, 0) scale(1); opacity: 1; }
            }
            .animate-pop-up-cart {
              animation: popUpCart 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
            }
          `}</style>

          {/* 🔥 FIX: Mobile me bottom-28 (nav bar ke upar), Laptop me bottom-8 */}
          <div className="fixed bottom-28 md:bottom-8 left-1/2 z-[100] animate-pop-up-cart w-max">
            <div 
              onClick={() => setIsCartOpen(true)} 
              className="bg-[#0b5cff] shadow-[0_10px_30px_rgba(11,92,255,0.4)] rounded-[1rem] md:rounded-[1.2rem] px-3 py-1.5 md:px-5 md:py-3 flex justify-between items-center cursor-pointer hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all min-w-[200px] md:min-w-[320px] border border-blue-400/30"
            >
              
              {/* Left Side: Cart Text */}
              <div className="flex flex-col items-start mr-3 md:mr-6">
                 <span className="text-white font-black text-xs md:text-base tracking-wide leading-none mb-0.5">
                   CART
                 </span>
                 <span className="text-blue-100 font-bold text-[8px] md:text-xs uppercase tracking-wider">
                   {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
                 </span>
              </div>
              
              {/* Middle: Overlapping Item Thumbnails */}
              <div className="flex items-center flex-1 justify-center mr-2 md:mr-4">
                {cart.slice(0, 3).map((item, idx) => (
                  <div 
                    key={item._id || item.id || idx} 
                    className={`w-6 h-6 md:w-9 md:h-9 bg-white rounded-md border-2 border-[#0b5cff] shadow-sm flex items-center justify-center overflow-hidden z-[${30 - idx * 10}] ${idx !== 0 ? '-ml-2 md:-ml-3' : ''}`}
                  >
                     <img 
                       src={item.imagePath?.startsWith('http') ? item.imagePath : getImgSrc(item.imagePath)} 
                       alt={item.title} 
                       className="w-full h-full object-contain p-0.5"
                       onError={(e) => e.target.src='https://via.placeholder.com/40'} 
                     />
                  </div>
                ))}
                {/* Agar 3 se jyada items hain toh +1, +2 dikhayega */}
                {cart.length > 3 && (
                  <div className="w-6 h-6 md:w-9 md:h-9 bg-blue-900 rounded-md border-2 border-[#0b5cff] flex items-center justify-center text-white text-[8px] md:text-[10px] font-black z-0 -ml-2 md:-ml-3 shadow-sm">
                    +{cart.length - 3}
                  </div>
                )}
              </div>
              
              {/* Right Side: Chevron Arrow */}
              <div className="flex items-center justify-center text-white">
                <svg className="w-3.5 h-3.5 md:w-5 md:h-5 transform transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" />
                </svg>
              </div>

            </div>
          </div>
        </>
      )}

    </div>
  );
}


function HelpView({ setView, user: userProp }) {
  const SUPPORT_EMAIL = 'satyamsingh843484@gmail.com';
  const SUPPORT_PHONE = '+918434849565';
  const WHATSAPP_NUMBER = '918434849565';

  const getStoredUser = () => {
    if (userProp) return userProp;
    try {
      const raw =
        localStorage.getItem('zippy_user') ||
        localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const currentUser = getStoredUser();

  const QUICK_ISSUES = [
    {
      id: 'delayed',
      title: 'Order Delayed',
      sub: 'Late delivery',
      cat: 'Order & Delivery',
      msg: 'My order is delayed beyond the estimated delivery time.',
    },
    {
      id: 'missing',
      title: 'Missing Item',
      sub: 'Damaged or wrong',
      cat: 'Missing / Damaged Item',
      msg: 'An item was missing or damaged in my delivery.',
    },
    {
      id: 'refund',
      title: 'Refund Status',
      sub: 'Payment & wallet',
      cat: 'Payment & Refund',
      msg: 'I need an update on my pending refund.',
    },
    {
      id: 'seller',
      title: 'Seller Help',
      sub: 'Partner account',
      cat: 'Seller Account',
      msg: 'I need assistance with my Zippy seller account.',
    },
  ];

  const CATEGORIES = [
    'Order & Delivery',
    'Missing / Damaged Item',
    'Payment & Refund',
    'Seller Account',
    'App Bug / Other',
  ];

  const PRIORITIES = ['Normal', 'High', 'Urgent'];

  const SLA_MAP = {
    Urgent: {
      label: 'Urgent · Priority Queue',
      cls: 'bg-[#fff1f2] text-[#e11d48] border-[#fecdd3]',
    },
    High: {
      label: 'High · Fast Track',
      cls: 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]',
    },
    Normal: {
      label: 'Normal · Standard',
      cls: 'bg-[#eff6ff] text-[#0b5cff] border-[#bfdbfe]',
    },
  };

  const FAQS = [
    {
      q: 'How fast does Zippy deliver orders?',
      a: 'Most hyper-local orders are packed and delivered within 10 to 20 minutes depending on your distance from the partner store.',
    },
    {
      q: 'What if an item is missing or damaged?',
      a: 'Raise a ticket under "Missing / Damaged Item" with your Order ID or tap WhatsApp Support. We process instant replacements or refunds within 10 minutes.',
    },
    {
      q: 'How do I cancel an active order?',
      a: 'Orders can be cancelled before the seller starts packing. You can cancel directly from Account → My Orders for an instant Zippy Wallet refund.',
    },
    {
      q: 'How long does Seller Account verification take?',
      a: 'Our Admin team reviews new seller applications within 24 hours. If your application was rejected, you can re-apply after the cooldown period.',
    },
    {
      q: 'How will I receive my refund?',
      a: 'Wallet refunds are credited instantly. Refunds to your original UPI or card take 2 to 5 business days depending on your bank.',
    },
  ];

  const [activeTab, setActiveTab] = useState('ticket');
  const [ticketFilter, setTicketFilter] = useState('ALL');
  const [copiedField, setCopiedField] = useState(null);
  const [toast, setToast] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [faqSearch, setFaqSearch] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);

  const [ticketForm, setTicketForm] = useState({
    name: currentUser?.name || '',
    contact: currentUser?.phone || currentUser?.email || '',
    orderId: '',
    category: 'Order & Delivery',
    priority: 'Normal',
    message: '',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  };

  const formatTicketDate = (dateVal) => {
    if (!dateVal) return 'Just now';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleString([], {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const fetchMyTickets = async () => {
    const uid = String(currentUser?._id || currentUser?.id || '').trim();
    const uContact = String(
      currentUser?.phone || currentUser?.email || ticketForm.contact || ''
    ).trim();

    if (!uid && !uContact) {
      setLoadingTickets(false);
      return;
    }

    setLoadingTickets(true);
    try {
      const query = uContact ? `?contact=${encodeURIComponent(uContact)}` : '';
      const res = await fetch(
        `${API_URL}/tickets/user/${encodeURIComponent(uid || 'guest')}${query}`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setTickets(data);
          localStorage.setItem('zippy_support_tickets', JSON.stringify(data));
          return;
        }
      }

      const cached = localStorage.getItem('zippy_support_tickets');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) setTickets(parsed);
      }
    } catch {
      try {
        const cached = localStorage.getItem('zippy_support_tickets');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) setTickets(parsed);
        }
      } catch {}
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    fetchMyTickets();
  }, [currentUser?._id, currentUser?.id, currentUser?.email]);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    const uid = String(currentUser._id || currentUser.id || '').trim();
    const uEmail = String(currentUser.email || '').trim().toLowerCase();

    fetch(
      `${API_URL}/orders/user/${encodeURIComponent(uid)}?email=${encodeURIComponent(uEmail)}`
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setRecentOrders(data.slice(0, 5));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [currentUser?._id, currentUser?.id, currentUser?.email]);

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(key);
    showToast('Copied to clipboard', 'success');
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleQuickIssue = (category, starterText) => {
    const presetMessages = QUICK_ISSUES.map((i) => i.msg);
    setTicketForm((prev) => ({
      ...prev,
      category,
      message:
        !prev.message || presetMessages.includes(prev.message)
          ? starterText
          : prev.message,
    }));
    setActiveTab('ticket');
    document
      .getElementById('zippy-support-workspace')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    if (
      !ticketForm.name.trim() ||
      !ticketForm.contact.trim() ||
      !ticketForm.message.trim()
    ) {
      showToast('Please fill in Name, Contact, and Issue description', 'error');
      return;
    }

    setSubmittingTicket(true);
    try {
      const res = await fetch(`${API_URL}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: String(currentUser?._id || currentUser?.id || '').trim(),
          name: ticketForm.name.trim(),
          contact: ticketForm.contact.trim(),
          orderId: ticketForm.orderId.trim(),
          category: ticketForm.category,
          priority: ticketForm.priority,
          message: ticketForm.message.trim(),
          source: 'WEB',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.message || 'Could not submit ticket', 'error');
        return;
      }

      const updated = [data, ...tickets];
      setTickets(updated);
      localStorage.setItem('zippy_support_tickets', JSON.stringify(updated));

      setTicketForm({
        name: currentUser?.name || '',
        contact: currentUser?.phone || currentUser?.email || '',
        orderId: '',
        category: 'Order & Delivery',
        priority: 'Normal',
        message: '',
      });

      showToast(`Ticket #${data.id || data.ticketId} created`, 'success');
      setActiveTab('history');
    } catch {
      showToast('Unable to reach Zippy Support right now', 'error');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const toggleTicketStatus = async (ticket) => {
    const id = ticket.id || ticket.ticketId || ticket._id;
    const isResolved = String(ticket.status || '').toUpperCase() === 'RESOLVED';
    const nextStatus = isResolved ? 'OPEN' : 'RESOLVED';

    try {
      const res = await fetch(`${API_URL}/tickets/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      const updatedTicket = await res.json();
      const updated = tickets.map((t) =>
        (t.id || t.ticketId || t._id) === id ? updatedTicket : t
      );
      setTickets(updated);
      localStorage.setItem('zippy_support_tickets', JSON.stringify(updated));
      showToast('Ticket status updated', 'success');
    } catch {
      showToast('Could not update ticket status', 'error');
    }
  };

  const deleteTicket = async (ticket) => {
    const id = ticket.id || ticket.ticketId || ticket._id;
    if (!window.confirm(`Remove ticket #${id} from your support history?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/tickets/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      const updated = tickets.filter(
        (t) => (t.id || t.ticketId || t._id) !== id
      );
      setTickets(updated);
      localStorage.setItem('zippy_support_tickets', JSON.stringify(updated));
      showToast('Ticket removed', 'success');
    } catch {
      showToast('Could not delete ticket right now', 'error');
    }
  };

  const buildWhatsAppLink = (ticket) => {
    const tid = ticket?.id || ticket?.ticketId;
    const text = ticket
      ? `Hi Zippy Support, regarding Ticket #${tid} (${ticket.category}${
          ticket.orderId ? ` | Order: ${ticket.orderId}` : ''
        }): ${ticket.message}`
      : 'Hi Zippy Support, I need help with my Zippy account/order.';
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const buildEmailLink = (ticket) => {
    const tid = ticket?.id || ticket?.ticketId;
    const subject = ticket
      ? `Zippy Support Ticket #${tid} - ${ticket.category}`
      : 'Zippy Support Request';
    const body = ticket
      ? `Ticket ID: ${tid}\nName: ${ticket.name}\nContact: ${ticket.contact}\nOrder ID: ${
          ticket.orderId || 'N/A'
        }\nPriority: ${ticket.priority}\n\nIssue:\n${ticket.message}`
      : 'Hi Zippy Team,\n\nI need assistance with...';
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  const renderQuickIcon = (id) => {
    if (id === 'delayed') {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="5.5" cy="17.5" r="3.5" />
          <circle cx="18.5" cy="17.5" r="3.5" />
          <path d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
        </svg>
      );
    }
    if (id === 'missing') {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
          <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
        </svg>
      );
    }
    if (id === 'refund') {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="6" width="20" height="14" rx="3" />
          <path d="M16 13h4v-2h-4a1 1 0 000 2zM6 6V5a2 2 0 012-2h9" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l1.5-5h15L21 9" />
        <path d="M3 9a2.25 2.25 0 004.5 0 2.25 2.25 0 004.5 0 2.25 2.25 0 004.5 0 2.25 2.25 0 004.5 0" />
        <path d="M5 11v9a1 1 0 001 1h12a1 1 0 001-1v-9" />
        <path d="M9 21v-6h6v6" />
      </svg>
    );
  };

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(faqSearch.trim().toLowerCase()) ||
      f.a.toLowerCase().includes(faqSearch.trim().toLowerCase())
  );

  const openTicketCount = tickets.filter(
    (t) => String(t.status || 'OPEN').toUpperCase() !== 'RESOLVED'
  ).length;
  const resolvedTicketCount = tickets.length - openTicketCount;

  const filteredTickets = tickets.filter((t) => {
    const s = String(t.status || 'OPEN').toUpperCase();
    if (ticketFilter === 'ALL') return true;
    if (ticketFilter === 'OPEN') return s !== 'RESOLVED';
    return s === 'RESOLVED';
  });

  const currentSla = SLA_MAP[ticketForm.priority] || SLA_MAP.Normal;

  return (
    <div className="min-h-screen bg-[#f4f7fc] pb-20 relative">
      {toast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-[120] flex items-center gap-2 bg-white border px-4 py-2.5 rounded-full shadow-xl text-xs font-extrabold whitespace-nowrap ${
            toast.type === 'success'
              ? 'border-[#a7f3d0] text-[#065f46]'
              : 'border-[#fecdd3] text-[#be123c]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              toast.type === 'success' ? 'bg-[#059669]' : 'bg-[#e11d48]'
            }`}
          />
          {toast.message}
        </div>
      )}

      <div className="relative overflow-hidden bg-gradient-to-br from-[#0b5cff] via-[#1d4ed8] to-[#0f172a] pb-14">
        <div className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-white/5" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <button
              type="button"
              onClick={() => setView('home')}
              aria-label="Go back"
              className="w-10 h-10 rounded-full bg-white text-[#0f172a] flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition cursor-pointer shrink-0"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <h1 className="text-base sm:text-lg font-black text-white tracking-tight">
              Help &amp; Support
            </h1>

            <button
              type="button"
              onClick={() => {
                setActiveTab('history');
                fetchMyTickets();
                document
                  .getElementById('zippy-support-workspace')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label="My tickets"
              className="relative w-10 h-10 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center hover:bg-white/25 transition cursor-pointer shrink-0"
            >
              <svg className="w-5 h-5 -rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              {openTicketCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ef4444] border-2 border-white text-[9.5px] font-black text-white flex items-center justify-center">
                  {openTicketCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pt-1">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
                How can we help you today?
              </h2>
              <p className="text-xs sm:text-sm font-medium text-[#dbeafe] mt-1.5 leading-relaxed">
                Raise a tracked ticket, check instant answers, or reach our team directly.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex gap-2.5 w-full md:w-auto shrink-0">
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="h-11 px-5 rounded-[14px] bg-white text-[#0f172a] hover:bg-blue-50 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.36 11.36 0 003.58.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.36 11.36 0 00.57 3.58 1 1 0 01-.25 1.01l-2.2 2.2z" />
                </svg>
                Call Helpline
              </a>
              <a
                href={buildWhatsAppLink(null)}
                target="_blank"
                rel="noreferrer"
                className="h-11 px-5 rounded-[14px] bg-[#10b981] hover:bg-[#059669] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 004.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.08c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.32.02.52-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.14.15-.3.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.08.12.08.7-.16 1.38z" />
                </svg>
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 -mt-6 rounded-t-[28px] bg-[#f4f7fc] pt-5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
          <div>
            <p className="text-[10.5px] font-black text-[#94a3b8] uppercase tracking-[0.09em] px-0.5 mb-2.5">
              COMMON TOPICS
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {QUICK_ISSUES.map((item) => {
                const selected =
                  ticketForm.category === item.cat && activeTab === 'ticket';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleQuickIssue(item.cat, item.msg)}
                    className={`text-left rounded-[20px] p-3.5 sm:p-4 border transition cursor-pointer ${
                      selected
                        ? 'bg-[#f8faff] border-[#0b5cff] ring-1 ring-[#0b5cff]'
                        : 'bg-white border-slate-200/90 hover:border-[#0b5cff]/50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition ${
                        selected
                          ? 'bg-[#0b5cff] text-white'
                          : 'bg-[#eef4ff] text-[#0b5cff]'
                      }`}
                    >
                      {renderQuickIcon(item.id)}
                    </div>
                    <p className="text-[13.5px] font-black text-[#0f172a] leading-snug">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-semibold text-[#64748b] mt-0.5">
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id="zippy-support-workspace"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            <div className="lg:col-span-8 bg-white rounded-[24px] border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="p-2 bg-[#f8fafc] border-b border-[#f1f5f9] grid grid-cols-3 gap-1.5">
                {[
                  { id: 'ticket', label: 'New Ticket', count: null },
                  { id: 'history', label: 'My Tickets', count: openTicketCount },
                  { id: 'faq', label: 'FAQs', count: null },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        if (tab.id === 'history') fetchMyTickets();
                      }}
                      className={`py-2.5 px-3 rounded-[13px] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-[#0f172a] text-white'
                          : 'text-[#475569] hover:bg-slate-200/60'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== null && tab.count > 0 && (
                        <span
                          className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-[#dbeafe] text-[#0b5cff]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {activeTab === 'ticket' && (
                <form onSubmit={handleTicketSubmit} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-[15.5px] font-black text-[#0f172a]">
                        Raise a Support Ticket
                      </h3>
                      <p className="text-[11.5px] font-semibold text-[#64748b] mt-0.5">
                        Tracked with instant WhatsApp &amp; Email escalation.
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${currentSla.cls}`}
                    >
                      {currentSla.label}
                    </span>
                  </div>

                  {recentOrders.length > 0 && (
                    <div className="mb-3.5">
                      <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em] mb-1.5">
                        SELECT RECENT ORDER (OPTIONAL)
                      </p>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {recentOrders.map((ord) => {
                          const oid = String(ord._id || ord.id || '');
                          const tag = `#${oid.slice(-6).toUpperCase()}`;
                          const isSelected = ticketForm.orderId === tag;
                          const amt = Math.round(
                            Number(ord.totalAmount || 0) +
                              Number(ord.deliveryFee || 0)
                          );
                          return (
                            <button
                              key={oid}
                              type="button"
                              onClick={() =>
                                setTicketForm((prev) => ({
                                  ...prev,
                                  orderId: isSelected ? '' : tag,
                                }))
                              }
                              className={`flex items-center gap-1.5 px-3 py-2 rounded-[11px] border text-xs shrink-0 transition cursor-pointer ${
                                isSelected
                                  ? 'bg-[#0b5cff] border-[#0b5cff] text-white'
                                  : 'bg-[#f8fafc] border-[#e2e8f0] text-[#0f172a] hover:border-[#0b5cff]/50'
                              }`}
                            >
                              <span className="font-black">{tag}</span>
                              <span
                                className={`font-bold ${
                                  isSelected ? 'text-[#dbeafe]' : 'text-[#64748b]'
                                }`}
                              >
                                ₹{amt}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em] mb-1.5">
                        YOUR NAME
                      </label>
                      <input
                        type="text"
                        required
                        value={ticketForm.name}
                        onChange={(e) =>
                          setTicketForm({ ...ticketForm, name: e.target.value })
                        }
                        placeholder="e.g. Satyam Kumar"
                        className="w-full h-[45px] bg-[#f8fafc] border border-[#e2e8f0] rounded-[13px] px-3.5 text-[13px] font-bold text-[#0f172a] placeholder-[#94a3b8] focus:bg-white focus:border-[#0b5cff] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em] mb-1.5">
                        PHONE OR EMAIL
                      </label>
                      <input
                        type="text"
                        required
                        value={ticketForm.contact}
                        onChange={(e) =>
                          setTicketForm({
                            ...ticketForm,
                            contact: e.target.value,
                          })
                        }
                        placeholder="+91 9876543210"
                        className="w-full h-[45px] bg-[#f8fafc] border border-[#e2e8f0] rounded-[13px] px-3.5 text-[13px] font-bold text-[#0f172a] placeholder-[#94a3b8] focus:bg-white focus:border-[#0b5cff] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em] mb-1.5">
                      CATEGORY
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => {
                        const active = ticketForm.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setTicketForm({ ...ticketForm, category: cat })
                            }
                            className={`px-3 py-2 rounded-[11px] text-[11.5px] font-extrabold border transition cursor-pointer ${
                              active
                                ? 'bg-[#0b5cff] border-[#0b5cff] text-white'
                                : 'bg-[#f8fafc] border-[#e2e8f0] text-[#334155] hover:border-[#0b5cff]/50'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em] mb-1.5">
                        PRIORITY
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {PRIORITIES.map((p) => {
                          const active = ticketForm.priority === p;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() =>
                                setTicketForm({ ...ticketForm, priority: p })
                              }
                              className={`h-[45px] rounded-[11px] text-xs font-extrabold border transition cursor-pointer ${
                                active
                                  ? 'bg-[#0f172a] border-[#0f172a] text-white'
                                  : 'bg-[#f8fafc] border-[#e2e8f0] text-[#475569] hover:border-slate-300'
                              }`}
                            >
                              {p}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em] mb-1.5">
                        ORDER ID (OPTIONAL)
                      </label>
                      <input
                        type="text"
                        value={ticketForm.orderId}
                        onChange={(e) =>
                          setTicketForm({
                            ...ticketForm,
                            orderId: e.target.value,
                          })
                        }
                        placeholder="#A1B2C3"
                        className="w-full h-[45px] bg-[#f8fafc] border border-[#e2e8f0] rounded-[13px] px-3.5 text-[13px] font-bold text-[#0f172a] placeholder-[#94a3b8] focus:bg-white focus:border-[#0b5cff] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.07em]">
                        DESCRIBE YOUR ISSUE
                      </label>
                      <span className="text-[10px] font-bold text-[#94a3b8]">
                        {ticketForm.message.length}/400
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      maxLength={400}
                      required
                      value={ticketForm.message}
                      onChange={(e) =>
                        setTicketForm({
                          ...ticketForm,
                          message: e.target.value,
                        })
                      }
                      placeholder="Tell us what happened so we can resolve it quickly..."
                      className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-[13px] p-3.5 text-[13px] font-bold text-[#0f172a] placeholder-[#94a3b8] focus:bg-white focus:border-[#0b5cff] focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingTicket}
                    className={`w-full h-[50px] rounded-[15px] bg-[#0b5cff] hover:bg-[#1d4ed8] text-white text-sm font-black flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition cursor-pointer ${
                      submittingTicket ? 'opacity-65 cursor-not-allowed' : ''
                    }`}
                  >
                    <span>
                      {submittingTicket
                        ? 'Submitting Ticket...'
                        : 'Submit Support Ticket'}
                    </span>
                    {!submittingTicket && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    )}
                  </button>
                </form>
              )}

              {activeTab === 'history' && (
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2 mb-3.5">
                    <div>
                      <h3 className="text-[15.5px] font-black text-[#0f172a]">
                        Your Support Tickets
                      </h3>
                      <p className="text-[11.5px] font-semibold text-[#64748b] mt-0.5">
                        {tickets.length} total · {openTicketCount} open
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={fetchMyTickets}
                        className="text-xs font-extrabold text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                      >
                        Refresh
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('ticket')}
                        className="text-xs font-black text-[#0b5cff] hover:underline cursor-pointer"
                      >
                        + New Ticket
                      </button>
                    </div>
                  </div>

                  {tickets.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {[
                        { key: 'ALL', label: `All (${tickets.length})` },
                        { key: 'OPEN', label: `Open (${openTicketCount})` },
                        {
                          key: 'RESOLVED',
                          label: `Resolved (${resolvedTicketCount})`,
                        },
                      ].map((f) => {
                        const active = ticketFilter === f.key;
                        return (
                          <button
                            key={f.key}
                            type="button"
                            onClick={() => setTicketFilter(f.key)}
                            className={`px-3 py-1.5 rounded-full text-[11.5px] font-extrabold transition cursor-pointer ${
                              active
                                ? 'bg-[#0b5cff] text-white'
                                : 'bg-[#f1f5f9] text-[#475569] hover:bg-slate-200'
                            }`}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {loadingTickets ? (
                    <div className="py-12 text-center text-xs font-extrabold text-[#94a3b8]">
                      Loading your tickets...
                    </div>
                  ) : filteredTickets.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-10 px-4">
                      <div className="w-14 h-14 rounded-[18px] bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center mb-3">
                        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                      </div>
                      <h4 className="text-[15px] font-black text-[#0f172a]">
                        {tickets.length === 0
                          ? 'No tickets raised yet'
                          : `No ${ticketFilter.toLowerCase()} tickets`}
                      </h4>
                      <p className="text-xs font-semibold text-[#64748b] mt-1 max-w-xs leading-relaxed">
                        Create a ticket anytime you need help with an order, refund, or account.
                      </p>
                      {tickets.length === 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('ticket')}
                          className="mt-4 px-5 py-2.5 rounded-xl bg-[#0b5cff] text-white text-xs font-black cursor-pointer hover:bg-[#1d4ed8] transition"
                        >
                          Raise First Ticket
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredTickets.map((t) => {
                        const tid = t.id || t.ticketId || t._id;
                        const statusUpper = String(t.status || 'OPEN').toUpperCase();
                        const isResolved = statusUpper === 'RESOLVED';
                        const statusCls = isResolved
                          ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#047857]'
                          : statusUpper === 'IN_PROGRESS'
                          ? 'bg-[#eff6ff] border-[#bfdbfe] text-[#0b5cff]'
                          : 'bg-[#fffbeb] border-[#fde68a] text-[#b45309]';

                        return (
                          <div
                            key={tid}
                            className="bg-[#fafcff] rounded-[18px] p-4 border border-[#e2e8f0]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="bg-[#eef4ff] text-[#0b5cff] text-[10.5px] font-black px-2 py-0.5 rounded-lg shrink-0">
                                  #{tid}
                                </span>
                                <span className="text-[12.5px] font-black text-[#1e293b] truncate">
                                  {t.category}
                                </span>
                              </div>
                              <span
                                className={`text-[9.5px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${statusCls}`}
                              >
                                {statusUpper.replace('_', ' ')}
                              </span>
                            </div>

                            <p className="text-[12.5px] font-semibold text-[#334155] mt-2.5 leading-relaxed">
                              {t.message}
                            </p>

                            <p className="text-[10.5px] font-bold text-[#94a3b8] mt-2">
                              {formatTicketDate(t.createdAt)}
                              {t.orderId ? ` · Order ${t.orderId}` : ''} ·{' '}
                              {t.priority || 'Normal'}
                            </p>

                            {t.adminReply && (
                              <div className="mt-3 bg-[#eef4ff] border border-[#bfdbfe] rounded-xl p-3">
                                <p className="text-[10px] font-black text-[#0b5cff] uppercase tracking-wider mb-1">
                                  ZIPPY SUPPORT REPLY
                                </p>
                                <p className="text-xs font-semibold text-[#1e293b] leading-relaxed">
                                  {t.adminReply}
                                </p>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[#e2e8f0]">
                              <a
                                href={buildWhatsAppLink(t)}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 rounded-[9px] bg-[#ecfdf5] text-[#047857] text-[11px] font-black hover:bg-emerald-100 transition"
                              >
                                WhatsApp
                              </a>
                              <a
                                href={buildEmailLink(t)}
                                className="px-3 py-1.5 rounded-[9px] bg-[#eff6ff] text-[#0b5cff] text-[11px] font-black hover:bg-blue-100 transition"
                              >
                                Email
                              </a>
                              <button
                                type="button"
                                onClick={() => toggleTicketStatus(t)}
                                className="px-3 py-1.5 rounded-[9px] bg-[#f1f5f9] text-[#334155] text-[11px] font-black hover:bg-slate-200 transition cursor-pointer"
                              >
                                {isResolved ? 'Reopen' : 'Mark Resolved'}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTicket(t)}
                                className="px-3 py-1.5 rounded-[9px] bg-[#fff1f2] text-[#e11d48] text-[11px] font-black hover:bg-rose-100 transition cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'faq' && (
                <div className="p-4 sm:p-5">
                  <div className="flex items-center gap-2 h-11 bg-[#f8fafc] border border-[#e2e8f0] rounded-[13px] px-3">
                    <svg className="w-4 h-4 text-[#94a3b8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
                    </svg>
                    <input
                      type="text"
                      value={faqSearch}
                      onChange={(e) => setFaqSearch(e.target.value)}
                      placeholder="Search FAQs (delivery, refund, seller...)"
                      className="flex-1 bg-transparent text-[13px] font-semibold text-[#0f172a] placeholder-[#94a3b8] focus:outline-none"
                    />
                    {faqSearch.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFaqSearch('')}
                        className="text-[#94a3b8] hover:text-[#475569] text-xs font-black cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {filteredFaqs.length === 0 ? (
                    <p className="text-xs font-bold text-[#94a3b8] text-center py-8">
                      No matching questions found. Try raising a support ticket instead.
                    </p>
                  ) : (
                    <div className="space-y-2.5 mt-3">
                      {filteredFaqs.map((faq, idx) => {
                        const isOpen = openFaq === idx;
                        return (
                          <div
                            key={faq.q}
                            className="bg-[#f8fafc] rounded-[15px] p-3.5 border border-[#e2e8f0]"
                          >
                            <button
                              type="button"
                              onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                              <span className="text-[13px] font-extrabold text-[#0f172a]">
                                {faq.q}
                              </span>
                              <span
                                className={`w-6 h-6 rounded-lg flex items-center justify-center text-sm font-black shrink-0 transition ${
                                  isOpen
                                    ? 'bg-[#0b5cff] text-white'
                                    : 'bg-[#e2e8f0] text-[#475569]'
                                }`}
                              >
                                {isOpen ? '−' : '+'}
                              </span>
                            </button>
                            {isOpen && (
                              <p className="text-[12.5px] font-medium text-[#475569] mt-2.5 leading-relaxed">
                                {faq.a}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('ticket')}
                    className="w-full mt-3.5 flex items-center justify-between gap-3 bg-[#eef4ff] border border-[#bfdbfe] rounded-2xl p-3.5 text-left hover:bg-blue-100/70 transition cursor-pointer"
                  >
                    <div>
                      <p className="text-[13.5px] font-black text-[#0f172a]">
                        Still need help?
                      </p>
                      <p className="text-[11.5px] font-semibold text-[#475569] mt-0.5">
                        Raise a ticket and our support team will assist you directly.
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#0b5cff] text-white flex items-center justify-center shrink-0 font-black">
                      →
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-3">
                <p className="text-[10.5px] font-black text-[#94a3b8] uppercase tracking-[0.09em]">
                  DIRECT CHANNELS
                </p>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[13px] bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold text-[#64748b]">Email Support</p>
                    <a
                      href={`mailto:${SUPPORT_EMAIL}`}
                      className="block text-[13px] font-black text-[#0f172a] hover:text-[#0b5cff] truncate"
                    >
                      {SUPPORT_EMAIL}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(SUPPORT_EMAIL, 'email')}
                    className="px-2.5 h-8 rounded-full bg-[#eef4ff] text-[#0b5cff] text-[10.5px] font-black cursor-pointer shrink-0"
                  >
                    {copiedField === 'email' ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="h-px bg-[#f1f5f9]" />

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[13px] bg-[#ecfdf5] text-[#059669] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold text-[#64748b]">Helpline Number</p>
                    <a
                      href={`tel:${SUPPORT_PHONE}`}
                      className="block text-[13.5px] font-black text-[#0f172a] hover:text-[#059669]"
                    >
                      +91 8434849565
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('+91 8434849565', 'phone')}
                    className="px-2.5 h-8 rounded-full bg-[#ecfdf5] text-[#059669] text-[10.5px] font-black cursor-pointer shrink-0"
                  >
                    {copiedField === 'phone' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-3">
                <p className="text-[10.5px] font-black text-[#94a3b8] uppercase tracking-[0.09em]">
                  ZIPPY CARE PROMISE
                </p>

                {[
                  {
                    bg: 'bg-[#ecfdf5] text-[#059669]',
                    text: 'Fast priority response for active delivery issues',
                    icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                    ),
                  },
                  {
                    bg: 'bg-[#eef4ff] text-[#0b5cff]',
                    text: 'Instant replacement or wallet refund for damaged items',
                    icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M15 9.5A4 4 0 008.5 11M9 14.5A4 4 0 0015.5 13" />
                      </svg>
                    ),
                  },
                  {
                    bg: 'bg-[#fffbeb] text-[#d97706]',
                    text: 'Direct escalation to the Zippy Operations Team',
                    icon: (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                    ),
                  },
                ].map((p) => (
                  <div key={p.text} className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${p.bg}`}
                    >
                      {p.icon}
                    </div>
                    <p className="text-[12.5px] font-bold text-[#334155] leading-snug">
                      {p.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   PRODUCT DETAIL — PREMIUM EDITION
========================================= */
function ProductDetailView({
  product,
  addToCart,
  cart = [],
  removeFromCart,
  setView,
  onOpenCart,
  wishlist = [],
  toggleWishlist,
  getProductRating,
  syncProductRating,
  location,
  setIsChangingLocation,
  addresses,
  selectedAddress,
  onSelectAddress,
  onOpenAddressModal,
}) {
  const productId = product ? (product._id || product.id) : 'none';
  const reviewsKey = `zippy_reviews_${productId}`;
  const qaKey = `zippy_qa_${productId}`;
  const recentlyViewedKey = 'zippy_recently_viewed';
  const notifyKey = 'zippy_notify_products';

  const DEFAULT_QA = [
    { id: 'qa-1', question: 'Is this product freshly stocked with a long expiry date?', answer: 'Yes, all items are sourced daily from verified Zippy partner hubs and checked for freshness before dispatch.', by: 'Zippy Quality Team' },
    { id: 'qa-2', question: 'What if the packaging is damaged on arrival?', answer: 'You can raise an instant replacement or full refund request from Zippy Support within 24 hours of delivery.', by: 'Zippy Support' },
  ];

  const savedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('zippy_user') || '{}') || {};
    } catch {
      return {};
    }
  })();
  const savedUserName = savedUser?.name || '';
  const savedUserId = savedUser?._id || savedUser?.id || '';

  const readSavedAddresses = () => {
    if (Array.isArray(addresses) && addresses.length > 0) return addresses;
    const keys = ['zippy_addresses', 'savedAddresses', 'zippy_saved_addresses'];
    for (const k of keys) {
      try {
        const parsed = JSON.parse(localStorage.getItem(k) || 'null');
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    try {
      const u = JSON.parse(localStorage.getItem('zippy_user') || '{}');
      if (Array.isArray(u?.addresses) && u.addresses.length > 0) return u.addresses;
    } catch {}
    return [];
  };

  const readInitialSelectedAddress = () => {
    if (selectedAddress) return selectedAddress;
    try {
      const saved = JSON.parse(localStorage.getItem('zippy_selected_address') || 'null');
      if (saved) return saved;
    } catch {}
    const list = readSavedAddresses();
    return list[0] || null;
  };

  const [allProducts, setAllProducts] = useState([]);
  const [liveCoupons, setLiveCoupons] = useState([]);
  const [buyTogetherItems, setBuyTogetherItems] = useState([]);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [bundleSelected, setBundleSelected] = useState({});
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [qaList, setQaList] = useState(DEFAULT_QA);
  const [activeInfoTab, setActiveInfoTab] = useState('specs');
  const [starFilter, setStarFilter] = useState('ALL');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: savedUserName, rating: 5, title: '', comment: '' });
  const [helpfulVotes, setHelpfulVotes] = useState({});
  const [copiedCode, setCopiedCode] = useState(null);
  const [newQuestion, setNewQuestion] = useState('');
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [savedAddressList, setSavedAddressList] = useState(readSavedAddresses);
  const [activeAddress, setActiveAddress] = useState(readInitialSelectedAddress);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isNotified, setIsNotified] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!isZoomOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsZoomOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomOpen]);

  const shuffleArray = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  useEffect(() => {
    if (Array.isArray(addresses) && addresses.length > 0) {
      setSavedAddressList(addresses);
    }
  }, [addresses]);

  useEffect(() => {
    if (selectedAddress) {
      setActiveAddress(selectedAddress);
    }
  }, [selectedAddress]);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/products/all`)
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (!active) return;
        setAllProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setAllProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const query = savedUserId ? `?userId=${encodeURIComponent(savedUserId)}` : '';
    fetch(`${API_URL}/coupons${query}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        setLiveCoupons(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setLiveCoupons([]);
      });
    return () => {
      active = false;
    };
  }, [savedUserId, productId]);

  useEffect(() => {
    if (!productId || productId === 'none') return;
    const others = allProducts.filter(p => (p._id || p.id) !== productId);
    const inStockOthers = others.filter(p => p.inStock !== false);
    const bundleSource = inStockOthers.length >= 3 ? inStockOthers : others;
    const shuffledForBundle = shuffleArray(bundleSource);
    const bundleSlice = shuffledForBundle.slice(0, 3);
    const bundleIds = new Set(bundleSlice.map(p => p._id || p.id));
    const remaining = others.filter(p => !bundleIds.has(p._id || p.id));
    const suggestedPool = remaining.length >= 4 ? shuffleArray(remaining) : shuffleArray(others);

    setBuyTogetherItems(bundleSlice);
    setSuggestedProducts(suggestedPool.slice(0, 6));
    setBundleSelected({});
  }, [allProducts, productId]);

  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
    try {
      const savedRecent = JSON.parse(localStorage.getItem(recentlyViewedKey) || '[]');
      const filtered = savedRecent.filter(id => id !== productId);
      localStorage.setItem(recentlyViewedKey, JSON.stringify([productId, ...filtered].slice(0, 6)));

      const savedQa = JSON.parse(localStorage.getItem(qaKey) || 'null');
      setQaList(Array.isArray(savedQa) && savedQa.length > 0 ? savedQa : DEFAULT_QA);

      const notifiedIds = JSON.parse(localStorage.getItem(notifyKey) || '[]');
      setIsNotified(Array.isArray(notifiedIds) && notifiedIds.includes(productId));
    } catch {}
  }, [productId]);

  useEffect(() => {
    if (!productId || productId === 'none') return;
    let active = true;
    setLoadingReviews(true);

    fetch(`${API_URL}/products/${productId}/reviews`)
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setReviews(list);
        localStorage.setItem(reviewsKey, JSON.stringify(list));
      })
      .catch(() => {
        if (!active) return;
        try {
          const local = JSON.parse(localStorage.getItem(reviewsKey) || '[]');
          setReviews(Array.isArray(local) ? local : []);
        } catch {
          setReviews([]);
        }
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!loadingReviews && productId && productId !== 'none') {
      syncProductRating?.(productId, reviews);
    }
  }, [reviews, loadingReviews, productId]);

  if (!product) return null;

  const liveProduct = allProducts.find(p => (p._id || p.id) === productId) || product;
  const availableStock =
  liveProduct.inStock === false
    ? 0
    : Math.max(0, Math.round(Number(liveProduct.stock ?? 25)));
const isOutOfStock = liveProduct.inStock === false || availableStock <= 0;
const isLowStock = !isOutOfStock && availableStock <= 5;
  const isWishlisted = wishlist.includes(productId);

  const resolveImg = (path) =>
    path?.startsWith('http') ? path : `${API_URL.replace('/api', '')}/uploads/${path}`;

  const mainImgSrc = resolveImg(liveProduct.imagePath);

  // Ready for backend extra images later (supports product.extraImages or product.images)
  const rawExtras = Array.isArray(liveProduct.extraImages)
    ? liveProduct.extraImages
    : Array.isArray(liveProduct.images)
    ? liveProduct.images.filter(img => img && img !== liveProduct.imagePath)
    : [];

  const gallerySlots = [
    mainImgSrc,
    rawExtras[0] ? resolveImg(rawExtras[0]) : null,
    rawExtras[1] ? resolveImg(rawExtras[1]) : null,
    rawExtras[2] ? resolveImg(rawExtras[2]) : null,
    rawExtras[3] ? resolveImg(rawExtras[3]) : null,
  ];

  const activeImgSrc = gallerySlots[activeImageIndex] || mainImgSrc;

  const toggleBundleItem = (item) => {
    if (item.inStock === false) return;
    const id = item._id || item.id;
    setBundleSelected(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedBundleItems = buyTogetherItems.filter(
    item => item.inStock !== false && Boolean(bundleSelected[item._id || item.id])
  );
  const bundleTotal = selectedBundleItems.reduce((sum, item) => sum + Number(item.price || 0), 0);

  const handleAddBundle = () => {
    if (selectedBundleItems.length === 0) return;
    selectedBundleItems.forEach(item => addToCart(item));
    setBundleSelected({});
    showToast(`Added ${selectedBundleItems.length} item${selectedBundleItems.length > 1 ? 's' : ''} to cart`);
  };

  const cartItem = cart.find(item => (item._id || item.id) === productId);
  const currentQty = cartItem ? cartItem.quantity : 0;

  const pricingObj = liveProduct.pricing || {};
const nowTs = Date.now();
const isNotExpired = (endsAt) => {
  if (!endsAt) return true;
  const t = new Date(endsAt).getTime();
  return Number.isNaN(t) || t > nowTs;
};

const activeApplicableOffers = (pricingObj.applicableOffers || []).filter((o) =>
  isNotExpired(o.endsAt)
);
const activeOffer = activeApplicableOffers[0] || null;
const activeLiveCoupons = liveCoupons.filter((c) => isNotExpired(c.expiresAt));

const winningPriceExpired =
  pricingObj.activeOffer?.endsAt &&
  !isNotExpired(pricingObj.activeOffer.endsAt) &&
  !['BOGO', 'FREE_DELIVERY'].includes(pricingObj.activeOffer.type);

const rawSelling = Math.max(
  0,
  Math.round(Number(liveProduct.sellingPrice ?? liveProduct.basePrice ?? liveProduct.price ?? 0))
);
const rawFinal = winningPriceExpired
  ? rawSelling
  : Math.max(0, Math.round(Number(liveProduct.finalPrice ?? liveProduct.price ?? 0)));
const rawMrp = Math.max(rawFinal, Math.round(Number(liveProduct.mrp ?? rawFinal)));

const inrPrice = String(rawFinal);
const mrp = String(rawMrp);
const savings = Math.max(0, rawMrp - rawFinal);
const discountPct = rawMrp > 0 && savings > 0 ? Math.round((savings / rawMrp) * 100) : 0;

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalReviews).toFixed(1)
    : '0.0';

  const ratingBreakdown = [5, 4, 3, 2, 1].map(star => {
    const count = reviews.filter(r => Number(r.rating) === star).length;
    const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { star, count, pct };
  });

  const filteredReviews = starFilter === 'ALL'
    ? reviews
    : reviews.filter(r => Number(r.rating) === Number(starFilter));

  const formatReviewDate = (rev) => {
    if (rev.date) return rev.date;
    if (!rev.createdAt) return 'Recently';
    return new Date(rev.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  };

  const formatAddressLine = (addr) => {
    if (!addr) return '';
    if (typeof addr === 'string') return addr;
    return [
      addr.houseNo,
      addr.area,
      addr.landmark ? `Near ${addr.landmark}` : '',
      addr.city,
      addr.pincode,
    ]
      .filter(Boolean)
      .join(', ');
  };

  const displayDeliveryAddress = (() => {
    const formatted = formatAddressLine(activeAddress);
    if (formatted) return formatted;
    if (location) return location;
    try {
      const fallbackLoc = localStorage.getItem('zippy_location');
      if (fallbackLoc) return fallbackLoc;
    } catch {}
    if (pincodeStatus?.ok && pincode) return `Pincode ${pincode}`;
    return 'Select your saved delivery address';
  })();

  const handleChooseSavedAddress = (addr) => {
    setActiveAddress(addr);
    try {
      localStorage.setItem('zippy_selected_address', JSON.stringify(addr));
    } catch {}
    onSelectAddress?.(addr);
    if (addr?.pincode && /^\d{6}$/.test(String(addr.pincode))) {
      setPincode(String(addr.pincode));
      setPincodeStatus({ ok: true, text: `Express 10–14 min delivery available for ${addr.pincode}` });
    }
    setShowLocationPicker(false);
    showToast(`Delivery location updated${addr?.label ? ` (${addr.label})` : ''}`);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    if (currentQty === 0) {
      addToCart(liveProduct);
    }
    if (onOpenCart) onOpenCart();
  };

  const handleNotifyMe = () => {
    try {
      const existing = JSON.parse(localStorage.getItem(notifyKey) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      if (isNotified) {
        const next = list.filter(id => id !== productId);
        localStorage.setItem(notifyKey, JSON.stringify(next));
        setIsNotified(false);
        showToast('Restock alert removed');
      } else {
        const next = [...new Set([...list, productId])];
        localStorage.setItem(notifyKey, JSON.stringify(next));
        setIsNotified(true);
        showToast("We'll notify you as soon as this item is back!");
      }
    } catch {
      setIsNotified(prev => !prev);
      showToast(isNotified ? 'Restock alert removed' : "We'll notify you when it's back!");
    }
  };

  const handleShare = async () => {
    const shareText = `Check out ${liveProduct.title} at ₹${inrPrice} on Zippy!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: liveProduct.title, text: shareText, url: window.location.href });
        return;
      } catch {}
    }
    navigator.clipboard?.writeText(`${shareText} ${window.location.href}`);
    showToast('Product link copied');
  };

  const copyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon ${code} copied`);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  const handleQuickAdd = (count) => {
  if (isOutOfStock) return;
  const canAdd = Math.max(0, availableStock - currentQty);
  if (canAdd <= 0) {
    showToast(`Max ${availableStock} unit${availableStock === 1 ? '' : 's'} available in stock`);
    return;
  }
  const toAdd = Math.min(count, canAdd);
  for (let i = 0; i < toAdd; i++) addToCart({ ...liveProduct, stock: availableStock });
  showToast(
    toAdd < count
      ? `Added ${toAdd} unit${toAdd > 1 ? 's' : ''} (max stock reached)`
      : `Added ${toAdd} unit${toAdd > 1 ? 's' : ''} to cart`
  );
};

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPincodeStatus({ ok: false, text: 'Enter a valid 6-digit pincode.' });
      return;
    }
    setPincodeStatus({ ok: true, text: `Express 10-14 min delivery available for ${cleaned}` });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.title.trim() || !reviewForm.comment.trim()) {
      showToast('Please fill in all fields');
      return;
    }

    setSubmittingReview(true);
    const payload = {
      name: reviewForm.name.trim(),
      rating: Number(reviewForm.rating),
      title: reviewForm.title.trim(),
      comment: reviewForm.comment.trim(),
    };

    try {
      const res = await fetch(`${API_URL}/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      const savedReview = await res.json();
      const updated = [savedReview, ...reviews];
      setReviews(updated);
      localStorage.setItem(reviewsKey, JSON.stringify(updated));
      showToast('Review published');
    } catch {
      const fallbackReview = {
        _id: `rev-${Date.now()}`,
        ...payload,
        date: 'Just now',
        verified: true,
        helpful: 0,
        tag: payload.rating >= 4 ? 'Recommended' : 'Customer Feedback',
      };
      const updated = [fallbackReview, ...reviews];
      setReviews(updated);
      localStorage.setItem(reviewsKey, JSON.stringify(updated));
      showToast('Review saved');
    } finally {
      setSubmittingReview(false);
      setReviewForm({ name: savedUserName, rating: 5, title: '', comment: '' });
      setShowReviewForm(false);
      setStarFilter('ALL');
    }
  };

  const handleHelpful = async (rev) => {
    const revId = rev._id || rev.id;
    if (helpfulVotes[revId]) return;
    setHelpfulVotes(prev => ({ ...prev, [revId]: true }));

    const updated = reviews.map(r => ((r._id || r.id) === revId ? { ...r, helpful: (r.helpful || 0) + 1 } : r));
    setReviews(updated);
    localStorage.setItem(reviewsKey, JSON.stringify(updated));

    try {
      await fetch(`${API_URL}/products/${productId}/reviews/${revId}/helpful`, { method: 'POST' });
    } catch {}
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    const item = {
      id: `qa-${Date.now()}`,
      question: newQuestion.trim(),
      answer: 'Thanks for asking. Our partner store team has been notified and will respond shortly.',
      by: 'Zippy Concierge',
    };
    const updated = [item, ...qaList];
    setQaList(updated);
    localStorage.setItem(qaKey, JSON.stringify(updated));
    setNewQuestion('');
    showToast('Question posted');
  };

  const renderStarSvg = (filled, sizeClass = 'w-4 h-4') => (
    <svg className={`${sizeClass} ${filled ? 'text-amber-400' : 'text-gray-200'}`} viewBox="0 0 20 20" fill="currentColor">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb] pb-12 md:pb-14 relative selection:bg-blue-100 selection:text-blue-900">
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[130] px-4 py-2.5 rounded-full shadow-[0_16px_40px_rgba(17,24,39,0.16)] text-xs font-semibold flex items-center gap-2 border border-gray-200 text-gray-900 bg-white whitespace-nowrap">
          <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          {toast}
        </div>
      )}

      {isZoomOpen && (
        <div
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-[9999] bg-gray-950/80 backdrop-blur-sm flex items-center justify-center p-4 overscroll-none touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-6 pt-14 relative shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close zoom"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomOpen(false);
              }}
              className="absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-800 flex items-center justify-center cursor-pointer transition shadow-xs"
            >
              <svg className="w-4 h-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="relative z-10 h-[300px] sm:h-[400px] flex items-center justify-center overflow-hidden">
              <img
                src={activeImgSrc}
                alt={liveProduct.title}
                className={`max-h-full max-w-full object-contain ${isOutOfStock ? 'grayscale opacity-45' : ''}`}
                onError={(e) => (e.target.src = 'https://via.placeholder.com/400')}
              />
              {isOutOfStock && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="-rotate-12 border-[3px] border-rose-600 rounded-md p-1 bg-white/85 shadow-lg">
                    <div className="border border-rose-500/80 px-5 py-1.5 text-center">
                      <span className="text-rose-600 font-black text-xl tracking-[0.2em] uppercase">
                        OUT OF STOCK
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <p className="text-center text-xs font-semibold text-gray-500 mt-3">{liveProduct.title}</p>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto pt-4 md:pt-6 px-4 sm:px-6 animate-fade-in-up">
        {/* TOP BAR WITH CONSISTENT ROUND BACK BUTTON */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setView('home')}
              aria-label="Back"
              className="w-10 h-10 rounded-full bg-white hover:bg-blue-50 text-gray-800 hover:text-[#0b5cff] border border-gray-200/90 shadow-xs flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-gray-400 truncate">
              <span onClick={() => setView('home')} className="hover:text-[#0b5cff] cursor-pointer">Home</span>
              <svg className="w-3.5 h-3.5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              <span>{liveProduct.category || 'Store'}</span>
              <svg className="w-3.5 h-3.5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-gray-700 font-semibold truncate max-w-[260px]">{liveProduct.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                toggleWishlist(productId);
                showToast(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
              }}
              className={`h-10 px-3 sm:px-3.5 rounded-full border shadow-2xs flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer active:scale-95 ${
                isWishlisted
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-gray-200/90 text-gray-700 hover:border-rose-200 hover:text-rose-500'
              }`}
            >
              <svg className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="hidden sm:inline">{isWishlisted ? 'Saved' : 'Wishlist'}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="h-10 px-3 sm:px-3.5 rounded-full bg-white border border-gray-200/90 shadow-2xs text-gray-700 hover:border-[#0b5cff] hover:text-[#0b5cff] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT COLUMN: FULL-SIZE PRODUCT IMAGE + 4 VERY SMALL EXTRA VIEWERS + 3 TRUST CARDS */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div className="flex flex-col flex-1 gap-2.5">
              {/* MAIN IMAGE BOX — FULL ORIGINAL PRODUCT SIZE PRESERVED */}
              <div
                onClick={() => setIsZoomOpen(true)}
                className="relative bg-white rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-7 flex items-center justify-center w-full flex-1 min-h-[290px] sm:min-h-[360px] max-h-[430px] overflow-hidden cursor-zoom-in group"
              >
                <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5 z-10 max-w-[85%]">
               {!isOutOfStock && discountPct > 0 && (
                 <span className="bg-[#0b5cff] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-xs">
                   {discountPct}% OFF
                 </span>
               )}
               {!isOutOfStock && activeOffer?.badge && (
                 <span
                   className={`text-white text-[10px] font-black uppercase tracking-wide px-2.5 py-1 rounded-lg shadow-xs ${
                     activeOffer.type === 'FLASH_SALE'
                       ? 'bg-rose-600'
                       : activeOffer.type === 'BOGO'
                       ? 'bg-purple-600'
                       : activeOffer.type === 'FESTIVAL_SALE'
                       ? 'bg-amber-500'
                       : activeOffer.type === 'FREE_DELIVERY'
                       ? 'bg-emerald-600'
                       : 'bg-indigo-600'
                   }`}
                 >
                   {activeOffer.badge}
                 </span>
               )}
               {!isOutOfStock && (
                 <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                   <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                     <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                   </svg>
                   10 MINS
                 </span>
               )}
             </div>

                {/* IMAGE INDEX COUNTER */}
                <span className="absolute bottom-3.5 left-3.5 z-20 text-[10px] font-bold text-gray-500 bg-gray-100/95 px-2 py-1 rounded-lg">
                  {activeImageIndex + 1}/5
                </span>

                <span className="absolute bottom-3.5 right-3.5 z-20 text-[11px] font-semibold text-gray-600 bg-gray-100/95 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 group-hover:bg-gray-900 group-hover:text-white transition">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                  </svg>
                  Zoom
                </span>

                <img
                  src={activeImgSrc}
                  alt={liveProduct.title}
                  className={`max-h-full max-w-full object-contain rounded-xl transition-transform duration-500 ${
                    isOutOfStock ? 'grayscale opacity-45' : 'group-hover:scale-105'
                  }`}
                  onError={(e) => (e.target.src = 'https://via.placeholder.com/400')}
                />

                {/* TILTED RUBBER STAMP FOR OUT OF STOCK (NOT A PILL) */}
                {isOutOfStock && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none bg-white/15 backdrop-blur-[1px]">
                    <div className="-rotate-12 border-[3px] border-rose-600/95 rounded-md p-1 bg-white/85 shadow-[0_12px_30px_rgba(225,29,72,0.18)]">
                      <div className="border border-dashed border-rose-500/90 rounded-[3px] px-4 py-1.5 text-center">
                        <span className="block text-rose-600 font-black text-lg sm:text-xl tracking-[0.2em] uppercase leading-none">
                          OUT OF STOCK
                        </span>
                        <span className="block text-[9px] font-extrabold text-rose-500 tracking-[0.22em] uppercase mt-1">
                          RESTOCKING SOON
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* MAIN + 4 VERY SMALL EXTRA IMAGE VIEWER STRIP (BACKEND READY) */}
              <div className="flex items-center justify-center gap-2">
                {gallerySlots.map((slotSrc, idx) => {
                  const isActive = activeImageIndex === idx;
                  const hasRealImage = Boolean(slotSrc);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (hasRealImage) {
                          setActiveImageIndex(idx);
                        } else {
                          showToast(`Extra image ${idx} will show once uploaded`);
                        }
                      }}
                      title={idx === 0 ? 'Main photo' : `Extra photo ${idx}`}
                      className={`relative w-11 h-11 rounded-xl bg-white border p-1 flex items-center justify-center overflow-hidden transition cursor-pointer shrink-0 ${
                        isActive
                          ? 'border-[#0b5cff] ring-2 ring-[#0b5cff]/20 shadow-xs'
                          : hasRealImage
                          ? 'border-gray-200 hover:border-blue-300'
                          : 'border-dashed border-gray-200/90 bg-white/70 hover:border-blue-200'
                      }`}
                    >
                      {hasRealImage ? (
                        <img
                          src={slotSrc}
                          alt={`${liveProduct.title} view ${idx + 1}`}
                          className={`max-h-full max-w-full object-contain ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
                          onError={(e) => (e.target.src = 'https://via.placeholder.com/60')}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-300">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span className="text-[8px] font-bold leading-none mt-0.5">+{idx}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-white rounded-2xl border border-gray-200/80 p-3 flex flex-col items-center text-center shadow-2xs">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0b5cff] flex items-center justify-center mb-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <p className="text-xs font-bold text-gray-900">10-Min Drop</p>
                <p className="text-[11px] text-gray-500">Express hub</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200/80 p-3 flex flex-col items-center text-center shadow-2xs">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <p className="text-xs font-bold text-gray-900">100% Genuine</p>
                <p className="text-[11px] text-gray-500">Sealed pack</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200/80 p-3 flex flex-col items-center text-center shadow-2xs">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <p className="text-xs font-bold text-gray-900">Easy Replace</p>
                <p className="text-[11px] text-gray-500">24h support</p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: PRODUCT DETAILS, BUY / NOTIFY ACTIONS & SAVED LOCATION SELECTOR */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200/80 shadow-xs p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0b5cff] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg">
                  {liveProduct.category || 'Zippy Essentials'}
                </span>
                <a
                  href="#zippy-reviews-section"
                  onClick={() => setShowReviewForm(true)}
                  className="flex items-center gap-2 bg-amber-50/80 hover:bg-amber-100/80 border border-amber-200/80 px-3 py-1 rounded-xl transition cursor-pointer"
                >
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star}>
                        {renderStarSvg(star <= Math.round(Number(avgRating)), 'w-3.5 h-3.5')}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-gray-800">
                    {totalReviews > 0 ? avgRating : 'New'}
                  </span>
                  <span className="text-xs font-semibold text-gray-500">
                    ({totalReviews} {totalReviews === 1 ? 'rating' : 'ratings'})
                  </span>
                </a>
              </div>

              {/* COMPACT, CLEAN PRODUCT NAME */}
              <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-snug tracking-tight">
                {liveProduct.title}
              </h1>
              <p className="text-gray-500 font-medium text-xs mt-1">
                {liveProduct.weight || liveProduct.unit || '1 Unit / Pack'} · Verified Zippy Partner Store
              </p>

              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span className={`font-extrabold text-3xl ${isOutOfStock ? 'text-gray-400' : 'text-gray-900'}`}>
                      ₹{inrPrice}
                    </span>
                    {savings > 0 && (
                   <span className="text-sm text-gray-400 font-semibold line-through">MRP ₹{mrp}</span>
                 )}
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium mt-0.5">Inclusive of all taxes</p>
                </div>
                {!isOutOfStock && savings > 0 && (
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-xl">
                    You Save ₹{savings} ({discountPct}%)
                  </span>
                )}
              </div>

              {(activeApplicableOffers.length > 0 || activeLiveCoupons.length > 0) && (
                <div className="mt-4 pt-3.5 border-t border-gray-100 space-y-2.5">
                  {/* Active Product / Platform / BOGO / Free-Delivery Offers */}
                  {activeApplicableOffers.length > 0 && (
                    <div className="space-y-1.5">
                      {activeApplicableOffers.map((offer) => (
                        <div
                          key={offer.id || offer.title}
                          className="rounded-xl bg-[#f4f7ff] border border-blue-100 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md text-white shrink-0 ${
                                offer.type === 'FLASH_SALE'
                                  ? 'bg-rose-600'
                                  : offer.type === 'BOGO'
                                  ? 'bg-purple-600'
                                  : offer.type === 'FESTIVAL_SALE'
                                  ? 'bg-amber-500'
                                  : offer.type === 'FREE_DELIVERY'
                                  ? 'bg-emerald-600'
                                  : 'bg-[#0b5cff]'
                              }`}
                            >
                              {offer.badge}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-gray-900 truncate">
                                {offer.title}
                              </p>
                              {offer.description && (
                                <p className="text-[11px] font-medium text-gray-500 truncate">
                                  {offer.description}
                                </p>
                              )}
                            </div>
                          </div>
                          {offer.endsAt && (
                            <span className="text-[10px] font-bold text-gray-400 shrink-0">
                              Ends {new Date(offer.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Checkout Coupons */}
                  {activeLiveCoupons.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto hide-scroll pb-0.5">
                      <span className="flex items-center gap-1 text-[11px] font-bold text-gray-500 uppercase tracking-wider shrink-0">
                        <svg className="w-3.5 h-3.5 text-[#0b5cff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        Coupons
                      </span>
                      {activeLiveCoupons.map((c) => {
                        const label =
                          c.description ||
                          (c.discountType === 'FREE_DELIVERY'
                            ? 'Free Delivery'
                            : c.discountType === 'PERCENT'
                            ? `${c.discountValue}% off`
                            : `₹${c.discountValue} off`);
                        const isUsed = Boolean(c.alreadyUsed);

                        return (
                          <button
                            key={c._id || c.code}
                            type="button"
                            disabled={isUsed}
                            onClick={() => copyCoupon(c.code)}
                            className={`flex items-center gap-1.5 border border-dashed px-2.5 py-1.5 rounded-lg text-xs transition shrink-0 ${
                              isUsed
                                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed opacity-70'
                                : 'bg-gray-50 hover:bg-blue-50 border-gray-300 hover:border-[#0b5cff] cursor-pointer'
                            }`}
                          >
                            <span className={`font-bold ${isUsed ? 'text-gray-400 line-through' : 'text-[#0b5cff]'}`}>
                              {c.code}
                            </span>
                            <span className="text-gray-500 font-medium">
                              {isUsed ? 'Already used' : label}
                            </span>
                            {!isUsed &&
                              (copiedCode === c.code ? (
                                <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              ))}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {isOutOfStock ? (
                <div className="mt-4 rounded-2xl bg-rose-50/90 border border-rose-200/80 px-4 py-3 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-rose-700">Currently Out of Stock</p>
                    <p className="text-[11px] font-medium text-rose-600/85">
                      Sold out at your nearest Zippy dark store. Turn on restock alert below.
                    </p>
                  </div>
                </div>
              ) : (
             <>
               {isLowStock && (
                 <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 flex items-center gap-2 text-xs font-extrabold text-amber-800">
                   <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                   Hurry! Only {availableStock} unit{availableStock === 1 ? '' : 's'} left in stock.
                 </div>
               )}
               <div className="mt-4 grid grid-cols-3 gap-2.5">
                 {[1, 2, 3].map(n => (
                   <button
                     key={n}
                     type="button"
                     disabled={currentQty >= availableStock}
                     onClick={() => handleQuickAdd(n)}
                     className="py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-[#0b5cff] text-left transition cursor-pointer group disabled:opacity-45 disabled:cursor-not-allowed"
                   >
                     <span className="text-xs font-bold text-gray-900 group-hover:text-[#0b5cff] block">
                       Add {n} Unit{n > 1 ? 's' : ''}
                     </span>
                     <span className="text-[11px] font-semibold text-gray-500">₹{(Number(inrPrice) * n).toFixed(0)}</span>
                   </button>
                 ))}
               </div>
             </>
           )}
            </div>

            <div className="mt-5 space-y-4">
              {isOutOfStock ? (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <button
                    type="button"
                    onClick={handleNotifyMe}
                    className={`sm:col-span-8 w-full py-3.5 px-4 rounded-xl font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] ${
                      isNotified
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                        : 'bg-[#0b5cff] hover:bg-blue-700 text-white shadow-blue-500/20'
                    }`}
                  >
                    {isNotified ? (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Notified · Alert Enabled
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        Notify Me When Available
                      </>
                    )}
                  </button>

                  <a
                    href="#zippy-suggested-section"
                    className="sm:col-span-4 w-full py-3.5 px-4 rounded-xl font-bold text-xs bg-blue-50 hover:bg-blue-100 text-[#0b5cff] border border-blue-200 transition flex items-center justify-center gap-1.5"
                  >
                    Similar Items ↓
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addToCart(liveProduct)}
                      className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-blue-50 hover:bg-blue-100 text-[#0b5cff] border border-blue-200 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Add to Cart
                    </button>
                  ) : (
                    <div className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-[#0b5cff]">
                      <button type="button" onClick={() => removeFromCart(productId)} className="w-8 h-8 rounded-lg bg-white hover:bg-blue-100 flex items-center justify-center shadow-xs cursor-pointer transition">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                        </svg>
                      </button>
                      <div className="text-center">
                        <span className="text-sm font-extrabold block leading-none">{currentQty} in cart</span>
                        <span className="text-[10px] font-semibold text-blue-600/80">₹{(Number(inrPrice) * currentQty).toFixed(0)}</span>
                      </div>
                      <button
                     type="button"
                     disabled={currentQty >= availableStock}
                     onClick={() => {
                       if (currentQty >= availableStock) {
                         showToast(`Only ${availableStock} left in stock`);
                         return;
                       }
                       addToCart({ ...liveProduct, stock: availableStock });
                     }}
                     className="w-8 h-8 rounded-lg bg-white hover:bg-blue-100 flex items-center justify-center shadow-xs cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
                   >
                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                       <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                     </svg>
                   </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-[#0b5cff] hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Buy Now — ₹{inrPrice}
                  </button>
                </div>
              )}

              {/* DIRECT DELIVERY ADDRESS & SAVED LOCATION SELECTOR + PINCODE CHECK */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="rounded-2xl bg-[#f8faff] border border-blue-100/90 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0b5cff] flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                            Deliver to
                          </span>
                          {activeAddress?.label && (
                            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#0b5cff] text-white leading-none">
                              {activeAddress.label}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-gray-900 truncate mt-0.5">
                          {displayDeliveryAddress}
                        </p>
                        <p className={`text-[11px] font-semibold mt-0.5 flex items-center gap-1.5 ${isOutOfStock ? 'text-rose-600' : 'text-emerald-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isOutOfStock ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                          {isOutOfStock
                            ? 'Out of stock at this delivery location'
                            : 'Express 10–14 min delivery available'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSavedAddressList(readSavedAddresses());
                        setShowLocationPicker(prev => !prev);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-xs font-bold transition cursor-pointer shrink-0 shadow-2xs"
                    >
                      {showLocationPicker ? 'Close' : 'Change'}
                    </button>
                  </div>

                  {/* EXPANDABLE SAVED LOCATIONS SELECTOR */}
                  {showLocationPicker && (
                    <div className="pt-2.5 border-t border-blue-100/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                          Saved Locations ({savedAddressList.length})
                        </span>
                        {(onOpenAddressModal || setIsChangingLocation) && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowLocationPicker(false);
                              if (onOpenAddressModal) onOpenAddressModal();
                              else if (setIsChangingLocation) setIsChangingLocation(true);
                            }}
                            className="text-[11px] font-bold text-[#0b5cff] hover:underline cursor-pointer"
                          >
                            + Add / Manage Addresses
                          </button>
                        )}
                      </div>

                      {savedAddressList.length > 0 ? (
                        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                          {savedAddressList.map((addr, idx) => {
                            const addrId = addr._id || addr.id || idx;
                            const isSelected =
                              activeAddress &&
                              ((activeAddress._id || activeAddress.id) === (addr._id || addr.id) ||
                                formatAddressLine(activeAddress) === formatAddressLine(addr));
                            return (
                              <button
                                key={addrId}
                                type="button"
                                onClick={() => handleChooseSavedAddress(addr)}
                                className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
                                  isSelected
                                    ? 'bg-blue-50/80 border-[#0b5cff]'
                                    : 'bg-white border-gray-200/80 hover:border-blue-300'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-100 text-[#0b5cff]">
                                      {addr.label || 'Saved'}
                                    </span>
                                    {addr.fullName && (
                                      <span className="text-xs font-bold text-gray-900 truncate">
                                        {addr.fullName}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] font-medium text-gray-600 line-clamp-1 mt-1">
                                    {formatAddressLine(addr)}
                                  </p>
                                </div>
                                {isSelected && (
                                  <span className="text-[10px] font-extrabold text-[#0b5cff] shrink-0 mt-0.5">
                                    ✓ Selected
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="bg-white rounded-xl border border-gray-200/80 p-3 flex items-center justify-between gap-2">
                          <p className="text-[11px] font-medium text-gray-500">
                            No saved addresses yet. Check your pincode below or add one in Account.
                          </p>
                          {(onOpenAddressModal || setIsChangingLocation) && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowLocationPicker(false);
                                if (onOpenAddressModal) onOpenAddressModal();
                                else if (setIsChangingLocation) setIsChangingLocation(true);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#0b5cff] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                            >
                              Add New
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ORIGINAL PINCODE CHECK FORM */}
                <form onSubmit={handleCheckPincode}>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <input
                        type="text"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit delivery pincode"
                        className="w-full h-10 bg-gray-50 border border-gray-200 pl-9 pr-3.5 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff]"
                      />
                    </div>
                    <button type="submit" className="px-4 h-10 rounded-xl bg-[#111827] hover:bg-black text-white text-xs font-bold cursor-pointer transition">
                      Check
                    </button>
                  </div>
                  {pincodeStatus && (
                    <p className={`text-xs font-semibold mt-2 flex items-center gap-1.5 ${pincodeStatus.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {pincodeStatus.ok ? (
                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                      {pincodeStatus.text}
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200/80 shadow-xs p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-bold text-base text-gray-900">Frequently Bought Together</h3>
                  <p className="text-xs text-gray-500">Pick add-ons to bundle with your order</p>
                </div>
                <span className="text-xs font-bold text-[#0b5cff] bg-blue-50 px-2.5 py-1 rounded-lg">
                  {selectedBundleItems.length} Selected
                </span>
              </div>

              {buyTogetherItems.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center">Loading bundle picks...</p>
              ) : (
                <div className="space-y-2.5">
                  {buyTogetherItems.map((item) => {
                    const itemId = item._id || item.id;
                    const itemOos = item.inStock === false;
                    const checked = !itemOos && Boolean(bundleSelected[itemId]);
                    return (
                      <div
                        key={itemId}
                        onClick={() => toggleBundleItem(item)}
                        className={`flex items-center gap-3 p-3 rounded-2xl border transition ${
                          itemOos
                            ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                            : checked
                            ? 'bg-blue-50/50 border-[#0b5cff] cursor-pointer'
                            : 'bg-gray-50/70 border-gray-200/80 hover:border-gray-300 cursor-pointer'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                          checked ? 'bg-[#0b5cff] border-[#0b5cff] text-white' : 'bg-white border-gray-300'
                        }`}>
                          {checked && (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <div className="w-12 h-12 bg-white rounded-xl border border-gray-200/70 p-1.5 flex items-center justify-center shrink-0">
                          <img
                            src={resolveImg(item.imagePath)}
                            alt={item.title}
                            className={`max-h-full max-w-full object-contain ${itemOos ? 'grayscale' : ''}`}
                            onError={(e) => (e.target.src = 'https://via.placeholder.com/60')}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{item.title}</p>
                          <p className="text-xs text-gray-500">
                            {itemOos ? 'Out of Stock' : item.category || 'Zippy Store'}
                          </p>
                        </div>
                        <span className={`text-sm font-extrabold shrink-0 ${itemOos ? 'text-gray-400' : 'text-gray-900'}`}>
                          ₹{Number(item.price).toFixed(0)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase">Selected Add-ons</p>
                <p className="text-lg font-extrabold text-gray-900">₹{bundleTotal.toFixed(0)}</p>
              </div>
              <button
                type="button"
                onClick={handleAddBundle}
                disabled={selectedBundleItems.length === 0}
                className="px-5 py-2.5 rounded-xl bg-[#111827] hover:bg-black text-white text-xs font-bold transition cursor-pointer disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {selectedBundleItems.length === 0
                  ? 'Select items to add'
                  : `Add ${selectedBundleItems.length} to Cart`}
                {selectedBundleItems.length > 0 && (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden flex flex-col">
            <div className="p-1.5 bg-gray-50 border-b border-gray-100 grid grid-cols-3 gap-1">
              {[
                { id: 'specs', label: 'Specs' },
                { id: 'storage', label: 'Freshness' },
                { id: 'seller', label: 'Policy' },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveInfoTab(tab.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeInfoTab === tab.id ? 'bg-[#111827] text-white' : 'text-gray-600 hover:bg-gray-200/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5 flex-1">
              {activeInfoTab === 'specs' && (
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { k: 'Category', v: liveProduct.category || 'General' },
                    { k: 'Pack Size', v: liveProduct.weight || liveProduct.unit || '1 Unit / Pack' },
                    { k: 'Quality Grade', v: 'A+ Verified' },
                    { k: 'Dispatch Time', v: isOutOfStock ? 'Restocking' : 'Under 4 Mins' },
                    { k: 'Origin', v: 'Local Hub' },
                    { k: 'Return Window', v: '24 Hours' },
                  ].map((row, idx) => (
                    <div key={idx} className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block">{row.k}</span>
                      <span className="font-bold text-gray-800 mt-0.5 block text-xs">{row.v}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeInfoTab === 'storage' && (
                <ul className="space-y-3 text-xs font-medium text-gray-600">
                  <li className="flex items-start gap-2.5">
                    <svg className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Stored in temperature-controlled Zippy micro-warehouses for peak freshness.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <svg className="w-4 h-4 text-[#0b5cff] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Tamper-evident hygienic packaging verified before rider dispatch.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <svg className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Store in a cool, dry place away from direct sunlight after opening.
                  </li>
                </ul>
              )}

              {activeInfoTab === 'seller' && (
                <p className="text-xs font-medium text-gray-600 leading-relaxed">
                  Sold and fulfilled by an approved <span className="text-gray-900 font-bold">Zippy Local Partner</span>. Backed by 24-hour instant replacement or full refund for damaged, expired, or incorrect items.
                </p>
              )}
            </div>
          </div>
        </div>

        {suggestedProducts.length > 0 && (
          <div id="zippy-suggested-section" className="mt-5 bg-white rounded-3xl border border-gray-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-bold text-base text-gray-900">Suggested For You</h3>
                <p className="text-xs text-gray-500">Fresh picks from Zippy Store</p>
              </div>
              <button type="button" onClick={() => setView('home')} className="text-xs font-bold text-[#0b5cff] hover:underline cursor-pointer flex items-center gap-1">
                View All
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {suggestedProducts.map(item => {
                const sId = item._id || item.id;
                const sOos = item.inStock === false;
                const sCart = cart.find(c => (c._id || c.id) === sId);
                const sQty = sCart ? sCart.quantity : 0;
                return (
                  <div key={sId} className={`rounded-2xl border p-3 flex flex-col justify-between transition ${sOos ? 'bg-gray-50 border-gray-200 opacity-75' : 'bg-gray-50/70 border-gray-200/80 hover:border-[#0b5cff] hover:bg-white'}`}>
                    <div>
                      <div className="relative h-24 w-full bg-white rounded-xl border border-gray-100 p-2 flex items-center justify-center mb-2.5 overflow-hidden">
                        <img
                          src={resolveImg(item.imagePath)}
                          alt={item.title}
                          className={`max-h-full max-w-full object-contain ${sOos ? 'grayscale opacity-45' : ''}`}
                          onError={(e) => (e.target.src = 'https://via.placeholder.com/100')}
                        />
                        {sOos && (
                          <div className="absolute -rotate-12 border border-rose-600 bg-white/90 px-1.5 py-0.5 rounded-[3px] shadow-2xs">
                            <span className="text-rose-600 text-[8px] font-black uppercase tracking-wider block leading-none">
                              OUT OF STOCK
                            </span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug min-h-[2rem]">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">{item.category}</p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-1.5">
                      <span className={`text-sm font-extrabold ${sOos ? 'text-gray-400' : 'text-gray-900'}`}>
                        ₹{Number(item.price).toFixed(0)}
                      </span>
                      {sOos ? (
                        <span className="text-[10px] font-bold text-rose-500">Unavailable</span>
                      ) : sQty === 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(item);
                            showToast(`Added ${item.title}`);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-[11px] font-bold transition cursor-pointer flex items-center gap-0.5"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-[#0b5cff] text-white px-2 py-1 rounded-lg text-[11px] font-bold">
                          <button type="button" onClick={() => removeFromCart(sId)} className="cursor-pointer">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                            </svg>
                          </button>
                          <span>{sQty}</span>
                          <button type="button" onClick={() => addToCart(item)} className="cursor-pointer">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div id="zippy-reviews-section" className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-6 bg-white rounded-3xl border border-gray-200/80 shadow-xs p-5">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3.5">
              Customer Ratings
            </p>

            <div className="flex items-center gap-3.5 pb-4 border-b border-gray-100">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0b5cff] to-[#111827] text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-xl font-extrabold leading-none">{totalReviews > 0 ? avgRating : '0.0'}</span>
                <span className="text-[10px] font-medium text-blue-100 mt-0.5">out of 5</span>
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(i => (
                    <span key={i}>{renderStarSvg(i <= Math.round(Number(avgRating)), 'w-4 h-4')}</span>
                  ))}
                </div>
                <p className="text-xs font-bold text-gray-900 mt-1">
                  {totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'}
                </p>
                <p className="text-[11px] text-gray-400">Real customer ratings</p>
              </div>
            </div>

            <div className="space-y-2 my-4">
              {ratingBreakdown.map(row => (
                <button
                  key={row.star}
                  type="button"
                  onClick={() => setStarFilter(starFilter === String(row.star) ? 'ALL' : String(row.star))}
                  className="w-full flex items-center gap-2.5 text-xs font-semibold group cursor-pointer"
                >
                  <span className="w-8 text-left text-gray-700 group-hover:text-[#0b5cff] flex items-center gap-0.5">
                    {row.star}
                    {renderStarSvg(true, 'w-3 h-3')}
                  </span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0b5cff] rounded-full transition-all duration-500" style={{ width: `${row.pct}%` }}></div>
                  </div>
                  <span className="w-7 text-right text-gray-400 text-[11px]">{row.count}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="w-full py-3 rounded-xl bg-[#111827] hover:bg-black text-white text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              {showReviewForm ? 'Close Review Form' : 'Write a Review'}
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {showReviewForm && (
              <form onSubmit={handleSubmitReview} className="bg-white rounded-3xl border border-blue-200 shadow-sm p-5 space-y-3.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-bold text-sm text-gray-900">Rate this Product</h3>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                        className="cursor-pointer transition hover:scale-110"
                      >
                        {renderStarSvg(s <= reviewForm.rating, 'w-6 h-6')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={reviewForm.name}
                    onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                    placeholder="Your Name"
                    className="h-10 bg-gray-50 border border-gray-200 px-3.5 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff]"
                  />
                  <input
                    type="text"
                    required
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="Headline (e.g. Fresh & fast delivery)"
                    className="h-10 bg-gray-50 border border-gray-200 px-3.5 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff]"
                  />
                </div>

                <textarea
                  rows={3}
                  required
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share your honest feedback on quality, packaging, and delivery..."
                  className="w-full bg-gray-50 border border-gray-200 p-3.5 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff] resize-none"
                />

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-bold shadow-sm cursor-pointer transition disabled:opacity-60"
                >
                  {submittingReview ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>
            )}

            <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base text-gray-900">
                  Customer Reviews ({filteredReviews.length})
                </h3>
                <div className="flex items-center gap-1 overflow-x-auto hide-scroll">
                  {['ALL', '5', '4', '3', '2', '1'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStarFilter(f)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition flex items-center gap-0.5 ${
                        starFilter === f ? 'bg-[#0b5cff] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {f === 'ALL' ? 'All' : (
                        <>
                          {f}
                          <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-gray-50/60 space-y-3">
                {loadingReviews ? (
                  <div className="text-center py-8 text-xs font-medium text-gray-400">Loading reviews...</div>
                ) : filteredReviews.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-2xl border border-gray-100">
                    <p className="text-xs font-semibold text-gray-600">
                      {totalReviews === 0 ? 'No reviews yet. Be the first to rate this product.' : `No ${starFilter}-star reviews yet.`}
                    </p>
                    {totalReviews === 0 && (
                      <button
                        type="button"
                        onClick={() => setShowReviewForm(true)}
                        className="mt-3 px-4 py-2 rounded-xl bg-[#0b5cff] text-white text-xs font-bold cursor-pointer"
                      >
                        Write First Review
                      </button>
                    )}
                  </div>
                ) : (
                  filteredReviews.map(rev => {
                    const revId = rev._id || rev.id;
                    return (
                      <div key={revId} className="bg-white rounded-2xl border border-gray-200/80 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 flex items-center gap-0.5">
                              {rev.rating}
                              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            </span>
                            <h4 className="font-bold text-sm text-gray-900 truncate">{rev.title}</h4>
                          </div>
                          {rev.tag && (
                            <span className="text-[11px] font-semibold text-[#0b5cff] bg-blue-50 px-2.5 py-0.5 rounded-full shrink-0">
                              {rev.tag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed mb-3">{rev.comment}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-gray-100 text-[11px] text-gray-400">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-gray-700 font-bold">{rev.name}</span>
                            {rev.verified && (
                              <span className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                Verified
                              </span>
                            )}
                            <span>{formatReviewDate(rev)}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleHelpful(rev)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                              helpfulVotes[revId] ? 'bg-blue-50 text-[#0b5cff]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                            </svg>
                            Helpful ({rev.helpful || 0})
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-5">
              <h3 className="font-bold text-base text-gray-900 mb-3">Questions & Answers</h3>
              <form onSubmit={handleAddQuestion} className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Ask a question about this product..."
                  className="flex-1 h-10 bg-gray-50 border border-gray-200 px-3.5 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff]"
                />
                <button type="submit" className="px-4 h-10 rounded-xl bg-[#111827] hover:bg-black text-white text-xs font-bold cursor-pointer shrink-0">
                  Ask
                </button>
              </form>
              <div className="space-y-2.5">
                {qaList.map(item => (
                  <div key={item.id} className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                    <p className="text-xs font-bold text-gray-900">Q: {item.question}</p>
                    <p className="text-xs text-gray-600 mt-1">A: {item.answer}</p>
                    <p className="text-[11px] font-semibold text-[#0b5cff] mt-1.5">{item.by}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Component for the Edit Product Modal (Popup Form)
function EditProductModal({ product, user, onClose }) {
  const initialBasePrice = Math.round(
    Number(product.basePrice ?? product.sellingPrice ?? product.price ?? 0)
  );
  const initialMrp = Math.max(
    initialBasePrice,
    Math.round(Number(product.mrp ?? initialBasePrice))
  );
  const sd = product.sellerDiscount || {};

  const toDateInput = (val) => {
    if (!val) return '';
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
  };

  const computeDiscounted = (sell, type, val) => {
    const s = Number(sell) || 0;
    const v = Number(val) || 0;
    if (s <= 0 || v <= 0) return s > 0 ? String(s) : '';
    if (type === 'FLAT') return String(Math.max(1, Math.round(s - v)));
    return String(Math.max(1, Math.round(s - (s * Math.min(95, v)) / 100)));
  };

  const [formData, setFormData] = useState({
    title: product.title || '',
    mrp: String(initialMrp),
    price: String(initialBasePrice),
    category: product.category || 'Grocery',
    stock: String(
   product.inStock === false ? 0 : Math.max(0, Math.round(Number(product.stock ?? 25)))
  ),
    discountActive: Boolean(sd.isActive && Number(sd.discountValue || 0) > 0),
    discountType: sd.discountType === 'FLAT' ? 'FLAT' : 'PERCENTAGE',
    discountValue: sd.discountValue ? String(sd.discountValue) : '',
    discountedPrice:
      sd.discountedPrice && sd.isActive
        ? String(sd.discountedPrice)
        : computeDiscounted(
            initialBasePrice,
            sd.discountType === 'FLAT' ? 'FLAT' : 'PERCENTAGE',
            sd.discountValue || 0
          ),
    discountBadge: sd.badgeLabel || '',
    discountStartsAt: toDateInput(sd.startsAt),
    discountEndsAt: toDateInput(sd.endsAt),
  });

  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFieldChange = (name, value) => {
    setErrorMsg('');
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      const sell = Number(next.price) || 0;

      if (name === 'price' || name === 'discountType' || name === 'discountValue') {
        if (next.discountActive && Number(next.discountValue) > 0 && sell > 0) {
          next.discountedPrice = computeDiscounted(sell, next.discountType, next.discountValue);
        } else {
          next.discountedPrice = sell > 0 ? String(sell) : '';
        }
      } else if (name === 'discountedPrice' && sell > 0) {
        const target = Number(value);
        if (Number.isFinite(target) && target > 0 && target < sell) {
          next.discountValue =
            next.discountType === 'FLAT'
              ? String(Math.round(sell - target))
              : String(Math.round(((sell - target) / sell) * 100));
        } else {
          next.discountValue = '';
        }
      }

      return next;
    });
  };

  const numMrp = Math.max(0, Math.round(Number(formData.mrp) || 0));
  const numSell = Math.max(0, Math.round(Number(formData.price) || 0));
  const previewFinal =
    formData.discountActive && Number(formData.discountValue) > 0
      ? Number(
          computeDiscounted(numSell, formData.discountType, formData.discountValue)
        ) || numSell
      : numSell;
  const previewOffPct =
    numMrp > 0 && previewFinal < numMrp
      ? Math.round(((numMrp - previewFinal) / numMrp) * 100)
      : 0;

  const handleDeactivateDiscount = async () => {
    setDeactivating(true);
    setErrorMsg('');
    try {
      const res = await fetch(
        `${API_URL}/products/${product._id || product.id}/discount/deactivate`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            actorSellerId: user?.email || user?._id || product.sellerId,
            actorUserId: user?._id || user?.id || '',
            actorEmail: user?.email || '',
            actorRole: user?.role || 'seller',
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || 'Could not deactivate discount.');
        setDeactivating(false);
        return;
      }
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error deactivating discount.');
      setDeactivating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (numSell <= 0) {
      setErrorMsg('Selling price must be greater than ₹0.');
      return;
    }
    if (numMrp < numSell) {
      setErrorMsg('MRP cannot be lower than the selling price.');
      return;
    }
    if (formData.discountActive && (!Number(formData.discountValue) || Number(formData.discountValue) <= 0)) {
      setErrorMsg('Enter a valid discount value or toggle off the seller discount.');
      return;
    }

    setSaving(true);
    const data = new FormData();
    data.append('title', formData.title.trim());
    data.append('mrp', String(numMrp));
    data.append('price', String(numSell));
    data.append('category', formData.category);
    data.append('stock', String(Math.max(0, Math.round(Number(formData.stock) || 0))));
    data.append('actorSellerId', user?.email || user?._id || product.sellerId || '');
    data.append('actorUserId', user?._id || user?.id || '');
    data.append('actorEmail', user?.email || '');
    data.append('actorRole', user?.role || 'seller');
    data.append('discountActive', String(Boolean(formData.discountActive)));
    data.append('discountType', formData.discountType);
    data.append('discountValue', formData.discountActive ? String(formData.discountValue || 0) : '0');
    if (formData.discountActive && formData.discountedPrice) {
      data.append('discountedPrice', String(formData.discountedPrice));
    }
    data.append('discountBadge', formData.discountBadge.trim());
    data.append('discountStartsAt', formData.discountStartsAt || '');
    data.append('discountEndsAt', formData.discountEndsAt || '');

    if (file) {
      data.append('file', file);
    }

    try {
      const response = await fetch(
        `${API_URL}/products/edit/${product._id || product.id}`,
        {
          method: 'PUT',
          body: data,
        }
      );
      const resData = await response.json().catch(() => ({}));

      if (response.ok) {
        onClose();
      } else {
        setErrorMsg(resData.message || 'Failed to update product.');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      setErrorMsg('Network error while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const approvalStatus = sd.approvalStatus || 'NONE';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-[2rem] sm:rounded-3xl w-full sm:max-w-lg max-h-[92dvh] shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-gray-900 to-[#0b5cff] text-white flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-black tracking-tight">Edit Product & Pricing</h2>
            <p className="text-[11px] font-semibold text-blue-100/85">
              Set real MRP, selling price & scheduled store discounts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold flex items-center justify-center cursor-pointer"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
              Product Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="Product Title"
              className="w-full h-11 px-3.5 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-sm text-gray-800 focus:bg-white focus:border-[#0b5cff] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
         <div>
           <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
             MRP (₹)
           </label>
           <input
             type="number"
             required
             min="1"
             value={formData.mrp}
             onChange={(e) => handleFieldChange('mrp', e.target.value)}
             placeholder="MRP"
             className="w-full h-11 px-3.5 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm text-gray-800 focus:bg-white focus:border-[#0b5cff] outline-none"
           />
         </div>

         <div>
           <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
             Selling Price (₹)
           </label>
           <input
             type="number"
             required
             min="1"
             value={formData.price}
             onChange={(e) => handleFieldChange('price', e.target.value)}
             placeholder="Selling Price"
             className="w-full h-11 px-3.5 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm text-[#0b5cff] focus:bg-white focus:border-[#0b5cff] outline-none"
           />
         </div>

         <div>
           <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
             Stock Qty (0 = Out)
           </label>
           <input
             type="number"
             required
             min="0"
             value={formData.stock}
             onChange={(e) => handleFieldChange('stock', e.target.value)}
             placeholder="25"
             className="w-full h-11 px-3.5 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm text-gray-800 focus:bg-white focus:border-[#0b5cff] outline-none"
           />
         </div>

         <div>
           <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
             Category
           </label>
           <select
             value={formData.category}
             onChange={(e) => handleFieldChange('category', e.target.value)}
             required
             className="w-full h-11 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-700 outline-none cursor-pointer"
           >
             <option value="" disabled>Select Category</option>
             <option value="Fresh">Fresh</option>
             <option value="Grocery">Grocery</option>
             <option value="Electronics">Electronics</option>
             <option value="Fashion">Fashion</option>
             <option value="Beauty">Beauty</option>
             <option value="Home">Home</option>
             <option value="Kids">Kids</option>
             <option value="50% Off">50% Off</option>
             <option value="School Time">School Time</option>
             <option value="Father's Day">Father's Day</option>
           </select>
         </div>
       </div>

          {/* SCHEDULED SELLER DISCOUNT CARD */}
          <div className="rounded-2xl bg-[#f8faff] border border-blue-100 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-black text-gray-900">Extra Seller Discount</p>
                  {approvalStatus === 'PENDING' && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Pending Admin Approval
                    </span>
                  )}
                  {approvalStatus === 'APPROVED' && sd.isActive && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                      Approved
                    </span>
                  )}
                  {approvalStatus === 'REJECTED' && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                      Rejected
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-semibold text-gray-500 mt-0.5">
                  Schedule a limited-time store discount on top of your selling price.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleFieldChange('discountActive', !formData.discountActive)}
                className={`relative w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  formData.discountActive ? 'bg-[#0b5cff]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    formData.discountActive ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {approvalStatus === 'REJECTED' && sd.rejectionReason && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-bold text-rose-700">
                Admin Note: {sd.rejectionReason}
              </div>
            )}

            {formData.discountActive && (
              <div className="space-y-3 pt-1 border-t border-blue-100">
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Type
                    </label>
                    <select
                      value={formData.discountType}
                      onChange={(e) => handleFieldChange('discountType', e.target.value)}
                      className="w-full h-10 px-2.5 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none cursor-pointer"
                    >
                      <option value="PERCENTAGE">Percent (%)</option>
                      <option value="FLAT">Flat (₹)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      {formData.discountType === 'FLAT' ? 'Off (₹)' : 'Off (%)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={formData.discountType === 'PERCENTAGE' ? '95' : undefined}
                      value={formData.discountValue}
                      onChange={(e) => handleFieldChange('discountValue', e.target.value)}
                      placeholder={formData.discountType === 'FLAT' ? '20' : '15'}
                      className="w-full h-10 px-3 bg-white border border-gray-200 rounded-xl font-black text-xs text-gray-900 outline-none focus:border-[#0b5cff]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Final Price (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.discountedPrice}
                      onChange={(e) => handleFieldChange('discountedPrice', e.target.value)}
                      placeholder="Auto"
                      className="w-full h-10 px-3 bg-white border border-gray-200 rounded-xl font-black text-xs text-emerald-700 outline-none focus:border-[#0b5cff]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.discountStartsAt}
                      onChange={(e) => handleFieldChange('discountStartsAt', e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.discountEndsAt}
                      onChange={(e) => handleFieldChange('discountEndsAt', e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Offer Badge Label (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={28}
                    value={formData.discountBadge}
                    onChange={(e) => handleFieldChange('discountBadge', e.target.value)}
                    placeholder="e.g. WEEKEND DEAL"
                    className="w-full h-10 px-3 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
              </div>
            )}

            {/* Live Price Preview Strip */}
            <div className="rounded-xl bg-white border border-blue-100 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-black text-gray-900">₹{previewFinal}</span>
                {numMrp > previewFinal && (
                  <span className="text-xs font-bold text-gray-400 line-through">₹{numMrp}</span>
                )}
                {previewOffPct > 0 ? (
                  <span className="text-[11px] font-black text-[#0b5cff] bg-blue-50 px-2 py-0.5 rounded-full">
                    {previewOffPct}% OFF on MRP
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-gray-400">No MRP discount</span>
                )}
              </div>

              {sd.isActive && (
                <button
                  type="button"
                  disabled={deactivating}
                  onClick={handleDeactivateDiscount}
                  className="text-[11px] font-black text-rose-600 hover:underline cursor-pointer shrink-0"
                >
                  {deactivating ? 'Stopping...' : 'Deactivate Deal'}
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
              Update Product Image (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="p-2 w-full border border-gray-200 bg-[#f6f7fb] rounded-xl text-xs font-bold cursor-pointer file:cursor-pointer file:bg-blue-50 file:text-blue-700 file:border-0 file:px-3.5 file:py-1.5 file:rounded-lg file:font-black hover:file:bg-blue-100 transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-black text-xs cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-[1.4] h-11 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white font-black text-xs cursor-pointer transition-colors shadow-md shadow-blue-500/20 disabled:opacity-60"
            >
              {saving ? 'Saving Pricing...' : 'Save Changes ✓'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ZippyCafeSection({ cart = [], addToCart, removeFromCart, onOpenCart }) {
  const CAFE_MENU = [
    {
      id: 'cafe-0',
      n: 'Cappuccino',
      p: 140,
      mrp: 175,
      tag: 'Bestseller',
      cat: 'Coffee',
      type: 'drink',
      meta: '250 ml · Double Shot Arabica',
      kcal: 120,
      rating: '4.9',
      reviews: '1.2k',
      etaMins: 8,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-1',
      n: 'Iced Latte',
      p: 165,
      mrp: 210,
      tag: 'Bestseller',
      cat: 'Coffee',
      type: 'drink',
      meta: '300 ml · Chilled Espresso',
      kcal: 145,
      rating: '4.9',
      reviews: '1.1k',
      etaMins: 7,
      under150: false,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-2',
      n: 'Vietnamese Cold Coffee',
      p: 170,
      mrp: 215,
      tag: 'Chef Special',
      cat: 'Coffee',
      type: 'drink',
      meta: '300 ml · Condensed Milk Brew',
      kcal: 195,
      rating: '4.9',
      reviews: '920',
      etaMins: 7,
      under150: false,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-3',
      n: 'Hazelnut Frappe',
      p: 195,
      mrp: 240,
      tag: null,
      cat: 'Coffee',
      type: 'drink',
      meta: '350 ml · Roasted Hazelnut',
      kcal: 240,
      rating: '4.8',
      reviews: '610',
      etaMins: 8,
      under150: false,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-4',
      n: 'Espresso Americano',
      p: 110,
      mrp: 140,
      tag: 'Zero Sugar',
      cat: 'Coffee',
      type: 'drink',
      meta: '250 ml · Single Origin Black',
      kcal: 15,
      rating: '4.8',
      reviews: '540',
      etaMins: 6,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-5',
      n: 'Adrak Masala Chai',
      p: 75,
      mrp: 95,
      tag: 'Bestseller',
      cat: 'Tea',
      type: 'drink',
      meta: '200 ml · Crushed Ginger & Assam',
      kcal: 95,
      rating: '4.9',
      reviews: '2.4k',
      etaMins: 6,
      under150: true,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-6',
      n: 'Elaichi Kadak Chai',
      p: 70,
      mrp: 90,
      tag: 'Value Pick',
      cat: 'Tea',
      type: 'drink',
      meta: '200 ml · Green Cardamom Brew',
      kcal: 90,
      rating: '4.8',
      reviews: '1.8k',
      etaMins: 6,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-7',
      n: 'Iced Peach Tea',
      p: 120,
      mrp: 150,
      tag: 'Refreshing',
      cat: 'Tea',
      type: 'drink',
      meta: '300 ml · Chilled Black Tea',
      kcal: 110,
      rating: '4.7',
      reviews: '480',
      etaMins: 7,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-8',
      n: 'Honey Lemon Green Tea',
      p: 95,
      mrp: 120,
      tag: 'Light',
      cat: 'Tea',
      type: 'drink',
      meta: '250 ml · Organic Whole Leaf',
      kcal: 35,
      rating: '4.7',
      reviews: '390',
      etaMins: 6,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-9',
      n: 'Bun Maska',
      p: 65,
      mrp: 85,
      tag: 'Bestseller',
      cat: 'Bread & Bakery',
      type: 'food',
      meta: '1 pc · Soft Brioche & Salted Butter',
      kcal: 230,
      rating: '4.9',
      reviews: '2.1k',
      etaMins: 6,
      under150: true,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-10',
      n: 'Butter Croissant',
      p: 160,
      mrp: 199,
      tag: 'Fresh Bake',
      cat: 'Bread & Bakery',
      type: 'food',
      meta: '1 pc · Flaky French Butter',
      kcal: 260,
      rating: '4.8',
      reviews: '890',
      etaMins: 8,
      under150: false,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-11',
      n: 'Classic Garlic Bread',
      p: 125,
      mrp: 160,
      tag: 'Bestseller',
      cat: 'Bread & Bakery',
      type: 'food',
      meta: '4 pcs · Herb Butter Baguette',
      kcal: 275,
      rating: '4.8',
      reviews: '790',
      etaMins: 8,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-12',
      n: 'Fudge Brownie',
      p: 120,
      mrp: 150,
      tag: 'Bestseller',
      cat: 'Bread & Bakery',
      type: 'food',
      meta: '1 pc · Warm Belgian Cocoa',
      kcal: 310,
      rating: '4.9',
      reviews: '1.5k',
      etaMins: 7,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-13',
      n: 'Blueberry Muffin',
      p: 135,
      mrp: 170,
      tag: null,
      cat: 'Bread & Bakery',
      type: 'food',
      meta: '1 pc · Soft Berry Crumb',
      kcal: 290,
      rating: '4.7',
      reviews: '430',
      etaMins: 8,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-14',
      n: 'Multigrain Toast & Butter',
      p: 90,
      mrp: 115,
      tag: 'Healthy',
      cat: 'Bread & Bakery',
      type: 'food',
      meta: '2 slices · Seeded Sourdough',
      kcal: 190,
      rating: '4.7',
      reviews: '360',
      etaMins: 6,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-15',
      n: 'Grill Cheese Sandwich',
      p: 190,
      mrp: 240,
      tag: 'Chef Special',
      cat: 'Snacks',
      type: 'food',
      meta: '2 pcs · Herb Cheese & Corn',
      kcal: 380,
      rating: '4.8',
      reviews: '910',
      etaMins: 10,
      under150: false,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-16',
      n: 'Veg Puff',
      p: 75,
      mrp: 95,
      tag: 'Value Pick',
      cat: 'Snacks',
      type: 'food',
      meta: '1 pc · Crispy Spiced Pastry',
      kcal: 220,
      rating: '4.7',
      reviews: '1.3k',
      etaMins: 6,
      under150: true,
      chefSpecial: false,
      i: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'cafe-17',
      n: 'Hot Chocolate',
      p: 155,
      mrp: 195,
      tag: 'Winter Pick',
      cat: 'Coffee',
      type: 'drink',
      meta: '250 ml · 70% Dark Cocoa',
      kcal: 210,
      rating: '4.8',
      reviews: '740',
      etaMins: 9,
      under150: false,
      chefSpecial: true,
      i: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=500&q=80',
    },
  ];

  const CAFE_COMBOS = [
    {
      id: 'combo-chai-bun',
      title: 'Chai & Bun Maska',
      subtitle: 'Adrak Masala Chai + Bun Maska',
      badge: 'Most Ordered',
      itemIds: ['cafe-5', 'cafe-9'],
      price: 140,
      mrp: 180,
      img: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=300&q=80',
    },
    {
      id: 'combo-coffee-croissant',
      title: 'Morning Coffee Pair',
      subtitle: 'Cappuccino + Butter Croissant',
      badge: 'Save ₹74',
      itemIds: ['cafe-0', 'cafe-10'],
      price: 300,
      mrp: 374,
      img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80',
    },
    {
      id: 'combo-cold-brownie',
      title: 'Cold Brew & Brownie',
      subtitle: 'Vietnamese Coffee + Fudge Brownie',
      badge: 'Bestseller',
      itemIds: ['cafe-2', 'cafe-12'],
      price: 290,
      mrp: 365,
      img: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=300&q=80',
    },
    {
      id: 'combo-tea-sandwich',
      title: 'Evening Snack Box',
      subtitle: 'Elaichi Chai + Grill Cheese Sandwich',
      badge: 'Chef Pair',
      itemIds: ['cafe-6', 'cafe-15'],
      price: 260,
      mrp: 330,
      img: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=300&q=80',
    },
  ];

  const SORT_OPTIONS = [
    { id: 'featured', label: 'Featured' },
    { id: 'price-asc', label: 'Price: Low to High' },
    { id: 'price-desc', label: 'Price: High to Low' },
    { id: 'rating', label: 'Top Rated' },
    { id: 'fastest', label: 'Fastest Prep' },
  ];

  const QUICK_FILTERS = [
    { id: 'UNDER150', label: 'Under ₹150' },
    { id: 'CHEF', label: 'Chef Specials' },
    { id: 'FAST', label: 'Under 7 Mins' },
    { id: 'LOWCAL', label: 'Low Cal' },
  ];

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const [quickFilter, setQuickFilter] = useState('NONE');
  const [viewMode, setViewMode] = useState('grid');
  const [customizingItem, setCustomizingItem] = useState(null);
  const [customSize, setCustomSize] = useState('Regular');
  const [customAddon, setCustomAddon] = useState('Standard');
  const [customLevel, setCustomLevel] = useState('Normal');
  const [customNote, setCustomNote] = useState('');
  const [comboToast, setComboToast] = useState('');

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('zippy_cafe_favs') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!customizingItem) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setCustomizingItem(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [customizingItem]);

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    const updated = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(updated);
    try {
      localStorage.setItem('zippy_cafe_favs', JSON.stringify(updated));
    } catch {}
  };

  const TABS = [
    'All',
    'Coffee',
    'Tea',
    'Bread & Bakery',
    'Snacks',
    'Bestsellers',
    `Saved (${favorites.length})`,
  ];

  const visibleItems = CAFE_MENU.filter((item) => {
    if (activeTab === 'Bestsellers' && item.tag !== 'Bestseller') return false;
    if (activeTab.startsWith('Saved') && !favorites.includes(item.id)) return false;
    if (
      activeTab !== 'All' &&
      activeTab !== 'Bestsellers' &&
      !activeTab.startsWith('Saved') &&
      item.cat !== activeTab
    ) {
      return false;
    }

    if (quickFilter === 'UNDER150' && !item.under150) return false;
    if (quickFilter === 'CHEF' && !item.chefSpecial) return false;
    if (quickFilter === 'FAST' && item.etaMins > 7) return false;
    if (quickFilter === 'LOWCAL' && item.kcal > 150) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.trim().toLowerCase();
      return (
        item.n.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.cat.toLowerCase().includes(q)
      );
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.p - b.p;
    if (sortBy === 'price-desc') return b.p - a.p;
    if (sortBy === 'rating') return Number(b.rating) - Number(a.rating);
    if (sortBy === 'fastest') return a.etaMins - b.etaMins;
    return 0;
  });

  const hasFiltersActive =
    activeTab !== 'All' ||
    searchQuery.trim() !== '' ||
    quickFilter !== 'NONE' ||
    sortBy !== 'featured';

  const resetAllFilters = () => {
    setActiveTab('All');
    setSearchQuery('');
    setQuickFilter('NONE');
    setSortBy('featured');
    setSortOpen(false);
  };

  const cafeCartItems = cart.filter((c) => c.category === 'Cafe');
  const cafeCartCount = cafeCartItems.reduce((sum, c) => sum + (c.quantity || 1), 0);
  const cafeCartTotal = cafeCartItems.reduce((sum, c) => sum + Number(c.price || 0) * (c.quantity || 1), 0);

  const FREEBIE_THRESHOLD = 350;
  const remainingForFreebie = Math.max(0, FREEBIE_THRESHOLD - cafeCartTotal);
  const freebieProgress = Math.min(100, Math.round((cafeCartTotal / FREEBIE_THRESHOLD) * 100));

  const openCustomizer = (item) => {
    setCustomizingItem(item);
    setCustomSize('Regular');
    setCustomAddon('Standard');
    setCustomLevel('Normal');
    setCustomNote('');
  };

  const getCustomExtraPrice = () => {
    let extra = 0;
    if (customSize === 'Large') extra += 40;
    if (customAddon === 'Oat Milk' || customAddon === 'Extra Butter / Cheese') extra += 30;
    if (customAddon === 'Almond Milk' || customAddon === 'Belgian Choco Dip') extra += 35;
    return extra;
  };

  const handleConfirmCustomAdd = () => {
    if (!customizingItem) return;
    const extra = getCustomExtraPrice();
    const cleanNote = customNote.trim();
    const isDefault = extra === 0 && customLevel === 'Normal' && !cleanNote;
    const finalId = isDefault
      ? customizingItem.id
      : `${customizingItem.id}-${customSize}-${customAddon}-${customLevel}-${cleanNote}`.toLowerCase().replace(/\s+/g, '');
    const details = [customSize, customAddon, customLevel, cleanNote].filter(Boolean).join(', ');
    const suffix = isDefault ? '' : ` (${details})`;

    addToCart({
      id: finalId,
      title: `${customizingItem.n}${suffix}`,
      price: customizingItem.p + extra,
      imagePath: customizingItem.i,
      category: 'Cafe',
    });

    setCustomizingItem(null);
  };

  const handleAddCombo = (combo) => {
    combo.itemIds.forEach((itemId) => {
      const found = CAFE_MENU.find((m) => m.id === itemId);
      if (found) {
        addToCart({
          id: found.id,
          title: found.n,
          price: found.p,
          imagePath: found.i,
          category: 'Cafe',
        });
      }
    });
    setComboToast(`${combo.title} added to cart`);
    setTimeout(() => setComboToast(''), 2200);
  };

  const activeSortLabel = SORT_OPTIONS.find((o) => o.id === sortBy)?.label || 'Featured';

  return (
    <section className="w-full bg-[#f4f7fc] py-7 md:py-11 my-5 border-y border-gray-200/80">
      {comboToast && (
        <div className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[99999] bg-[#0f172a] text-white px-4 py-2.5 rounded-xl shadow-[0_14px_34px_rgba(15,23,42,0.28)] text-xs font-bold flex items-center gap-2 whitespace-nowrap">
          <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          {comboToast}
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-[#0b5cff] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(11,92,255,0.22)] shrink-0">
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl md:text-3xl font-black text-[#0f172a] tracking-tight leading-none truncate">
                    Zippy Cafe
                  </h2>
                  <span className="hidden sm:inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full text-[10px] font-bold text-emerald-700 shrink-0">
                    100% Pure Veg
                  </span>
                </div>
                <p className="text-[11px] md:text-xs text-slate-500 font-semibold mt-1 flex items-center gap-1.5 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Freshly Brewed · 6–10 mins · Pure Veg</span>
                </p>
              </div>
            </div>

            {cafeCartCount > 0 && onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="lg:hidden px-3 py-1.5 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-[11px] font-bold transition cursor-pointer shrink-0 flex items-center gap-1 tabular-nums shadow-xs"
              >
                <span>Bag ({cafeCartCount})</span>
                <span>· ₹{cafeCartTotal}</span>
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-1.5 flex items-center gap-1.5 shadow-2xs">
            <div className="relative flex-1 lg:w-64 min-w-0">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chai, coffee, bread..."
                className="w-full h-9 bg-[#f4f7fc] border border-transparent focus:border-[#0b5cff] focus:bg-white rounded-xl pl-9 pr-7 text-xs font-semibold text-gray-900 placeholder-slate-400 outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-4.5 h-4.5 rounded-full bg-gray-200/80 hover:bg-gray-300 text-gray-600 flex items-center justify-center cursor-pointer transition"
                  aria-label="Clear search"
                >
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setSortOpen(!sortOpen)}
                className={`h-9 px-2.5 sm:px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  sortOpen || sortBy !== 'featured'
                    ? 'bg-blue-50 border-[#0b5cff] text-[#0b5cff]'
                    : 'bg-[#f4f7fc] border-transparent text-gray-700 hover:bg-gray-100'
                }`}
                aria-label="Sort menu"
              >
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                </svg>
                <span className="hidden sm:inline">{activeSortLabel}</span>
                <svg className={`w-3 h-3 shrink-0 transition-transform ${sortOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl border border-gray-200/90 shadow-[0_14px_34px_rgba(15,23,42,0.14)] p-1.5 z-40">
                    {SORT_OPTIONS.map((opt) => {
                      const selected = sortBy === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSortBy(opt.id);
                            setSortOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                            selected ? 'bg-blue-50 text-[#0b5cff]' : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && (
                            <svg className="w-3.5 h-3.5 text-[#0b5cff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="hidden sm:flex items-center bg-[#f4f7fc] p-0.5 rounded-xl shrink-0 h-9">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${viewMode === 'grid' ? 'bg-white text-[#0b5cff] shadow-2xs' : 'text-slate-400 hover:text-gray-700'}`}
                aria-label="Grid view"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('scroll')}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${viewMode === 'scroll' ? 'bg-white text-[#0b5cff] shadow-2xs' : 'text-slate-400 hover:text-gray-700'}`}
                aria-label="Carousel view"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="mb-4 rounded-xl bg-white border border-gray-200/80 px-3 py-2 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
              <span className="flex items-center gap-1.5 text-gray-800 truncate">
                <svg className="w-3.5 h-3.5 text-[#0b5cff] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
                <span className="truncate">
                  {remainingForFreebie > 0
                    ? `Add ₹${remainingForFreebie} more for a free Choco-Chip Cookie`
                    : 'Free Choco-Chip Cookie unlocked'}
                </span>
              </span>
              <span className="text-[#0b5cff] tabular-nums ml-2 shrink-0">{freebieProgress}%</span>
            </div>
            <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0b5cff] rounded-full transition-all duration-500"
                style={{ width: `${freebieProgress}%` }}
              />
            </div>
          </div>

          {cafeCartCount > 0 && onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="hidden lg:flex px-3.5 py-1.5 rounded-lg bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer shrink-0 items-center gap-1.5 tabular-nums"
            >
              <span>Cafe Bag ({cafeCartCount}) · ₹{cafeCartTotal}</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold text-[#0f172a] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0b5cff]" />
              Coffee, Tea & Bread Combos
            </h3>
            <span className="text-[10px] font-semibold text-slate-400">One-tap pairing</span>
          </div>

          <div className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 hide-scroll pb-0.5">
            {CAFE_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className="min-w-[255px] sm:min-w-0 rounded-2xl bg-white border border-gray-200/80 hover:border-[#0b5cff] p-2.5 flex items-center gap-2.5 transition shadow-2xs shrink-0"
              >
                <img
                  src={combo.img}
                  alt={combo.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80';
                  }}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-gray-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#0b5cff] px-1.5 py-0.5 rounded">
                      {combo.badge}
                    </span>
                    <span className="text-[10px] text-gray-400 line-through tabular-nums">₹{combo.mrp}</span>
                  </div>
                  <p className="text-[12.5px] font-bold text-[#0f172a] truncate leading-tight">{combo.title}</p>
                  <p className="text-[10.5px] text-slate-500 truncate mt-0.5">{combo.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddCombo(combo)}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-[11px] font-extrabold transition cursor-pointer shrink-0 tabular-nums"
                >
                  + ₹{combo.price}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scroll">
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[11.5px] font-bold transition cursor-pointer border shrink-0 ${
                    active
                      ? 'bg-[#0b5cff] text-white border-[#0b5cff] shadow-[0_3px_10px_rgba(11,92,255,0.2)]'
                      : 'bg-white text-slate-600 border-gray-200/90 hover:border-[#0b5cff] hover:text-[#0b5cff]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto hide-scroll">
              {QUICK_FILTERS.map((qf) => {
                const active = quickFilter === qf.id;
                return (
                  <button
                    key={qf.id}
                    type="button"
                    onClick={() => setQuickFilter(active ? 'NONE' : qf.id)}
                    className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition cursor-pointer shrink-0 ${
                      active
                        ? 'bg-[#0f172a] border-[#0f172a] text-white'
                        : 'bg-white/80 border-gray-200/80 text-slate-600 hover:border-gray-300'
                    }`}
                  >
                    {qf.label}
                  </button>
                );
              })}
            </div>

            {hasFiltersActive && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 px-1.5 py-0.5 cursor-pointer shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="rounded-2xl bg-white border border-gray-200/80 py-14 px-4 text-center">
            <p className="text-sm font-bold text-[#0f172a]">No cafe items match your filter</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">Reset filters to explore the full Zippy Cafe menu.</p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-4 py-2 rounded-xl bg-[#0b5cff] text-white text-xs font-bold cursor-pointer"
            >
              Reset Menu
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'scroll'
                ? 'flex overflow-x-auto snap-x hide-scroll gap-3 pb-3'
                : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 pb-2'
            }
          >
            {visibleItems.map((item) => {
              const cafeId = item.id;
              const cafeProduct = { id: cafeId, title: item.n, price: item.p, imagePath: item.i, category: 'Cafe' };
              const cartItem = cart.find((c) => (c._id || c.id) === cafeId);
              const isFav = favorites.includes(cafeId);

              return (
                <div
                  key={cafeId}
                  className={`${
                    viewMode === 'scroll' ? 'min-w-[175px] w-[175px] md:min-w-[205px] md:w-[205px] snap-start shrink-0' : 'w-full'
                  } bg-white rounded-2xl border border-gray-200/80 hover:border-[#0b5cff] hover:shadow-[0_10px_24px_-10px_rgba(15,23,42,0.12)] transition-all duration-200 group flex flex-col overflow-hidden`}
                >
                  <div
                    onClick={() => openCustomizer(item)}
                    className="h-32 md:h-36 w-full overflow-hidden relative bg-gray-100 cursor-pointer"
                  >
                    <img
                      src={item.i}
                      alt={item.n}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-[4px] bg-white/95 border border-emerald-600 flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      </span>
                      {item.tag && (
                        <span className="bg-white/95 text-[#0f172a] text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded shadow-2xs">
                          {item.tag}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, cafeId)}
                      className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-sm transition cursor-pointer ${
                        isFav ? 'bg-rose-500 text-white' : 'bg-white/90 text-gray-500 hover:text-rose-500'
                      }`}
                      aria-label="Save favorite"
                    >
                      <svg className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>

                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 bg-white/95 text-[#0f172a] text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-2xs">
                        <svg className="w-2.5 h-2.5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        {item.rating}
                        <span className="text-slate-400 font-medium">({item.reviews})</span>
                      </span>
                      <span className="text-[10px] font-bold text-white bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded-md">
                        {item.etaMins}m
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[13px] font-bold text-[#0f172a] truncate leading-snug">
                        {item.n}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                        {item.meta}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-[10px] font-semibold text-slate-400">{item.kcal} kcal</span>
                        <button
                          type="button"
                          onClick={() => openCustomizer(item)}
                          className="text-[10px] font-bold text-[#0b5cff] hover:text-blue-700 cursor-pointer"
                        >
                          Customise
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-gray-100">
                      <div className="flex flex-col tabular-nums leading-none">
                        <span className="font-extrabold text-[14px] text-[#0f172a]">₹{item.p}</span>
                        <span className="text-[10px] font-medium text-slate-400 line-through mt-0.5">₹{item.mrp}</span>
                      </div>

                      {cartItem && cartItem.quantity > 0 ? (
                        <div className="flex items-center bg-[#0b5cff] text-white rounded-lg h-7 px-0.5 shadow-xs">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeFromCart(cafeId); }}
                            className="w-6 h-full flex items-center justify-center hover:bg-white/15 rounded transition cursor-pointer"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                            </svg>
                          </button>
                          <span className="w-5 text-center text-xs font-bold tabular-nums">
                            {cartItem.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); addToCart(cafeProduct); }}
                            className="w-6 h-full flex items-center justify-center hover:bg-white/15 rounded transition cursor-pointer"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); addToCart(cafeProduct); }}
                          className="bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-[11px] font-extrabold px-3 rounded-lg transition cursor-pointer h-7 flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                          ADD
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {customizingItem && (
        <div
          className="fixed inset-0 z-[99999] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden"
          role="dialog"
          aria-modal="true"
          onClick={() => setCustomizingItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[88dvh] flex flex-col bg-white border border-gray-200 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl text-[#0f172a]"
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={customizingItem.i}
                  alt={customizingItem.n}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-gray-200"
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold text-[#0f172a] truncate">{customizingItem.n}</h4>
                  <p className="text-[11px] text-slate-500 truncate">{customizingItem.meta}</p>
                  <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-slate-400">
                    <span>{customizingItem.kcal} kcal</span>
                    <span>·</span>
                    <span>{customizingItem.etaMins} min prep</span>
                    <span>·</span>
                    <span className="text-amber-600">{customizingItem.rating} rated</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingItem(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer shrink-0"
                aria-label="Close customiser"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto overscroll-contain flex-1">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Portion Size</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Regular', extra: 'Included' },
                    { label: 'Large', extra: '+₹40' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setCustomSize(opt.label)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                        customSize === opt.label
                          ? 'bg-blue-50 border-[#0b5cff] text-[#0b5cff]'
                          : 'bg-[#f4f7fc] border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="text-[11px] font-semibold opacity-80">{opt.extra}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {customizingItem.type === 'drink' ? 'Milk Preference' : 'Add-On Spread / Dip'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(customizingItem.type === 'drink'
                    ? [
                        { label: 'Standard', extra: 'Free' },
                        { label: 'Oat Milk', extra: '+₹30' },
                        { label: 'Almond Milk', extra: '+₹35' },
                      ]
                    : [
                        { label: 'Standard', extra: 'Free' },
                        { label: 'Extra Butter / Cheese', extra: '+₹30' },
                        { label: 'Belgian Choco Dip', extra: '+₹35' },
                      ]
                  ).map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setCustomAddon(opt.label)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        customAddon === opt.label
                          ? 'bg-blue-50 border-[#0b5cff] text-[#0b5cff]'
                          : 'bg-[#f4f7fc] border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-[11px] font-bold block leading-tight">{opt.label}</span>
                      <span className="text-[10px] opacity-75 mt-0.5 block">{opt.extra}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {customizingItem.type === 'drink' ? 'Sugar Level' : 'Serving Preference'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(customizingItem.type === 'drink'
                    ? ['Normal', 'Less Sugar', 'No Sugar']
                    : ['Normal', 'Extra Warm', 'Crispy']
                  ).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCustomLevel(lvl)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        customLevel === lvl
                          ? 'bg-blue-50 border-[#0b5cff] text-[#0b5cff]'
                          : 'bg-[#f4f7fc] border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Preparation Note (Optional)
                </p>
                <input
                  type="text"
                  maxLength={60}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder={customizingItem.type === 'drink' ? 'e.g. Extra hot, less ice...' : 'e.g. Extra crispy, no oregano...'}
                  className="w-full h-10 bg-[#f4f7fc] border border-gray-200 focus:border-[#0b5cff] focus:bg-white rounded-xl px-3 text-xs font-semibold text-gray-900 placeholder-slate-400 outline-none transition"
                />
              </div>
            </div>

            <div className="px-4 pt-3 pb-32 sm:pb-4 border-t border-gray-100 bg-[#f8fafc] shrink-0">
              <button
                type="button"
                onClick={handleConfirmCustomAdd}
                className="w-full py-3 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-sm font-bold transition cursor-pointer flex items-center justify-between px-4 tabular-nums shadow-[0_8px_20px_rgba(11,92,255,0.25)]"
              >
                <span>Add Customised Item</span>
                <span>₹{customizingItem.p + getCustomExtraPrice()}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function CartDrawer({ cart, setCart, user, setIsCartOpen, setIsAuthOpen, addToCart, removeFromCart, startTracking, setIsPaying, selectedAddress, onOpenAddressModal, walletBalance = 0, refreshWallet }) {
  const localSubtotal = cart.reduce((total, item) => total + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
  const localMrpTotal = cart.reduce(
    (total, item) =>
      total + (Math.max(Number(item.mrp || 0), Number(item.price || 0)) * Number(item.quantity || 1)),
    0
  );
  const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const activeUserId = user?._id || user?.id || user?.email || '';
  const cartSignature = cart
    .map((i) => `${i._id || i.id || i.title}:${i.quantity}`)
    .join('|');

  const [scratched, setScratched] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [discount, setDiscount] = useState(0);

  const [deliveryNote, setDeliveryNote] = useState('');
  const [noBag, setNoBag] = useState(false);
  const [showBillDetails, setShowBillDetails] = useState(true);

  const [tipAmount, setTipAmount] = useState(0);
  const [isCustomTip, setIsCustomTip] = useState(false);
  const [customTipInput, setCustomTipInput] = useState('');

  // Server-Side Authoritative Cart Pricing State
  const [serverPricing, setServerPricing] = useState(null);
  const [syncingPricing, setSyncingPricing] = useState(false);

  // Dynamic Coupon State
  const [liveCoupons, setLiveCoupons] = useState([]);
  const [bestCoupon, setBestCoupon] = useState(null);
  const [loadingCoupons, setLoadingCoupons] = useState(false);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const [gstinInput, setGstinInput] = useState('');
  const [businessNameInput, setBusinessNameInput] = useState('');
  const [savedGstin, setSavedGstin] = useState(null);
  const [gstinError, setGstinError] = useState('');

  const [upsellProducts, setUpsellProducts] = useState([]);
  const [openSection, setOpenSection] = useState(null); // 'coupons' | 'reward' | 'tip' | 'instructions' | 'gstin' | null
  const [useWallet, setUseWallet] = useState(false);

  const appliedCouponCode = appliedCoupon?.code || '';

  const toggleSection = (key) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const closeCart = () => {
    setIsPaying?.(false);
    setIsCartOpen(false);
  };

  const handleClearCart = () => {
    setCart([]);
    setServerPricing(null);
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
    setTipAmount(0);
    setIsCustomTip(false);
    setCustomTipInput('');
    setUseWallet(false);
    setOpenSection(null);
  };

  const deleteItemFromCart = (item) => {
    const targetId = item._id || item.id || item.title;
    setCart((prev) => prev.filter((c) => (c._id || c.id || c.title) !== targetId));
  };

  const TIP_OPTIONS = [
    { amount: 10, label: '₹10', tag: null },
    { amount: 20, label: '₹20', tag: 'Popular' },
    { amount: 30, label: '₹30', tag: null },
    { amount: 50, label: '₹50', tag: null },
  ];

  const DELIVERY_INSTRUCTIONS = [
    {
      id: 'door',
      label: 'Leave at door',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      id: 'call',
      label: 'Avoid calling',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
        </svg>
      ),
    },
    {
      id: 'bell',
      label: "Don't ring bell",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
    },
    {
      id: 'guard',
      label: 'Leave with guard',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
  ];

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsPaying?.(false);
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setIsCartOpen, setIsPaying]);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/products/all`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setUpsellProducts(data.filter((p) => p.inStock !== false).slice(0, 12));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Real-time Server-Side Cart Pricing Sync (MRP, Seller Deals, Flash/Festival, BOGO, Delivery & Stacking)
  useEffect(() => {
    if (cart.length === 0) {
      setServerPricing(null);
      return;
    }

    let active = true;
    setSyncingPricing(true);

    fetch(`${API_URL}/promotions/preview-cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cart,
        couponCode: appliedCouponCode,
        userId: activeUserId || null,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.valid) return;
        setServerPricing(data);

        if (appliedCouponCode) {
          if (data.couponError) {
            setAppliedCoupon(null);
            setCouponError(data.couponError);
          } else if (data.couponApplied) {
            setAppliedCoupon((prev) => ({
              ...(prev || {}),
              ...data.couponApplied,
              discountAmount: Number(data.couponDiscount || 0),
              freeDelivery: Boolean(data.freeDeliveryByCoupon),
            }));
            setCouponError('');
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setSyncingPricing(false);
      });

    return () => {
      active = false;
    };
  }, [cartSignature, appliedCouponCode, activeUserId]);

  // Derived Authoritative Pricing Values (with safe fallback while syncing)
  const FREE_DELIVERY_THRESHOLD = Number(serverPricing?.settings?.freeDeliveryThreshold ?? 199);
  const standardDeliveryFee = Number(serverPricing?.settings?.defaultDeliveryFee ?? 25);

  const mrpTotal = Math.round(Number(serverPricing?.mrpTotal ?? localMrpTotal));
  const subtotalBeforeBogo = Math.round(Number(serverPricing?.subtotalBeforeBogo ?? localSubtotal));
  const bogoSavings = Math.round(Number(serverPricing?.bogoSavings ?? 0));
  const inrTotal = Math.round(Number(serverPricing?.subtotalAfterPromos ?? localSubtotal));
  const itemOfferSavings = Math.max(0, Math.round(Number(serverPricing?.itemOfferSavings ?? Math.max(0, mrpTotal - subtotalBeforeBogo))));
  const appliedPromotions = Array.isArray(serverPricing?.appliedPromotions) ? serverPricing.appliedPromotions : [];
  const stockErrors = Array.isArray(serverPricing?.stockErrors) ? serverPricing.stockErrors : [];
const hasStockIssues = Boolean(serverPricing?.hasStockIssues || stockErrors.length > 0);

  const baseDeliveryFee =
    serverPricing?.baseDeliveryFee !== undefined
      ? Number(serverPricing.baseDeliveryFee)
      : inrTotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : standardDeliveryFee;

  useEffect(() => {
    if (!scratched) {
      const maxWin = Math.min(50, Math.floor(inrTotal));
      const luckyAmount = maxWin > 0 ? Math.floor(Math.random() * maxWin) + 1 : 0;
      setWinAmount(luckyAmount);
    }
  }, [scratched, inrTotal]);

  // Real-time fetch of eligible coupons & best offer whenever cart subtotal or user changes
  useEffect(() => {
    if (inrTotal <= 0) {
      setLiveCoupons([]);
      setBestCoupon(null);
      return;
    }

    let active = true;
    setLoadingCoupons(true);

    fetch(`${API_URL}/coupons/best`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subtotal: inrTotal,
        deliveryFee: baseDeliveryFee,
        userId: activeUserId || null,
      }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!active) return;
        setBestCoupon(data?.best || null);
        setLiveCoupons(Array.isArray(data?.coupons) ? data.coupons : []);
      })
      .catch(() => {
        if (!active) return;
        const query = activeUserId ? `?userId=${encodeURIComponent(activeUserId)}` : '';
        fetch(`${API_URL}/coupons${query}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((list) => {
            if (!active || !Array.isArray(list)) return;
            setLiveCoupons(
              list.map((c) => ({
                ...c,
                eligible: !c.alreadyUsed && inrTotal >= (c.minOrderAmount || 0),
                discountAmount: 0,
                reason: c.alreadyUsed
                  ? 'Already used (single-use coupon)'
                  : inrTotal < (c.minOrderAmount || 0)
                  ? `Add ₹${Math.ceil((c.minOrderAmount || 0) - inrTotal)} more (Min order ₹${c.minOrderAmount})`
                  : c.description || 'Eligible on this order',
              }))
            );
          })
          .catch(() => {
            if (active) setLiveCoupons([]);
          });
      })
      .finally(() => {
        if (active) setLoadingCoupons(false);
      });

    return () => {
      active = false;
    };
  }, [inrTotal, baseDeliveryFee, activeUserId]);

  const handleScratch = () => {
    setScratched(true);
    setDiscount(winAmount);
  };

  // Validate coupon through authoritative preview-cart so stacking rules + expiry + limits are enforced
  const applyCouponByCode = async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a coupon code');
      return;
    }

    setValidatingCoupon(true);
    setCouponError('');

    try {
      const res = await fetch(`${API_URL}/promotions/preview-cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart,
          couponCode: code,
          userId: activeUserId || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.valid) {
        setCouponError(data?.message || 'Could not verify coupon right now.');
        return;
      }

      if (data.couponError || !data.couponApplied) {
        setCouponError(data.couponError || 'Invalid or ineligible coupon code');
        return;
      }

      setServerPricing(data);
      const matchedLive = liveCoupons.find((c) => c.code === data.couponApplied.code);
      setAppliedCoupon({
        ...(matchedLive || {}),
        ...data.couponApplied,
        discountAmount: Number(data.couponDiscount || 0),
        freeDelivery: Boolean(data.freeDeliveryByCoupon),
      });
      setCouponInput(data.couponApplied.code);
      setCouponError('');
    } catch (err) {
      console.error('Coupon validate error:', err);
      setCouponError('Could not verify coupon right now. Try again.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  const handleSelectTip = (amount) => {
    setIsCustomTip(false);
    setCustomTipInput('');
    setTipAmount((prev) => (prev === amount ? 0 : amount));
  };

  const handleApplyCustomTip = () => {
    const parsed = parseInt(customTipInput, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 500) {
      setTipAmount(parsed);
      setIsCustomTip(false);
    } else {
      setTipAmount(0);
      setCustomTipInput('');
      setIsCustomTip(false);
    }
  };

  const handleSaveGstin = () => {
    const clean = gstinInput.trim().toUpperCase();
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(clean)) {
      setGstinError('Enter a valid 15-character GSTIN (e.g. 10ABCDE1234F1Z5)');
      return;
    }
    setSavedGstin({
      number: clean,
      businessName: businessNameInput.trim() || 'Registered Business',
    });
    setGstinError('');
    setOpenSection(null);
  };

  const handleRemoveGstin = () => {
    setSavedGstin(null);
    setGstinInput('');
    setBusinessNameInput('');
    setGstinError('');
  };

  // Price & Free Delivery Calculations (100% Real Server Math)
  const actualDiscount = scratched ? Math.min(discount, inrTotal) : 0;
  const couponDiscount =
    appliedCoupon && !appliedCoupon.freeDelivery
      ? Number(serverPricing?.couponDiscount ?? appliedCoupon.discountAmount ?? 0)
      : 0;
  const cappedCouponDiscount = Math.min(couponDiscount, Math.max(0, inrTotal - actualDiscount));

  const isFreeDeliveryUnlocked =
    serverPricing?.freeDelivery !== undefined
      ? Boolean(serverPricing.freeDelivery)
      : inrTotal >= FREE_DELIVERY_THRESHOLD || Boolean(appliedCoupon?.freeDelivery);
  const effectiveDeliveryFee =
    serverPricing?.deliveryFee !== undefined
      ? Number(serverPricing.deliveryFee)
      : isFreeDeliveryUnlocked
      ? 0
      : standardDeliveryFee;
  const deliverySavings = Math.max(0, standardDeliveryFee - effectiveDeliveryFee);
  const amountToFreeDelivery = Math.max(0, Math.ceil(FREE_DELIVERY_THRESHOLD - inrTotal));
  const freeDeliveryProgress = isFreeDeliveryUnlocked
    ? 100
    : FREE_DELIVERY_THRESHOLD > 0
    ? Math.min(100, Math.round((inrTotal / FREE_DELIVERY_THRESHOLD) * 100))
    : 100;

  const finalAmount = parseFloat(
    Math.max(0, inrTotal - actualDiscount - cappedCouponDiscount + effectiveDeliveryFee + tipAmount).toFixed(2)
  );
  const totalSavings = Math.round(
    itemOfferSavings + bogoSavings + actualDiscount + cappedCouponDiscount + deliverySavings
  );

  // Lookup map of server-priced line items
  const pricedItemMap = new Map(
    (serverPricing?.items || []).map((pi) => [String(pi._id || pi.productId), pi])
  );

  const cartIds = new Set(cart.map((c) => c._id || c.id));
  const suggestedItems = upsellProducts.filter((p) => !cartIds.has(p._id || p.id)).slice(0, 6);

  const walletDeduction = useWallet && user ? Math.min(Number(walletBalance || 0), finalAmount) : 0;
  const payableAmount = Math.max(0, finalAmount - walletDeduction);

  const selectedInstructionLabel = DELIVERY_INSTRUCTIONS.find((d) => d.id === deliveryNote)?.label;

  const couponsStackingBlocked =
    appliedPromotions.length > 0 &&
    serverPricing?.settings?.allowOfferStackingWithCoupons === false;

  // Dynamic offer hint for top savings banner
  const nextLockedCoupon = liveCoupons
    .filter((c) => !c.eligible && (c.minOrderAmount || 0) > inrTotal)
    .sort((a, b) => (a.minOrderAmount || 0) - (b.minOrderAmount || 0))[0];

  const savingsBannerSubtext = appliedCoupon
    ? appliedCoupon.freeDelivery
      ? `${appliedCoupon.code} applied · Free delivery unlocked`
      : `${appliedCoupon.code} applied · Extra ₹${cappedCouponDiscount} off`
    : bogoSavings > 0
    ? `BOGO Offer active · Saving ₹${bogoSavings} automatically`
    : !couponsStackingBlocked && bestCoupon?.coupon
    ? `Apply ${bestCoupon.coupon.code} to save ₹${bestCoupon.discountAmount} more`
    : !couponsStackingBlocked && nextLockedCoupon
    ? `Add ₹${Math.ceil(nextLockedCoupon.minOrderAmount - inrTotal)} more to unlock ${nextLockedCoupon.code}`
    : appliedPromotions.length > 0
    ? `${appliedPromotions[0].title} active on your cart`
    : 'Real store pricing · No hidden fees';

  const handleCheckout = async () => {
    if (!user) {
      setIsPaying?.(false);
      setIsCartOpen(false);
      setIsAuthOpen(true);
      return;
    }

    if (!selectedAddress) {
      onOpenAddressModal?.();
      return;
    }

    const checkoutUserId = user._id || user.id || user.email;
    setIsPaying?.(true);

    // Authoritative pre-flight server pricing & offer/coupon expiry check before charging
    let checkoutFinalAmount = finalAmount;
    let checkoutDeliveryFee = baseDeliveryFee;

    try {
      const preRes = await fetch(`${API_URL}/promotions/preview-cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart,
          couponCode: appliedCoupon?.code || '',
          userId: checkoutUserId,
        }),
      });
      const preData = await preRes.json().catch(() => ({}));
      if (!preRes.ok || !preData?.valid) {
        setIsPaying?.(false);
        alert(preData?.message || 'Could not verify live prices. Please try again.');
        return;
      }

      setServerPricing(preData);

      if (preData.hasStockIssues && preData.stockErrors?.length > 0) {
     setIsPaying?.(false);
     alert(preData.stockErrors[0]);
     return;
   }

      if (appliedCoupon?.code && preData.couponError) {
        setIsPaying?.(false);
        setAppliedCoupon(null);
        setCouponError(preData.couponError);
        setOpenSection('coupons');
        alert(preData.couponError);
        return;
      }

      const freshGrand = Number(preData.grandTotal || 0);
      checkoutFinalAmount = parseFloat(
        Math.max(0, freshGrand - actualDiscount + tipAmount).toFixed(2)
      );
      checkoutDeliveryFee = Number(preData.deliveryFee ?? baseDeliveryFee);
    } catch (err) {
      console.error('Pre-checkout pricing check failed:', err);
      setIsPaying?.(false);
      alert('Network error verifying live prices. Please try again.');
      return;
    }

    if (checkoutFinalAmount <= 0) {
      setIsPaying?.(false);
      alert('Invalid order amount.');
      return;
    }

    const checkoutWalletDeduction =
      useWallet && user ? Math.min(Number(walletBalance || 0), checkoutFinalAmount) : 0;
    const checkoutPayable = Math.max(0, checkoutFinalAmount - checkoutWalletDeduction);

    // CASE 1: Wallet covers 100% of the order (No Razorpay needed)
    if (checkoutPayable === 0 && checkoutWalletDeduction > 0) {
      try {
        const debitRes = await fetch(`${API_URL}/wallet/debit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: checkoutUserId,
            amount: checkoutWalletDeduction,
            orderNote: `Paid for Zippy Order (${cart.length} items)`,
          }),
        });

        if (!debitRes.ok) {
          setIsPaying?.(false);
          alert('Insufficient wallet balance. Please refresh and try again.');
          return;
        }

        const orderRes = await fetch(`${API_URL}/orders/place`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName: selectedAddress.fullName || user.name,
            customerId: checkoutUserId,
            customerEmail: user?.email || '',
            totalAmount: checkoutFinalAmount,
            cart: cart,
            deliveryAddress: selectedAddress,
            deliveryNote: deliveryNote,
            paymentId: `ZIPPY_WALLET_${Date.now()}`,
            couponCode: appliedCoupon?.code || '',
            deliveryFee: checkoutDeliveryFee,
          }),
        });

        if (!orderRes.ok) {
          const errData = await orderRes.json().catch(() => ({}));
          setIsPaying?.(false);
          alert(errData.message || 'Order could not be placed. Please contact support if deducted.');
          return;
        }

        await refreshWallet?.();
        setIsPaying?.(false);
        setAppliedCoupon(null);
        setCouponInput('');
        setCart([]);
        setIsCartOpen(false);
        startTracking(`WALLET_${Date.now()}`);
      } catch (err) {
        console.error(err);
        setIsPaying?.(false);
        alert('Wallet payment failed. Please try again.');
      }
      return;
    }

    // CASE 2: Razorpay (Full or Remaining Balance after Wallet)
    const res = await loadRazorpayScript();
    if (!res) {
      setIsPaying?.(false);
      alert('Razorpay SDK failed to load. Are you online?');
      return;
    }

    try {
      const orderData = await fetch(`${API_URL}/payment/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: checkoutPayable }),
      }).then((t) => t.json());

      if (!orderData || !orderData.id) {
        setIsPaying?.(false);
        alert('Server error! Cannot start payment.');
        return;
      }

      const options = {
        key: 'rzp_test_T4Zw9v5VFk4BbP',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Zippy Groceries',
        description:
          checkoutWalletDeduction > 0
            ? `Remaining ₹${checkoutPayable} (₹${checkoutWalletDeduction} via Wallet)`
            : totalSavings > 0
            ? `Order total after ₹${totalSavings} Total Savings`
            : 'Zippy Express Grocery Order',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100',
        order_id: orderData.id,
        modal: {
          ondismiss: function () {
            setIsPaying?.(false);
          },
        },
        handler: async function (response) {
          const verifyData = await fetch(`${API_URL}/payment/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          if (verifyData.ok) {
            if (checkoutWalletDeduction > 0) {
              await fetch(`${API_URL}/wallet/debit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  userId: checkoutUserId,
                  amount: checkoutWalletDeduction,
                  orderNote: 'Partial Wallet Payment for Order',
                }),
              });
            }

            const orderRes = await fetch(`${API_URL}/orders/place`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerName: selectedAddress.fullName || user.name,
                customerId: checkoutUserId,
                customerEmail: user?.email || '',
                totalAmount: checkoutFinalAmount,
                cart: cart,
                deliveryAddress: selectedAddress,
                deliveryNote: deliveryNote,
                paymentId: response.razorpay_payment_id,
                couponCode: appliedCoupon?.code || '',
                deliveryFee: checkoutDeliveryFee,
              }),
            });

            if (!orderRes.ok) {
              const errData = await orderRes.json().catch(() => ({}));
              setIsPaying?.(false);
              alert(errData.message || 'Order placement error after payment.');
              return;
            }

            await refreshWallet?.();
            setIsPaying?.(false);
            setAppliedCoupon(null);
            setCouponInput('');
            setCart([]);
            setIsCartOpen(false);
            startTracking(response.razorpay_payment_id);
          } else {
            setIsPaying?.(false);
            alert('Payment Verification Failed!');
          }
        },
        prefill: {
          name: selectedAddress.fullName || user?.name || 'Zippy Customer',
          email: user?.email || 'customer@zippy.in',
          contact: selectedAddress.phone || user?.phone || '9999999999',
        },
        theme: { color: '#0b5cff' },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error(error);
      setIsPaying?.(false);
    }
  };

  return (
    <div
      className="animate-zippy-backdrop fixed inset-0 z-[200] flex justify-end bg-slate-950/55 backdrop-blur-sm overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="My Cart"
    >
      {/* Backdrop Click to Close (Laptop) */}
      <div className="hidden md:block flex-1 h-full cursor-pointer" onClick={closeCart} />

      {/* FULL-SCREEN ON MOBILE, FLOATING ROUNDED PANEL ON LAPTOP */}
      <div className="isolate w-full md:w-[448px] h-[100dvh] md:h-[calc(100dvh-1.5rem)] md:my-3 md:mr-3 rounded-none md:rounded-[1.75rem] bg-[#f4f7ff] md:border md:border-white/80 md:ring-1 md:ring-slate-900/5 shadow-[-16px_0_48px_rgba(15,23,42,0.20)] flex flex-col relative z-10 overflow-clip font-sans">

        {/* 1. CART HEADER: My Cart, Item Count & Clear All */}
        <div className="bg-white md:rounded-t-[1.75rem] px-4 py-3.5 flex items-center justify-between border-b border-slate-200/75 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={closeCart}
              className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-800 transition-colors cursor-pointer shrink-0"
              aria-label="Close cart"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-black text-slate-900 tracking-tight leading-none">
                  My Cart
                </h2>
                {totalItems > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#eef4ff] text-[#0b5cff] text-[11px] font-extrabold tabular-nums">
                    {totalItems} {totalItems === 1 ? 'item' : 'items'}
                  </span>
                )}
              </div>
              {totalItems > 0 && (
                <p className="text-[11px] font-semibold text-slate-500 mt-1 leading-none">
                  {syncingPricing ? 'Updating live offers...' : 'Delivery in 10 mins'}
                </p>
              )}
            </div>
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear All
            </button>
          )}
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto overscroll-contain hide-scroll md:rounded-b-[1.75rem] px-3.5 pt-3.5 pb-44 md:pb-32">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6 animate-fade-in-up">
              <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-4 border border-slate-200/80 text-slate-400 shadow-2xs">
                <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <p className="font-black text-[16px] text-slate-900">Your cart is empty</p>
              <p className="text-[12px] font-medium text-slate-500 mt-1 max-w-[230px]">
                Add fresh essentials from the store and get them delivered in 10 minutes.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#0b5cff] hover:bg-blue-700 text-white text-[13px] font-extrabold transition-colors cursor-pointer"
              >
                Browse Store
              </button>
            </div>
          ) : (
            <div className="space-y-3.5 animate-fade-in-up">
              {/* 2. SAVINGS BANNER (Real MRP + Platform Offers + BOGO + Coupons) */}
              <div className="rounded-2xl bg-gradient-to-r from-[#0b5cff] to-[#2563eb] p-3.5 text-white flex items-center justify-between gap-3 shadow-[0_8px_20px_rgba(11,92,255,0.18)]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-extrabold leading-tight truncate tabular-nums">
                      {totalSavings > 0
                        ? `You are saving ₹${totalSavings} on this order`
                        : 'Express 10-minute delivery ready'}
                    </p>
                    <p className="text-[11px] font-medium text-blue-100 mt-0.5 truncate">
                      {savingsBannerSubtext}
                    </p>
                  </div>
                </div>

                {!appliedCoupon && !couponsStackingBlocked && bestCoupon?.coupon ? (
                  <button
                    type="button"
                    onClick={() => applyCouponByCode(bestCoupon.coupon.code)}
                    disabled={validatingCoupon}
                    className="shrink-0 px-3 py-1.5 rounded-full bg-white text-[#0b5cff] hover:bg-blue-50 text-[11px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    Apply
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeCart}
                    className="shrink-0 px-3 py-1.5 rounded-full bg-white text-[#0b5cff] hover:bg-blue-50 text-[11px] font-extrabold transition-colors cursor-pointer"
                  >
                    + Add
                  </button>
                )}
              </div>

              {/* ACTIVE AUTO-APPLIED PLATFORM / BOGO / FREE-DELIVERY OFFERS STRIP */}
              {appliedPromotions.length > 0 && (
                <div className="bg-white rounded-2xl border border-blue-100 p-3 space-y-2 shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Active Offers Applied Automatically
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {appliedPromotions.map((promo) => (
                      <span
                        key={promo.id || promo.title}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border ${
                          promo.type === 'BOGO'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : promo.type === 'FLASH_SALE'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : promo.type === 'FESTIVAL_SALE'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : promo.type === 'FREE_DELIVERY'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-blue-50 text-[#0b5cff] border-blue-200'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {promo.badge || promo.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* LIVE STOCK ISSUE ALERT BANNER */}
           {hasStockIssues && (
             <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 space-y-1.5">
               <div className="flex items-center gap-2 text-rose-700">
                 <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                   <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
                 <p className="text-[12px] font-black">Stock updated — please adjust your cart</p>
               </div>
               <ul className="space-y-1 pl-5 list-disc text-[11px] font-bold text-rose-600">
                 {stockErrors.map((errMsg, idx) => (
                   <li key={idx}>{errMsg}</li>
                 ))}
               </ul>
             </div>
           )}

              {/* 3. FREE DELIVERY PROGRESS BAR */}
              <div className="bg-white rounded-2xl border border-slate-200/75 p-3.5 space-y-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isFreeDeliveryUnlocked
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-[#eef4ff] text-[#0b5cff]'
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                      </svg>
                    </span>
                    <p className="text-[12px] font-bold text-slate-800 truncate">
                      {isFreeDeliveryUnlocked ? (
                        <span className="text-emerald-700">
                          {serverPricing?.freeDeliveryByPromo
                            ? 'Free delivery unlocked via active promo!'
                            : 'Free delivery unlocked on this order'}
                        </span>
                      ) : (
                        <>
                          Add <span className="font-extrabold text-[#0b5cff] tabular-nums">₹{amountToFreeDelivery}</span> more for{' '}
                          <span className="font-extrabold text-slate-900">FREE delivery</span>
                        </>
                      )}
                    </p>
                  </div>

                  <span
                    className={`text-[10.5px] font-extrabold tabular-nums shrink-0 ${
                      isFreeDeliveryUnlocked ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  >
                    {freeDeliveryProgress}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      isFreeDeliveryUnlocked ? 'bg-emerald-500' : 'bg-[#0b5cff]'
                    }`}
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
              </div>

              {/* 4. PRODUCT CARDS (Real Server MRP, Real % OFF, BOGO Free Units & Offer Badges) */}
              <div className="space-y-2.5">
                {cart.map((item, index) => {
                  const keyId = String(item._id || item.id || '');
                  const priced = pricedItemMap.get(keyId);
                  const qty = Number(item.quantity || 1);

                  const unitPrice = Math.round(Number(priced?.finalUnitPrice ?? item.finalPrice ?? item.price ?? 0));
                  const unitMrp = Math.max(unitPrice, Math.round(Number(priced?.mrp ?? item.mrp ?? unitPrice)));
                  const lineMrp = Math.round(Number(priced?.lineMrp ?? unitMrp * qty));
                  const lineTotal = Math.round(Number(priced?.lineTotal ?? unitPrice * qty));
                  const itemDiscountPct =
                    priced?.discountPercent !== undefined
                      ? Number(priced.discountPercent)
                      : unitMrp > unitPrice
                      ? Math.round(((unitMrp - unitPrice) / unitMrp) * 100)
                      : 0;
                  const itemBogoFree = Number(priced?.bogoFreeUnits || 0);
                  const itemBogoDisc = Number(priced?.bogoDiscount || 0);
                  const offerBadge = priced?.appliedOfferBadge || '';
                  const maxStock =
                 priced?.availableStock !== undefined
                   ? Number(priced.availableStock)
                   : item.inStock === false
                   ? 0
                   : Math.max(0, Math.round(Number(item.stock ?? 25)));
               const itemStockIssue =
                 priced?.stockIssue ||
                 (maxStock <= 0
                   ? 'Out of stock'
                   : qty > maxStock
                   ? `Only ${maxStock} left`
                   : '');
               const atMaxStock = maxStock <= 0 || qty >= maxStock;

                  return (
                    <div
                      key={item._id || item.id || index}
                      className={`bg-white rounded-2xl border p-3 flex items-center gap-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] ${
                     itemStockIssue ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200/75'
                   }`}
                    >
                      {/* Larger Product Image */}
                      <div
                        className={`w-[72px] h-[72px] bg-[#f8faff] rounded-2xl flex items-center justify-center border border-slate-100 shrink-0 ${
                          item.category === 'Cafe' ? 'p-0 overflow-hidden' : 'p-2'
                        }`}
                      >
                        <img
                          src={getImgSrc(item.imagePath)}
                          className={`w-full h-full ${
                            item.category === 'Cafe' ? 'object-cover' : 'object-contain mix-blend-multiply'
                          }`}
                          alt={item.title}
                        />
                      </div>

                      {/* Product Info & Price */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="text-[13.5px] font-extrabold text-slate-900 leading-snug line-clamp-2">
                            {item.title}
                          </h5>

                          {/* Delete Item Button */}
                          <button
                            type="button"
                            onClick={() => deleteItemFromCart(item)}
                            className="w-7 h-7 -mt-0.5 -mr-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            aria-label={`Remove ${item.title}`}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          {itemDiscountPct > 0 && (
                            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                              {itemDiscountPct}% OFF
                            </span>
                          )}
                          {offerBadge && (
                            <span className="text-[9.5px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-50 text-[#0b5cff] border border-blue-200/70">
                              {offerBadge}
                            </span>
                          )}
                          {itemBogoFree > 0 && (
                            <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200/70">
                              {itemBogoFree} Free (-₹{itemBogoDisc})
                            </span>
                          )}
                          <span className="text-[11px] font-semibold text-slate-400">
                            ₹{unitPrice} / unit
                          </span>
                          {itemStockIssue ? (
                         <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200">
                           {maxStock <= 0 ? 'Out of Stock' : `Only ${maxStock} left`}
                         </span>
                       ) : maxStock > 0 && maxStock <= 5 ? (
                         <span className="text-[10px] font-extrabold text-amber-600">
                           Only {maxStock} left
                         </span>
                       ) : null}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5 tabular-nums">
                            <span className="text-[15px] font-black text-slate-900">₹{lineTotal}</span>
                            {lineMrp > lineTotal && (
                              <span className="text-[11.5px] font-semibold text-slate-400 line-through">₹{lineMrp}</span>
                            )}
                          </div>

                          {/* Quantity Stepper */}
                          <div className="flex items-center bg-[#0b5cff] text-white rounded-xl h-8 px-1 shadow-xs">
                            <button
                              type="button"
                              onClick={() => removeFromCart(item._id || item.id || item.title)}
                              className="w-6 h-full flex items-center justify-center hover:bg-white/15 rounded-lg cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                              </svg>
                            </button>
                            <span className="w-6 text-center text-[12.5px] font-extrabold tabular-nums">
                              {qty}
                            </span>
                            <button
                           type="button"
                           disabled={atMaxStock}
                           onClick={() => !atMaxStock && addToCart({ ...item, stock: maxStock })}
                           className="w-6 h-full flex items-center justify-center hover:bg-white/15 rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                           aria-label="Increase quantity"
                           title={atMaxStock ? `Max ${maxStock} available` : 'Increase quantity'}
                         >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* QUICK ADD UPSELL STRIP */}
              {suggestedItems.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/75 p-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-[13px] font-extrabold text-slate-900">Before you checkout</h4>
                    <span className="text-[11px] font-semibold text-slate-400">Quick add</span>
                  </div>
                  <div className="flex gap-2.5 overflow-x-auto hide-scroll pb-0.5">
                    {suggestedItems.map((prod) => (
                      <div
                        key={prod._id || prod.id}
                        className="w-[114px] shrink-0 rounded-xl border border-slate-200/80 p-2 flex flex-col justify-between bg-[#fafcff]"
                      >
                        <div>
                          <div className="h-16 w-full bg-white rounded-lg p-1.5 flex items-center justify-center mb-1.5 border border-slate-100">
                            <img
                              src={getImgSrc(prod.imagePath)}
                              alt={prod.title}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain mix-blend-multiply"
                            />
                          </div>
                          <p className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-tight min-h-[28px]">
                            {prod.title}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-1">
                          <span className="text-[12px] font-extrabold text-slate-900 tabular-nums">
                            ₹{Number(prod.finalPrice ?? prod.price ?? 0).toFixed(0)}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(prod)}
                            className="px-2 py-1 rounded-lg bg-[#eef4ff] hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white text-[10px] font-extrabold transition-colors cursor-pointer"
                          >
                            ADD
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. EXPANDABLE OFFERS & ORDER OPTIONS (CLEAN COLLAPSIBLE HUB) */}
              <div className="bg-white rounded-2xl border border-slate-200/75 overflow-hidden divide-y divide-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
                {/* 5A. LIVE DYNAMIC COUPONS & OFFERS */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSection('coupons')}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-extrabold text-slate-900 leading-tight">Coupons &amp; Offers</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {appliedCoupon
                            ? appliedCoupon.freeDelivery
                              ? `${appliedCoupon.code} · Free delivery`
                              : `${appliedCoupon.code} · Saved ₹${cappedCouponDiscount}`
                            : couponsStackingBlocked
                            ? 'Active sale offer applied (cannot stack with coupons)'
                            : loadingCoupons
                            ? 'Checking live offers...'
                            : liveCoupons.length > 0
                            ? `${liveCoupons.filter((c) => c.eligible).length || liveCoupons.length} live ${liveCoupons.length === 1 ? 'offer' : 'offers'} available`
                            : 'Enter a promo code'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {appliedCoupon ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold border border-emerald-200/70 tabular-nums">
                          {appliedCoupon.freeDelivery ? 'FREE DEL' : `-₹${cappedCouponDiscount}`}
                        </span>
                      ) : !couponsStackingBlocked && bestCoupon?.coupon ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#eef4ff] text-[#0b5cff] text-[10px] font-extrabold tabular-nums">
                          Save ₹{bestCoupon.discountAmount}
                        </span>
                      ) : null}
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${openSection === 'coupons' ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {openSection === 'coupons' && (
                    <div className="px-3.5 pb-3.5 pt-2 bg-[#fafcff] border-t border-slate-100 space-y-2.5">
                      {couponsStackingBlocked && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-bold text-amber-800">
                          A Flash/Festival offer is already active on your cart. Coupon stacking is disabled for this promotion.
                        </div>
                      )}

                      {appliedCoupon ? (
                        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3 py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-[12px] font-extrabold text-emerald-900 truncate">
                                {appliedCoupon.code} applied
                              </p>
                              {appliedCoupon.isSingleUse && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 uppercase">
                                  1x Use
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-medium text-emerald-700 truncate mt-0.5">
                              {appliedCoupon.freeDelivery
                                ? 'Free delivery unlocked on this order'
                                : `You saved ₹${cappedCouponDiscount} with this code`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={removeCoupon}
                            className="text-[11px] font-extrabold text-rose-600 hover:text-rose-700 px-2 py-1 cursor-pointer shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <>
                          {!couponsStackingBlocked && bestCoupon?.coupon && (
                            <div className="rounded-xl bg-[#eef4ff] border border-blue-200/80 px-3 py-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-extrabold text-[#0b5cff] uppercase tracking-wider">
                                  Best Offer for Your Cart
                                </p>
                                <p className="text-[12px] font-bold text-slate-900 truncate mt-0.5">
                                  {bestCoupon.coupon.code} · {bestCoupon.freeDelivery ? 'Free Delivery' : `Save ₹${bestCoupon.discountAmount}`}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={validatingCoupon}
                                onClick={() => applyCouponByCode(bestCoupon.coupon.code)}
                                className="px-3 py-1.5 rounded-lg bg-[#0b5cff] hover:bg-blue-700 text-white text-[11px] font-extrabold cursor-pointer shrink-0 disabled:opacity-60"
                              >
                                Apply
                              </button>
                            </div>
                          )}

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              applyCouponByCode(couponInput);
                            }}
                            className="flex gap-2"
                          >
                            <input
                              type="text"
                              value={couponInput}
                              onChange={(e) => {
                                setCouponInput(e.target.value.toUpperCase().replace(/\s+/g, ''));
                                setCouponError('');
                              }}
                              placeholder="Enter coupon code"
                              className="flex-1 h-9 bg-white border border-slate-200 focus:border-[#0b5cff] rounded-xl px-3 text-[12px] font-semibold text-slate-900 uppercase outline-none placeholder:normal-case placeholder:text-slate-400"
                            />
                            <button
                              type="submit"
                              disabled={validatingCoupon || !couponInput.trim()}
                              className="px-4 h-9 rounded-xl bg-slate-900 hover:bg-black text-white text-[12px] font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                            >
                              {validatingCoupon ? '...' : 'Apply'}
                            </button>
                          </form>
                        </>
                      )}

                      {couponError && <p className="text-[11px] font-semibold text-rose-600">{couponError}</p>}

                      {loadingCoupons ? (
                        <p className="text-[11px] font-semibold text-slate-400 text-center py-2">
                          Loading live coupons...
                        </p>
                      ) : liveCoupons.length === 0 ? (
                        <p className="text-[11px] font-medium text-slate-400 text-center py-2">
                          No active promo coupons right now.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {liveCoupons.map((c) => {
                            const isApplied = appliedCoupon?.code === c.code;
                            const eligible = Boolean(c.eligible) && !couponsStackingBlocked;
                            const badgeLabel =
                              c.discountType === 'FREE_DELIVERY'
                                ? 'Free Delivery'
                                : c.discountType === 'PERCENT'
                                ? `${c.discountValue}% OFF${c.maxDiscount ? ` up to ₹${c.maxDiscount}` : ''}`
                                : `Flat ₹${c.discountValue} OFF`;

                            return (
                              <div
                                key={c.code}
                                className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                                  isApplied
                                    ? 'bg-emerald-50/50 border-emerald-200'
                                    : eligible
                                    ? 'bg-white border-slate-200/80'
                                    : 'bg-slate-50/80 border-slate-200/60 opacity-80'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10.5px] font-extrabold tracking-wider px-2 py-0.5 rounded bg-[#f4f7ff] border border-dashed border-[#0b5cff] text-[#0b5cff]">
                                      {c.code}
                                    </span>
                                    <span className="text-[12px] font-bold text-slate-900">{badgeLabel}</span>
                                    {c.isSingleUse && (
                                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                                        1x / User
                                      </span>
                                    )}
                                  </div>
                                  <p className={`text-[11px] mt-1 ${eligible ? 'text-slate-500' : 'text-amber-700 font-semibold'}`}>
                                    {couponsStackingBlocked
                                      ? 'Cannot be combined with active sale offer'
                                      : eligible
                                      ? c.discountAmount > 0 && c.discountType !== 'FREE_DELIVERY'
                                        ? `Save ₹${c.discountAmount} · ${c.description || `Min order ₹${c.minOrderAmount || 0}`}`
                                        : c.description || c.reason
                                      : c.reason}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={!eligible || isApplied || validatingCoupon}
                                  onClick={() => applyCouponByCode(c.code)}
                                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 transition-colors ${
                                    isApplied
                                      ? 'bg-emerald-100 text-emerald-700 cursor-default'
                                      : eligible
                                      ? 'bg-[#0b5cff] hover:bg-blue-700 text-white cursor-pointer'
                                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  {isApplied ? 'Applied' : 'Apply'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 5B. SCRATCH & WIN REWARD */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSection('reward')}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-extrabold text-slate-900 leading-tight">Order Reward</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {scratched ? `₹${actualDiscount} discount applied` : 'Scratch & win up to ₹50 off'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          scratched
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                            : 'bg-[#eef4ff] text-[#0b5cff]'
                        }`}
                      >
                        {scratched ? `-₹${actualDiscount}` : '1 Unlocked'}
                      </span>
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${openSection === 'reward' ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {openSection === 'reward' && (
                    <div className="px-3.5 pb-3.5 pt-2 bg-[#fafcff] border-t border-slate-100">
                      {!scratched ? (
                        <button
                          type="button"
                          onClick={handleScratch}
                          className="w-full rounded-xl bg-white hover:bg-[#eef4ff] border border-dashed border-[#0b5cff]/40 px-3.5 py-3 flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <div className="text-left">
                            <p className="text-[12.5px] font-extrabold text-slate-900">Tap to reveal instant discount</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">Applies automatically to your grand total</p>
                          </div>
                          <span className="px-3 py-1.5 rounded-lg bg-[#0b5cff] text-white text-[11px] font-extrabold shrink-0">
                            Scratch
                          </span>
                        </button>
                      ) : (
                        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 px-3.5 py-2.5 flex items-center justify-between">
                          <div>
                            <p className="text-[12.5px] font-extrabold text-emerald-900">₹{winAmount} saved with reward</p>
                            <p className="text-[11px] text-emerald-700 mt-0.5">Applied to this order bill</p>
                          </div>
                          <span className="text-[13px] font-black text-emerald-700 tabular-nums">-₹{actualDiscount}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 5C. DELIVERY PARTNER TIP */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSection('tip')}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-extrabold text-slate-900 leading-tight">Tip Delivery Partner</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {tipAmount > 0 ? `₹${tipAmount} tip added · 100% goes to partner` : '100% goes directly to your rider'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {tipAmount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-extrabold border border-amber-200/70 tabular-nums">
                          ₹{tipAmount}
                        </span>
                      )}
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${openSection === 'tip' ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {openSection === 'tip' && (
                    <div className="px-3.5 pb-3.5 pt-2 bg-[#fafcff] border-t border-slate-100 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-500">Select a tip amount</span>
                        {tipAmount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setTipAmount(0);
                              setCustomTipInput('');
                              setIsCustomTip(false);
                            }}
                            className="text-[11px] font-bold text-rose-600 cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-5 gap-1.5">
                        {TIP_OPTIONS.map((opt) => {
                          const active = tipAmount === opt.amount && !isCustomTip;
                          return (
                            <button
                              key={opt.amount}
                              type="button"
                              onClick={() => handleSelectTip(opt.amount)}
                              className={`py-2 rounded-xl border text-[12px] font-bold transition-colors cursor-pointer tabular-nums flex flex-col items-center justify-center ${
                                active
                                  ? 'bg-[#eef4ff] border-[#0b5cff] text-[#0b5cff]'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {opt.tag && (
                                <span className="text-[8px] font-extrabold uppercase text-[#0b5cff] leading-none mt-0.5">
                                  {opt.tag}
                                </span>
                              )}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setIsCustomTip(!isCustomTip)}
                          className={`py-2 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer flex items-center justify-center ${
                            isCustomTip || (tipAmount > 0 && !TIP_OPTIONS.some((o) => o.amount === tipAmount))
                              ? 'bg-[#eef4ff] border-[#0b5cff] text-[#0b5cff]'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          Custom
                        </button>
                      </div>

                      {isCustomTip && (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            max="500"
                            value={customTipInput}
                            onChange={(e) => setCustomTipInput(e.target.value)}
                            placeholder="Enter amount (₹1 - ₹500)"
                            className="flex-1 h-9 bg-white border border-slate-200 focus:border-[#0b5cff] rounded-xl px-3 text-[12px] font-semibold text-slate-900 outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleApplyCustomTip}
                            className="px-4 h-9 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-[12px] font-bold transition-colors cursor-pointer shrink-0"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 5D. DELIVERY INSTRUCTIONS & ECO BAG */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSection('instructions')}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-extrabold text-slate-900 leading-tight">Delivery Instructions</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {selectedInstructionLabel
                            ? `${selectedInstructionLabel}${noBag ? ' · No paper bag' : ''}`
                            : noBag
                            ? 'No paper bag selected'
                            : 'Leave at door, avoid calling, eco bag'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {(deliveryNote || noBag) && (
                        <span className="px-2 py-0.5 rounded-full bg-[#eef4ff] text-[#0b5cff] text-[10px] font-extrabold">
                          Set
                        </span>
                      )}
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${openSection === 'instructions' ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {openSection === 'instructions' && (
                    <div className="px-3.5 pb-3.5 pt-2.5 bg-[#fafcff] border-t border-slate-100 space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        {DELIVERY_INSTRUCTIONS.map((opt) => {
                          const active = deliveryNote === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDeliveryNote(active ? '' : opt.id)}
                              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#eef4ff] border-[#0b5cff] text-[#0b5cff]'
                                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              {opt.icon}
                              <span className="text-[11.5px] font-bold leading-tight">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[12px] font-bold text-slate-900 leading-tight">I don&apos;t need a paper bag</p>
                          <p className="text-[10.5px] text-slate-500">Help us reduce packaging waste</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNoBag(!noBag)}
                          className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                            noBag ? 'bg-[#0b5cff] justify-end' : 'bg-slate-200 justify-start'
                          }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 5E. GSTIN BUSINESS INVOICE */}
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSection('gstin')}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-extrabold text-slate-900 leading-tight">GSTIN Business Invoice</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {savedGstin ? `${savedGstin.number} · ${savedGstin.businessName}` : 'Claim GST input tax credit'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {savedGstin && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold border border-emerald-200/70">
                          Added
                        </span>
                      )}
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${openSection === 'gstin' ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {openSection === 'gstin' && (
                    <div className="px-3.5 pb-3.5 pt-2.5 bg-[#fafcff] border-t border-slate-100 space-y-2.5">
                      {savedGstin ? (
                        <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[12px] font-extrabold text-slate-900 truncate">{savedGstin.number}</p>
                            <p className="text-[11px] text-slate-500 truncate">{savedGstin.businessName}</p>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveGstin}
                            className="text-[11px] font-extrabold text-rose-600 hover:text-rose-700 cursor-pointer shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <>
                          <input
                            type="text"
                            maxLength={15}
                            value={gstinInput}
                            onChange={(e) => {
                              setGstinInput(e.target.value.toUpperCase());
                              setGstinError('');
                            }}
                            placeholder="15-digit GSTIN (e.g. 10ABCDE1234F1Z5)"
                            className="w-full h-9 bg-white border border-slate-200 focus:border-[#0b5cff] rounded-xl px-3 text-[12px] font-semibold text-slate-900 uppercase outline-none placeholder:normal-case placeholder:text-slate-400"
                          />
                          <input
                            type="text"
                            value={businessNameInput}
                            onChange={(e) => setBusinessNameInput(e.target.value)}
                            placeholder="Registered Business Name (Optional)"
                            className="w-full h-9 bg-white border border-slate-200 focus:border-[#0b5cff] rounded-xl px-3 text-[12px] font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                          />
                          {gstinError && <p className="text-[11px] font-semibold text-rose-600">{gstinError}</p>}
                          <button
                            type="button"
                            onClick={handleSaveGstin}
                            className="w-full h-9 rounded-xl bg-slate-900 hover:bg-black text-white text-[12px] font-bold transition-colors cursor-pointer"
                          >
                            Save GSTIN Details
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 6. PRICE DETAILS (Real Server-Verified Bill Summary) */}
              <div className="bg-white rounded-2xl border border-slate-200/75 overflow-hidden shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
                <button
                  type="button"
                  onClick={() => setShowBillDetails(!showBillDetails)}
                  className="w-full px-3.5 py-3 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-[13px] font-extrabold text-slate-900">Price details</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!showBillDetails && (
                      <span className="text-[13px] font-black text-slate-900 tabular-nums">₹{finalAmount}</span>
                    )}
                    <svg
                      className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${showBillDetails ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {showBillDetails && (
                  <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 space-y-2 text-[12px] text-slate-600 tabular-nums">
                    <div className="flex justify-between items-center">
                      <span>Items total ({totalItems})</span>
                      <div className="flex items-center gap-1.5">
                        {mrpTotal > subtotalBeforeBogo && (
                          <span className="text-slate-400 line-through text-[11px]">₹{mrpTotal}</span>
                        )}
                        <span className="font-bold text-slate-900">₹{subtotalBeforeBogo}</span>
                      </div>
                    </div>

                    {bogoSavings > 0 && (
                      <div className="flex justify-between items-center text-purple-700 font-bold">
                        <span>BOGO offer savings</span>
                        <span>-₹{bogoSavings}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span>Delivery charge</span>
                      {effectiveDeliveryFee === 0 ? (
                        <div className="flex items-center gap-1.5">
                          {standardDeliveryFee > 0 && (
                            <span className="text-slate-400 line-through text-[11px]">₹{standardDeliveryFee}</span>
                          )}
                          <span className="font-extrabold text-emerald-600">FREE</span>
                        </div>
                      ) : (
                        <span className="font-bold text-slate-900">₹{effectiveDeliveryFee}</span>
                      )}
                    </div>

                    {cappedCouponDiscount > 0 && (
                      <div className="flex justify-between items-center text-emerald-700 font-bold">
                        <span>Coupon ({appliedCoupon?.code})</span>
                        <span>-₹{cappedCouponDiscount}</span>
                      </div>
                    )}

                    {actualDiscount > 0 && (
                      <div className="flex justify-between items-center text-emerald-700 font-bold">
                        <span>Order reward</span>
                        <span>-₹{actualDiscount}</span>
                      </div>
                    )}

                    {tipAmount > 0 && (
                      <div className="flex justify-between items-center text-slate-700">
                        <span>Delivery partner tip</span>
                        <span className="font-bold text-slate-900">₹{tipAmount}</span>
                      </div>
                    )}

                    <div className="border-t border-slate-100 pt-2.5 mt-1 flex justify-between items-center text-[14px] font-black text-slate-900">
                      <span>Grand total</span>
                      <span>₹{finalAmount}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* 7. MINIMAL 2-COLUMN PAYMENT METHOD SELECTOR */}
              {user && (() => {
                const bal = Number(walletBalance || 0);
                const hasBalance = bal > 0;
                const walletSelected = useWallet && hasBalance;
                const onlineSelected = !walletSelected;
                const remainingAfterOrder = Math.max(0, bal - walletDeduction);

                return (
                  <div className="pt-1 space-y-2.5">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                        Payment Method
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                        <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                          <path
                            fillRule="evenodd"
                            d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Encrypted
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* LEFT CARD: ZIPPY WALLET */}
                      <button
                        type="button"
                        disabled={!hasBalance}
                        onClick={() => setUseWallet(true)}
                        className={`rounded-[1.35rem] p-3.5 text-left transition-colors duration-150 flex flex-col justify-between min-h-[122px] ${
                          !hasBalance
                            ? 'bg-slate-50 border border-slate-200/80 opacity-60 cursor-not-allowed'
                            : walletSelected
                            ? 'bg-[#f4f8ff] border-2 border-[#0b5cff] shadow-[0_6px_18px_rgba(11,92,255,0.08)] cursor-pointer'
                            : 'bg-white border border-slate-200/90 hover:border-blue-300 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 w-full">
                          <span
                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 ${
                              walletSelected ? 'bg-[#0b5cff] text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                          </span>

                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150 ${
                              walletSelected ? 'bg-[#0b5cff] text-white' : 'bg-white border-2 border-slate-200'
                            }`}
                          >
                            {walletSelected && (
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </span>
                        </div>

                        <div className="mt-3.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[14px] font-black tracking-tight leading-none ${
                                walletSelected ? 'text-[#0b5cff]' : 'text-slate-900'
                              }`}
                            >
                              Wallet
                            </span>
                            <span
                              className={`text-[10.5px] font-extrabold px-2 py-0.5 rounded-md tabular-nums leading-tight ${
                                walletSelected
                                  ? 'bg-[#0b5cff] text-white'
                                  : hasBalance
                                  ? 'bg-[#eef4ff] text-[#0b5cff]'
                                  : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              ₹{bal}
                            </span>
                          </div>

                          <p
                            className={`text-[11px] font-bold mt-1.5 truncate ${
                              walletSelected ? 'text-[#0b5cff]' : 'text-slate-500'
                            }`}
                          >
                            {!hasBalance
                              ? 'Add money in Account'
                              : bal >= finalAmount
                              ? '1-tap instant pay'
                              : 'Split with UPI'}
                          </p>
                        </div>
                      </button>

                      {/* RIGHT CARD: UPI / CARDS */}
                      <button
                        type="button"
                        onClick={() => setUseWallet(false)}
                        className={`rounded-[1.35rem] p-3.5 text-left transition-colors duration-150 flex flex-col justify-between min-h-[122px] cursor-pointer ${
                          onlineSelected
                            ? 'bg-[#f4f8ff] border-2 border-[#0b5cff] shadow-[0_6px_18px_rgba(11,92,255,0.08)]'
                            : 'bg-white border border-slate-200/90 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 w-full">
                          <span
                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 ${
                              onlineSelected ? 'bg-[#0b5cff] text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                              <rect x="3" y="5" width="18" height="14" rx="2.5" />
                              <path strokeLinecap="round" d="M3 10h18M7 15h3" />
                            </svg>
                          </span>

                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150 ${
                              onlineSelected ? 'bg-[#0b5cff] text-white' : 'bg-white border-2 border-slate-200'
                            }`}
                          >
                            {onlineSelected && (
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </span>
                        </div>

                        <div className="mt-3.5">
                          <span
                            className={`text-[14px] font-black tracking-tight leading-none block ${
                              onlineSelected ? 'text-[#0b5cff]' : 'text-slate-900'
                            }`}
                          >
                            UPI / Cards
                          </span>
                          <p
                            className={`text-[11px] font-bold mt-1.5 truncate tabular-nums ${
                              onlineSelected ? 'text-[#0b5cff]' : 'text-slate-500'
                            }`}
                          >
                            GPay, PhonePe · ₹{finalAmount}
                          </p>
                        </div>
                      </button>
                    </div>

                    {/* REFINED WALLET SUMMARY BAR */}
                    {walletSelected && (
                      <div className="rounded-2xl bg-gradient-to-r from-[#ecfdf5] to-[#f0fdf9] border border-emerald-200/80 px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-extrabold text-emerald-950 leading-tight truncate tabular-nums">
                              {payableAmount === 0
                                ? `Paying ₹${walletDeduction} via Wallet`
                                : `₹${walletDeduction} Wallet + ₹${payableAmount} UPI`}
                            </p>
                            <p className="text-[10.5px] font-semibold text-emerald-700/85 leading-tight mt-0.5">
                              Instant checkout · Zero extra fee
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right px-2.5 py-1 rounded-xl bg-white border border-emerald-200/80 tabular-nums">
                          <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                            Balance left
                          </span>
                          <span className="block text-[11.5px] font-black text-emerald-700 leading-tight mt-0.5">
                            ₹{remainingAfterOrder}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 8. CANCELLATION POLICY NOTE */}
              <div className="mb-10 bg-red-50/75 rounded-2xl border border-red-200/75 p-3.5 flex items-start gap-2.5">
                <svg className="w-4 h-4 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="text-[10.5px] font-extrabold text-red-700 uppercase tracking-wide mb-0.5">
                    Note: Cancellation Policy
                  </p>
                  <p className="text-[11px] font-medium text-red-600 leading-relaxed">
                    Order cannot be cancelled once packed for delivery. In case of unexpected delays, a refund will be provided, if applicable.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FLOATING BOTTOM PILLS (ADDRESS + PLACE ORDER / PAY WITH WALLET) */}
        {cart.length > 0 && (
          <div className="pointer-events-none absolute bottom-0 inset-x-0 z-30 md:rounded-b-[1.75rem] bg-gradient-to-t from-[#f4f7ff] via-[#f4f7ff]/95 to-transparent pt-8 px-4 pb-[118px] md:pb-5">
            <div className="pointer-events-auto mx-auto w-full max-w-[368px] md:max-w-none flex items-center gap-2.5">
              {/* LEFT PILL: Address */}
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    setIsCartOpen(false);
                    setIsAuthOpen(true);
                  } else {
                    onOpenAddressModal?.();
                  }
                }}
                className="flex-1 min-w-0 h-[54px] rounded-full bg-white hover:bg-slate-50 active:scale-[0.98] border border-slate-200/90 shadow-[0_10px_26px_rgba(15,23,42,0.08),0_2px_6px_rgba(15,23,42,0.04)] pl-2 pr-3 flex items-center gap-2 text-left transition cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-extrabold text-slate-900 truncate leading-tight flex items-center gap-1">
                    <span className="truncate">
                      {selectedAddress
                        ? `${selectedAddress.label || 'Home'} · ${selectedAddress.area}`
                        : 'Add Address'}
                    </span>
                    <svg className="w-3 h-3 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[10px] font-semibold text-slate-500 truncate leading-none">
                      {selectedAddress ? `+91 ${selectedAddress.phone}` : 'Tap to set location'}
                    </span>
                  </div>
                </div>
              </button>

              {/* RIGHT PILL: Place Order / Pay with Wallet */}
           <button
             type="button"
             disabled={hasStockIssues}
             onClick={handleCheckout}
             className={`shrink-0 h-[54px] pl-4 pr-2 rounded-full text-white transition-all duration-150 flex items-center gap-3 group ${
               hasStockIssues
                 ? 'bg-slate-400 cursor-not-allowed shadow-none'
                 : 'bg-[#0b5cff] hover:bg-[#094bd6] active:scale-[0.96] shadow-[0_12px_26px_rgba(11,92,255,0.32)] cursor-pointer'
             }`}
           >
             <div className="text-left tabular-nums">
               <span className="text-[13px] font-extrabold block leading-none tracking-tight">
                 {hasStockIssues
                   ? 'Fix Stock'
                   : !user
                   ? 'Login'
                   : !selectedAddress
                   ? 'Add Address'
                   : useWallet && payableAmount === 0
                   ? 'Pay with Wallet'
                   : useWallet && walletDeduction > 0
                   ? 'Pay Remaining'
                   : 'Place Order'}
               </span>
               <span className="text-[10.5px] font-bold text-blue-100 block leading-none mt-1">
                 {hasStockIssues
                   ? 'Adjust qty'
                   : useWallet && payableAmount === 0
                   ? `₹${walletDeduction}`
                   : `₹${payableAmount}`}
               </span>
             </div>

             <span className={`w-9 h-9 rounded-full bg-white shadow-xs flex items-center justify-center shrink-0 transition-transform ${
               hasStockIssues ? 'text-slate-400' : 'text-[#0b5cff] group-hover:translate-x-0.5'
             }`}>
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
               </svg>
             </span>
           </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================
   FULL-PAGE ANIMATED AUTH COMPONENT (WEB + MOBILE)
========================================= */
function AuthComponent({ onLogin, onClose }) {
  const PHONE_EMAIL_CLIENT_ID = '16360123981617598702';

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [role, setRole] = useState('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneReady, setPhoneReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Animation states
  const [isClosing, setIsClosing] = useState(false);
  const [successUser, setSuccessUser] = useState(null);

  const phoneBtnContainerRef = React.useRef(null);
  const roleRef = React.useRef(role);

  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  // Strict scroll lock for desktop & mobile browsers
  useEffect(() => {
    const scrollY = window.scrollY;
    const prevStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
    };

    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevStyles.htmlOverflow;
      document.body.style.position = prevStyles.position;
      document.body.style.top = prevStyles.top;
      document.body.style.left = prevStyles.left;
      document.body.style.right = prevStyles.right;
      document.body.style.width = prevStyles.width;
      document.body.style.overflow = prevStyles.overflow;
      window.scrollTo(0, scrollY);
    };
  }, []);

  const handleCloseAnimated = () => {
    if (!onClose || isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 280);
  };

  const triggerSuccessAndLogin = (finalUser) => {
    setSuccessUser(finalUser);
    setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => {
        onLogin(finalUser);
      }, 280);
    }, 1150);
  };

  const syncWithBackend = async ({
    userEmail,
    userPassword,
    displayName,
    phoneNumber = '',
    photo = '',
    mode = 'auto',
  }) => {
    try {
      if (mode === 'login') {
        const loginRes = await fetch(
          `${API_URL}/auth/login?email=${encodeURIComponent(userEmail)}&password=${encodeURIComponent(userPassword)}`,
          { method: 'POST' }
        );
        if (loginRes.ok) {
          const userData = await loginRes.json();
          triggerSuccessAndLogin({
            ...userData,
            phone: phoneNumber || userData.phone,
            photo: photo || userData.photo,
          });
          return;
        }
        setErrorMsg('Invalid email or password. Try again or create a new account.');
        return;
      }

      if (mode === 'signup') {
        const regRes = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: displayName || 'Zippy User',
            email: userEmail,
            role: roleRef.current,
            password: userPassword,
          }),
        });

        if (!regRes.ok) {
          setErrorMsg('An account with this email may already exist. Try signing in.');
          return;
        }

        const newLoginRes = await fetch(
          `${API_URL}/auth/login?email=${encodeURIComponent(userEmail)}&password=${encodeURIComponent(userPassword)}`,
          { method: 'POST' }
        );
        if (newLoginRes.ok) {
          const userData = await newLoginRes.json();
          triggerSuccessAndLogin({
            ...userData,
            phone: phoneNumber || userData.phone,
            photo: photo || userData.photo,
          });
          return;
        }
        setErrorMsg('Account created, but auto-login failed. Please sign in.');
        return;
      }

      const loginRes = await fetch(
        `${API_URL}/auth/login?email=${encodeURIComponent(userEmail)}&password=${encodeURIComponent(userPassword)}`,
        { method: 'POST' }
      );

      if (loginRes.ok) {
        const userData = await loginRes.json();
        triggerSuccessAndLogin({
          ...userData,
          phone: phoneNumber || userData.phone,
          photo: photo || userData.photo,
        });
        return;
      }

      const regRes = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: displayName || 'Zippy User',
          email: userEmail,
          role: roleRef.current,
          password: userPassword,
        }),
      });

      if (regRes.ok) {
        const newLoginRes = await fetch(
          `${API_URL}/auth/login?email=${encodeURIComponent(userEmail)}&password=${encodeURIComponent(userPassword)}`,
          { method: 'POST' }
        );
        if (newLoginRes.ok) {
          const userData = await newLoginRes.json();
          triggerSuccessAndLogin({
            ...userData,
            phone: phoneNumber || userData.phone,
            photo: photo || userData.photo,
          });
          return;
        }
      }

      setErrorMsg('Could not sync account with server. Please try again.');
    } catch (error) {
      console.error('Auth Sync Error:', error);
      setErrorMsg('Server unreachable. Check if your backend is running.');
    }
  };

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://www.phone.email/sign_in_button_v1.js';
    script.async = true;
    script.onload = () => setPhoneReady(true);
    document.body.appendChild(script);

    window.phoneEmailListener = async (userObj) => {
      try {
        setLoading(true);
        setErrorMsg('');
        const res = await fetch(userObj.user_json_url);
        const data = await res.json();

        const rawPhone = data.user_phone_number || '';
        const fullPhone = `${data.user_country_code || ''}${rawPhone}`;
        const fullName = data.user_first_name
          ? `${data.user_first_name} ${data.user_last_name || ''}`.trim()
          : 'Zippy User';

        await syncWithBackend({
          userEmail: `${rawPhone}@zippy.com`,
          userPassword: rawPhone,
          displayName: fullName,
          phoneNumber: fullPhone,
          mode: 'auto',
        });
      } catch (err) {
        console.error('Phone OTP Error:', err);
        setErrorMsg('Phone verification failed. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
      delete window.phoneEmailListener;
    };
  }, []);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter your email and password.');
      return;
    }
    if (authMode === 'signup' && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    await syncWithBackend({
      userEmail: email.trim().toLowerCase(),
      userPassword: password,
      displayName: name.trim() || 'Zippy User',
      mode: authMode,
    });
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const gUser = await signInWithGoogle();

      await syncWithBackend({
        userEmail: gUser.email,
        userPassword: gUser.uid,
        displayName: gUser.name,
        phoneNumber: gUser.phone || '',
        photo: gUser.photo || '',
        mode: 'auto',
      });
    } catch (err) {
      console.error('Google Login Error:', err);
      setErrorMsg('Google sign-in was cancelled or failed.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setAuthMode(nextMode);
    setErrorMsg('');
  };

  return (
    <div
      className={`fixed inset-0 z-[99999] w-screen h-[100dvh] bg-white flex flex-col lg:flex-row overflow-hidden select-none transition-all duration-300 ${
        isClosing ? 'opacity-0 scale-[0.98]' : 'zippy-page-enter'
      }`}
    >
      <style>{`
        @keyframes zippyPageEnter {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes zippyPanelSlide {
          0% { opacity: 0; transform: translateY(22px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes zippyHeroSlide {
          0% { opacity: 0; transform: translateY(-16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes zippyRoad {
          0% { transform: translateX(0); }
          100% { transform: translateX(-120px); }
        }
        @keyframes zippySkyline {
          0% { transform: translateX(0); }
          100% { transform: translateX(-320px); }
        }
        @keyframes zippyBikeBounce {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-3px) rotate(-0.8deg); }
        }
        @keyframes zippyBikeZoomOff {
          0% { transform: translateX(0) rotate(0deg); }
          25% { transform: translateX(-14px) rotate(-4deg); }
          100% { transform: translateX(340px) rotate(-2deg); opacity: 0; }
        }
        @keyframes zippyWheelSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes zippyWind {
          0% { transform: translateX(30px); opacity: 0; }
          35% { opacity: 0.9; }
          100% { transform: translateX(-70px); opacity: 0; }
        }
        @keyframes zippyFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes zippyCheckPop {
          0% { transform: scale(0.5); opacity: 0; }
          65% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes zippyCheckDraw {
          0% { stroke-dashoffset: 48; }
          100% { stroke-dashoffset: 0; }
        }
        .zippy-page-enter { animation: zippyPageEnter 0.36s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .zippy-hero-enter { animation: zippyHeroSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .zippy-panel-enter { animation: zippyPanelSlide 0.52s cubic-bezier(0.16, 1, 0.3, 1) 0.06s both; }
        .zippy-road { animation: zippyRoad 0.65s linear infinite; }
        .zippy-skyline { animation: zippySkyline 14s linear infinite; }
        .zippy-bike { animation: zippyBikeBounce 0.45s ease-in-out infinite; }
        .zippy-bike-zoom { animation: zippyBikeZoomOff 0.85s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
        .zippy-wheel { transform-box: fill-box; transform-origin: center; animation: zippyWheelSpin 0.45s linear infinite; }
        .zippy-wind-1 { animation: zippyWind 0.9s linear infinite; }
        .zippy-wind-2 { animation: zippyWind 1.1s linear 0.35s infinite; }
        .zippy-wind-3 { animation: zippyWind 0.8s linear 0.6s infinite; }
        .zippy-float { animation: zippyFloat 3.2s ease-in-out infinite; }
        .zippy-check-pop { animation: zippyCheckPop 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .zippy-check-draw { stroke-dasharray: 48; stroke-dashoffset: 48; animation: zippyCheckDraw 0.45s ease-out 0.2s forwards; }
      `}</style>

      {/* =========================================================
          LEFT (LAPTOP) / TOP HERO (MOBILE): BRAND + RIDER ANIMATION
      ========================================================= */}
      <div className="zippy-hero-enter relative w-full lg:w-[48%] shrink-0 bg-gradient-to-br from-[#0b5cff] via-[#0845c9] to-[#05267a] text-white px-5 pt-3.5 pb-6 lg:p-12 flex flex-col justify-between overflow-hidden">
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-indigo-300/20 blur-3xl pointer-events-none" />

        {/* Clean Zippy Wordmark */}
        <div className="relative z-20 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-0.5">
              <span className="text-2xl lg:text-4xl font-black tracking-[-0.05em] leading-none text-white">
                zippy
              </span>
              <span className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-yellow-300 inline-block mb-0.5" />
            </div>
            <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.22em] text-blue-200/90 mt-0.5 lg:mt-1">
              10-Min Delivery
            </span>
          </div>

          {onClose && !successUser && (
            <button
              type="button"
              onClick={handleCloseAnimated}
              aria-label="Close login"
              className="lg:hidden w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Animated Delivery Man on Scooter Stage */}
        <div className="relative z-10 mt-2.5 mb-0.5 lg:my-auto flex flex-col items-center">
          <div className="hidden lg:block text-center mb-8 max-w-md">
            <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Riders Nearby
            </span>
            <h2 className="text-4xl font-black tracking-tight leading-tight">
              Groceries & Cafe<br />
              <span className="text-yellow-300">at your door in 10 mins</span>
            </h2>
          </div>

          {/* Fixed Aspect Container so rider helmet NEVER clips */}
          <div className="relative w-full max-w-[340px] lg:max-w-[440px] h-[168px] sm:h-[120px] lg:h-[210px] rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 overflow-hidden shadow-2xl">
            <div className="zippy-float absolute top-2 right-2.5 z-20 bg-white text-[#0f172a] px-2 py-0.5 lg:px-2.5 lg:py-1 rounded-full shadow-lg flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] lg:text-[10px] font-extrabold">
                {successUser ? 'On the way!' : 'Arriving in 10 min'}
              </span>
            </div>

            <svg viewBox="0 0 420 190" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
              <g className="zippy-skyline" opacity="0.22" fill="#ffffff">
                <g>
                  <rect x="10" y="75" width="34" height="80" rx="3" />
                  <rect x="52" y="55" width="40" height="100" rx="3" />
                  <rect x="100" y="88" width="28" height="67" rx="3" />
                  <rect x="136" y="45" width="44" height="110" rx="3" />
                  <rect x="190" y="70" width="32" height="85" rx="3" />
                  <rect x="232" y="60" width="46" height="95" rx="3" />
                  <rect x="286" y="82" width="30" height="73" rx="3" />
                </g>
                <g transform="translate(320, 0)">
                  <rect x="10" y="75" width="34" height="80" rx="3" />
                  <rect x="52" y="55" width="40" height="100" rx="3" />
                  <rect x="100" y="88" width="28" height="67" rx="3" />
                  <rect x="136" y="45" width="44" height="110" rx="3" />
                  <rect x="190" y="70" width="32" height="85" rx="3" />
                  <rect x="232" y="60" width="46" height="95" rx="3" />
                  <rect x="286" y="82" width="30" height="73" rx="3" />
                </g>
              </g>

              <line className="zippy-wind-1" x1="85" y1="68" x2="128" y2="68" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
              <line className="zippy-wind-2" x1="65" y1="92" x2="115" y2="92" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
              <line className="zippy-wind-3" x1="90" y1="115" x2="132" y2="115" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />

              <rect x="0" y="152" width="420" height="38" fill="#0f172a" opacity="0.55" />
              <line x1="0" y1="152" x2="420" y2="152" stroke="#60a5fa" strokeWidth="2" opacity="0.6" />

              <g className="zippy-road">
                {[0, 60, 120, 180, 240, 300, 360, 420, 480].map((x) => (
                  <rect key={x} x={x} y="168" width="32" height="4" rx="2" fill="#facc15" opacity="0.85" />
                ))}
              </g>

              <ellipse cx="220" cy="158" rx="68" ry="6" fill="#020617" opacity="0.4" />

              <g className={successUser ? 'zippy-bike-zoom' : ''}>
                <g className="zippy-bike" transform="translate(135, 42)">
                  <g className="zippy-wheel">
                    <circle cx="42" cy="100" r="18" fill="#1e293b" stroke="#cbd5e1" strokeWidth="3" />
                    <circle cx="42" cy="100" r="7" fill="#94a3b8" />
                    <line x1="42" y1="84" x2="42" y2="116" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1="26" y1="100" x2="58" y2="100" stroke="#e2e8f0" strokeWidth="2" />
                  </g>

                  <g className="zippy-wheel">
                    <circle cx="136" cy="100" r="18" fill="#1e293b" stroke="#cbd5e1" strokeWidth="3" />
                    <circle cx="136" cy="100" r="7" fill="#94a3b8" />
                    <line x1="136" y1="84" x2="136" y2="116" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1="120" y1="100" x2="152" y2="100" stroke="#e2e8f0" strokeWidth="2" />
                  </g>

                  <rect x="8" y="42" width="44" height="36" rx="7" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />
                  <text x="30" y="65" textAnchor="middle" fill="#0b5cff" fontSize="12" fontWeight="900" fontFamily="sans-serif">
                    zippy
                  </text>

                  <path
                    d="M25 88 Q42 72 68 78 L98 78 L112 46 L124 46 L136 98 L122 98 L114 70 L98 95 L42 95 Z"
                    fill="#ffffff"
                  />
                  <path d="M54 74 Q70 68 86 74 L84 80 L54 80 Z" fill="#0f172a" />

                  <polygon points="128,53 195,38 195,74" fill="#fef08a" opacity="0.28" />
                  <circle cx="126" cy="54" r="5" fill="#fef08a" />

                  <path d="M78 72 L96 86 L92 98" fill="none" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M68 46 Q82 42 90 66 L72 74 Q64 60 68 46 Z" fill="#38bdf8" />
                  <path d="M84 52 L112 48" fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />

                  <circle cx="84" cy="30" r="13" fill="#facc15" />
                  <path d="M88 24 Q98 25 97 34 L86 34 Z" fill="#0f172a" />
                  <path d="M72 41 Q58 37 46 43" fill="none" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
                </g>
              </g>
            </svg>
          </div>
        </div>

        <div className="hidden lg:flex relative z-10 items-center justify-between text-xs font-semibold text-blue-100/85 border-t border-white/15 pt-5">
          <span>Verified Mobile OTP</span>
          <span>Google One-Tap</span>
          <span>Live Order Tracking</span>
        </div>
      </div>

      {/* =========================================================
          RIGHT (LAPTOP) / BOTTOM (MOBILE): FORM OR SUCCESS STATE
      ========================================================= */}
      <div className="zippy-panel-enter relative flex-1 bg-white rounded-t-3xl lg:rounded-none -mt-3.5 lg:mt-0 z-20 overflow-y-auto overscroll-contain flex flex-col justify-center px-5 py-4 sm:px-10 lg:px-14 lg:py-10 shadow-[0_-12px_30px_rgba(0,0,0,0.12)] lg:shadow-none">
        {onClose && !successUser && (
          <button
            type="button"
            onClick={handleCloseAnimated}
            aria-label="Close login"
            className="hidden lg:flex absolute top-6 right-6 w-10 h-10 rounded-full bg-[#f4f7fc] hover:bg-gray-200/80 active:scale-95 items-center justify-center text-slate-600 transition cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {successUser ? (
          <div className="w-full max-w-[380px] mx-auto my-auto text-center py-8">
            <div className="zippy-check-pop w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mx-auto mb-5 shadow-[0_12px_30px_rgba(16,185,129,0.2)]">
              <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path className="zippy-check-draw" strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="inline-block bg-emerald-50 text-emerald-600 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
              Verified & Ready
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0f172a] tracking-tight">
              Welcome, {successUser.name?.split(' ')[0] || 'Zippy User'}!
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-2">
              Taking you to Zippy Express...
            </p>
          </div>
        ) : (
          <div className="w-full max-w-[400px] mx-auto">
            {/* Sign In / Create Account Toggle */}
            <div className="grid grid-cols-2 bg-[#f4f7fc] p-1 rounded-2xl border border-gray-200/80 mb-3.5 lg:mb-5">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 lg:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-white text-[#0b5cff] shadow-xs border border-gray-200/70'
                    : 'text-slate-500 hover:text-gray-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 lg:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-white text-[#0b5cff] shadow-xs border border-gray-200/70'
                    : 'text-slate-500 hover:text-gray-800'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-3 lg:mb-5">
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0f172a] tracking-tight leading-tight">
                {authMode === 'login' ? 'Welcome back' : 'Create account'}
              </h3>
              <p className="text-[11px] sm:text-xs lg:text-sm text-slate-500 font-medium mt-0.5 lg:mt-1">
                {authMode === 'login'
                  ? 'Sign in with email, Google, or your mobile number.'
                  : 'Join Zippy for 10-minute grocery & cafe deliveries.'}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-600">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-2.5 lg:space-y-3">
              {authMode === 'signup' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 lg:h-12 bg-[#f4f7fc] border border-gray-200/90 focus:border-[#0b5cff] focus:bg-white rounded-xl px-3.5 text-xs lg:text-sm font-semibold text-[#0f172a] placeholder-slate-400 outline-none transition"
                  />
                  <div className="grid grid-cols-2 gap-1 bg-[#f4f7fc] p-1 rounded-xl border border-gray-200/90 h-10 lg:h-12">
                    {[
                      { id: 'CUSTOMER', label: 'Customer' },
                      { id: 'SELLER', label: 'Partner' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRole(item.id)}
                        className={`rounded-lg text-[11px] lg:text-xs font-extrabold transition cursor-pointer ${
                          role === item.id
                            ? 'bg-white text-[#0b5cff] shadow-2xs'
                            : 'text-slate-500 hover:text-gray-800'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 lg:h-12 bg-[#f4f7fc] border border-gray-200/90 focus:border-[#0b5cff] focus:bg-white rounded-xl px-3.5 text-xs lg:text-sm font-semibold text-[#0f172a] placeholder-slate-400 outline-none transition"
              />

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={authMode === 'signup' ? 'Create password (min 6 chars)' : 'Password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 lg:h-12 bg-[#f4f7fc] border border-gray-200/90 focus:border-[#0b5cff] focus:bg-white rounded-xl pl-3.5 pr-14 text-xs lg:text-sm font-semibold text-[#0f172a] placeholder-slate-400 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] lg:text-xs font-bold text-slate-400 hover:text-[#0b5cff] cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 lg:h-12 rounded-xl bg-[#0b5cff] hover:bg-blue-700 active:scale-[0.985] text-white text-xs lg:text-sm font-extrabold tracking-wide transition cursor-pointer shadow-[0_10px_24px_rgba(11,92,255,0.28)] disabled:opacity-60"
              >
                {loading
                  ? 'Signing in...'
                  : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-3.5 lg:my-5">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Or continue instantly with
              </span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 lg:gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full h-10 lg:h-12 px-3 rounded-xl bg-white hover:bg-[#f4f7fc] active:scale-[0.98] border border-gray-200/90 text-[#0f172a] font-bold text-xs lg:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-2xs disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                  <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
                </svg>
                <span>Google</span>
              </button>

              <div className={`relative w-full h-10 lg:h-12 overflow-hidden rounded-xl transition active:scale-[0.98] ${loading ? 'opacity-60 pointer-events-none' : ''}`}>
                <div className="w-full h-full px-3 rounded-xl bg-white hover:bg-[#f4f7fc] border border-gray-200/90 text-[#0f172a] font-bold text-xs lg:text-sm flex items-center justify-center gap-2 shadow-2xs pointer-events-none">
                  <svg className="w-4 h-4 text-[#0b5cff] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  <span>Mobile OTP</span>
                </div>

                <div
                  ref={phoneBtnContainerRef}
                  className="absolute inset-0 opacity-0 cursor-pointer flex items-center justify-center [&>*]:w-full [&>*]:h-full [&_button]:w-full [&_button]:h-full [&_button]:cursor-pointer"
                >
                  <div className="pe_signin_button" data-client-id={PHONE_EMAIL_CLIENT_ID} />
                </div>
              </div>
            </div>

            <p className="text-center text-xs font-medium text-slate-500 mt-3.5 lg:mt-5">
              {authMode === 'login' ? (
                <>
                  New to Zippy?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="text-[#0b5cff] font-extrabold hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-[#0b5cff] font-extrabold hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
/* =========================================
   PENDING APPROVAL VIEW (NAYA CODE YAHAN AAYEGA)
========================================= */
function PendingApprovalView({ user, onLogout }) {
  const role = String(user?.role || '').toUpperCase();
  const status = String(user?.status || '').toUpperCase();
  const isRejected = role.includes('REJECTED') || status === 'REJECTED' || user?.isRejected === true;

  return (
    <div className="min-h-screen bg-[#f6f7fb] flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.06)] max-w-md w-full text-center border border-gray-200/80 animate-fade-in-up">
        <div
          className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 text-4xl border ${
            isRejected
              ? 'bg-rose-50 text-rose-600 border-rose-200'
              : 'bg-amber-50 text-amber-500 border-amber-200'
          }`}
        >
          {isRejected ? '✕' : '⏳'}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-widest mb-3 ${
            isRejected
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isRejected ? 'bg-rose-500' : 'bg-amber-500 animate-pulse'
            }`}
          ></span>
          {isRejected ? 'Application Rejected' : 'Approval Pending'}
        </span>

        <h2 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">
          {isRejected ? 'Seller Request Not Approved' : 'Account Under Review'}
        </h2>

        <p className="text-gray-500 font-bold mb-6 leading-relaxed text-xs md:text-sm">
          {isRejected
            ? 'Your seller application was rejected by the Zippy Admin team. Please contact support or logout to use another account.'
            : 'Welcome to Zippy! Your seller application has been received. Our admin team is reviewing your profile. Please check back later.'}
        </p>

        <div className="bg-[#f6f7fb] rounded-2xl p-4 border border-gray-200/70 text-left space-y-1.5 mb-6">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">Account</span>
            <span className="text-gray-900">{user?.name || 'Seller'}</span>
          </div>
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">Contact</span>
            <span className="text-gray-900">{user?.phone || user?.mobile || user?.email || '—'}</span>
          </div>
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">Status</span>
            <span className={isRejected ? 'text-rose-600 font-black' : 'text-amber-600 font-black'}>
              {isRejected ? 'REJECTED' : 'PENDING'}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {!isRejected ? (
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3.5 bg-[#0b5cff] hover:bg-blue-700 text-white rounded-xl font-black text-xs md:text-sm transition-all shadow-md cursor-pointer"
            >
              Check Status Again
            </button>
          ) : (
            <a
              href="mailto:support@zippygroceries.com?subject=Rejected%20Seller%20Application"
              className="block w-full py-3.5 bg-gray-900 hover:bg-black text-white rounded-xl font-black text-xs md:text-sm transition-all"
            >
              Contact Zippy Support
            </a>
          )}

          <button
            onClick={onLogout}
            className="w-full py-3.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 rounded-xl font-black text-xs md:text-sm transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminDashboardView({ user, onLogout }) {
  const QUICK_REPLIES = [
    'We have credited the refund to your Zippy Wallet.',
    'A replacement item has been dispatched and will reach you shortly.',
    'We are checking with the store hub and will update you in 5 mins.',
    'Your issue has been resolved. Thank you for shopping with Zippy!',
  ];

  const [pendingSellers, setPendingSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoSync, setAutoSync] = useState(false);

  const [actionId, setActionId] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('table');
  const [activeTab, setActiveTab] = useState('queue');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;

  const [selectedSellers, setSelectedSellers] = useState([]);
  const [inspectedSeller, setInspectedSeller] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [bulkConfirmType, setBulkConfirmType] = useState(null);
  const [toast, setToast] = useState(null);
  const [copiedText, setCopiedText] = useState(null);

  const [approvedCount, setApprovedCount] = useState(0);
  const [pendingDiscountsCount, setPendingDiscountsCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [activityLog, setActivityLog] = useState([]);
  const [sellerNotes, setSellerNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zippy_admin_seller_notes') || '{}');
    } catch {
      return {};
    }
  });
  const [noteDraft, setNoteDraft] = useState('');

  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ticketFilter, setTicketFilter] = useState('ALL');
  const [ticketSearch, setTicketSearch] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const pushActivity = (action, sellerName, sellerEmail) => {
    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setActivityLog((prev) => [
      { id: Date.now() + Math.random(), action, sellerName, sellerEmail, time },
      ...prev.slice(0, 49),
    ]);
  };

  const fetchAllTickets = async (silent = false) => {
    try {
      if (!silent) setLoadingTickets(true);
      const res = await fetch(`${API_URL}/tickets/all`);
      if (res.ok) {
        const data = await res.json();
        setTickets(Array.isArray(data) ? data : []);
      }
    } catch {
      if (!silent) showToast('Failed to load support tickets', 'error');
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchPendingSellers = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      else setIsRefreshing(true);
      const res = await fetch(`${API_URL}/admin/pending-sellers`);
      const data = await res.json();
      setPendingSellers(Array.isArray(data) ? data : []);
      fetchAllTickets(true);
    } catch (err) {
      console.error('Error fetching sellers:', err);
      showToast('Failed to load applications', 'error');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingSellers(false);
    fetch(`${API_URL}/promotions/seller-discounts?status=PENDING`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setPendingDiscountsCount(Array.isArray(d) ? d.length : 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!autoSync) return;
    const interval = setInterval(() => fetchPendingSellers(true), 15000);
    return () => clearInterval(interval);
  }, [autoSync]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!actionId && !savingReply) {
          setConfirmDialog(null);
          setInspectedSeller(null);
          setSelectedTicket(null);
          setLogoutModalOpen(false);
          setBulkConfirmType(null);
        }
      }
      if (
        e.key === '/' &&
        document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        if (activeTab === 'tickets') {
          document.getElementById('zippy-ticket-search')?.focus();
        } else {
          document.getElementById('zippy-admin-search')?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actionId, savingReply, activeTab]);

  const handleCopy = (text, label) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 1500);
  };

  const openInspector = (seller) => {
    setInspectedSeller(seller);
    setNoteDraft(sellerNotes[seller._id] || '');
  };

  const saveSellerNote = (sellerId) => {
    const updated = { ...sellerNotes, [sellerId]: noteDraft.trim() };
    setSellerNotes(updated);
    localStorage.setItem('zippy_admin_seller_notes', JSON.stringify(updated));
    showToast('Admin note saved', 'success');
  };

  const handleApprove = async (seller) => {
    const sellerId = seller._id;
    setActionId(sellerId);
    setActionType('approve');
    try {
      const res = await fetch(`${API_URL}/admin/approve-seller/${sellerId}`, {
        method: 'PUT',
      });
      if (res.ok) {
        setPendingSellers((prev) => prev.filter((s) => s._id !== sellerId));
        setApprovedCount((c) => c + 1);
        setSelectedSellers((prev) => prev.filter((id) => id !== sellerId));
        if (inspectedSeller?._id === sellerId) setInspectedSeller(null);
        pushActivity('APPROVED', seller.name || 'Unnamed Seller', seller.email || '');
        showToast(`${seller.name || 'Seller'} approved successfully`, 'success');
      } else {
        showToast('Approval failed. Server error.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error while approving.', 'error');
    } finally {
      setActionId(null);
      setActionType(null);
      setConfirmDialog(null);
    }
  };

  const handleReject = async (seller) => {
    const sellerId = seller._id;
    setActionId(sellerId);
    setActionType('reject');
    try {
      const res = await fetch(`${API_URL}/admin/reject-seller/${sellerId}`, {
        method: 'PUT',
      });
      if (res.ok) {
        setPendingSellers((prev) => prev.filter((s) => s._id !== sellerId));
        setRejectedCount((c) => c + 1);
        setSelectedSellers((prev) => prev.filter((id) => id !== sellerId));
        if (inspectedSeller?._id === sellerId) setInspectedSeller(null);
        pushActivity('REJECTED', seller.name || 'Unnamed Seller', seller.email || '');
        showToast(`${seller.name || 'Application'} rejected`, 'success');
      } else {
        showToast('Reject endpoint not configured.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error while rejecting.', 'error');
    } finally {
      setActionId(null);
      setActionType(null);
      setConfirmDialog(null);
    }
  };

  const executeBulkAction = async (type) => {
    if (selectedSellers.length === 0 || bulkProcessing) return;
    setBulkConfirmType(null);
    setBulkProcessing(true);
    const ids = [...selectedSellers];
    let successCount = 0;

    for (const id of ids) {
      const target = pendingSellers.find((s) => s._id === id);
      try {
        const endpoint =
          type === 'approve'
            ? `${API_URL}/admin/approve-seller/${id}`
            : `${API_URL}/admin/reject-seller/${id}`;
        const res = await fetch(endpoint, { method: 'PUT' });
        if (res.ok) {
          successCount++;
          setPendingSellers((prev) => prev.filter((s) => s._id !== id));
          if (type === 'approve') setApprovedCount((c) => c + 1);
          else setRejectedCount((c) => c + 1);
          if (target) {
            pushActivity(
              type === 'approve' ? 'APPROVED' : 'REJECTED',
              target.name || 'Unnamed Seller',
              target.email || ''
            );
          }
        }
      } catch (err) {
        console.error(err);
      }
    }

    setSelectedSellers([]);
    setBulkProcessing(false);
    showToast(
      `${successCount} of ${ids.length} seller(s) ${
        type === 'approve' ? 'approved' : 'rejected'
      }`,
      successCount > 0 ? 'success' : 'error'
    );
  };

  const openReplyModal = (ticket) => {
    setSelectedTicket(ticket);
    setReplyText(ticket.adminReply || '');
  };

  const handleUpdateTicket = async (nextStatus) => {
    if (!selectedTicket) return;
    if (!replyText.trim() && nextStatus === 'RESOLVED') {
      showToast('Add a short reply before resolving the ticket', 'error');
      return;
    }

    const id = selectedTicket.id || selectedTicket.ticketId || selectedTicket._id;
    setSavingReply(true);
    try {
      const res = await fetch(`${API_URL}/tickets/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          adminReply: replyText.trim(),
        }),
      });
      const updated = await res.json().catch(() => null);
      if (!res.ok || !updated) {
        showToast(updated?.message || 'Could not save your reply', 'error');
        return;
      }

      setTickets((prev) =>
        prev.map((t) => ((t.id || t.ticketId || t._id) === id ? updated : t))
      );
      setSelectedTicket(null);
      setReplyText('');
      showToast(
        nextStatus === 'RESOLVED'
          ? `Ticket #${id} resolved`
          : `Reply sent for Ticket #${id}`,
        'success'
      );
    } catch {
      showToast('Network error saving reply', 'error');
    } finally {
      setSavingReply(false);
    }
  };

  const getContactHref = (ticket) => {
    const raw = String(ticket.contact || '').trim();
    if (raw.includes('@')) {
      const subject = `Zippy Support Update - Ticket #${ticket.id || ticket.ticketId}`;
      return `mailto:${raw}?subject=${encodeURIComponent(subject)}`;
    }
    const digits = raw.replace(/[^\d+]/g, '');
    return digits ? `tel:${digits}` : '#';
  };

  const formatTicketDate = (dateVal) => {
    if (!dateVal) return 'Just now';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleString([], {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExportCSV = () => {
    if (filteredSellers.length === 0) {
      showToast('No sellers to export', 'error');
      return;
    }
    const headers = ['ID', 'Name', 'Email', 'Admin Note'];
    const rows = filteredSellers.map((s) => [
      s._id || '',
      `"${String(s.name || '').replace(/"/g, '""')}"`,
      `"${String(s.email || '').replace(/"/g, '""')}"`,
      `"${String(sellerNotes[s._id] || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `zippy-pending-sellers-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredSellers.length} applications to CSV`, 'success');
  };

  const toggleSelect = (id) => {
    setSelectedSellers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredSellers = pendingSellers
    .filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.email || '').toLowerCase().includes(q) ||
        String(s._id || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'name')
        return String(a.name || '').localeCompare(String(b.name || ''));
      if (sortBy === 'email')
        return String(a.email || '').localeCompare(String(b.email || ''));
      if (sortBy === 'oldest')
        return String(a._id || '').localeCompare(String(b._id || ''));
      return String(b._id || '').localeCompare(String(a._id || ''));
    });

  const totalPages = Math.max(1, Math.ceil(filteredSellers.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedSellers = filteredSellers.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const toggleSelectAllOnPage = () => {
    const pageIds = paginatedSellers.map((s) => s._id);
    const allSelected =
      pageIds.length > 0 && pageIds.every((id) => selectedSellers.includes(id));
    if (allSelected) {
      setSelectedSellers((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedSellers((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const ticketCounts = {
    all: tickets.length,
    open: tickets.filter((t) => String(t.status || 'OPEN').toUpperCase() === 'OPEN').length,
    inProgress: tickets.filter(
      (t) => String(t.status || '').toUpperCase() === 'IN_PROGRESS'
    ).length,
    resolved: tickets.filter(
      (t) => String(t.status || '').toUpperCase() === 'RESOLVED'
    ).length,
  };
  const activeTicketsCount = ticketCounts.open + ticketCounts.inProgress;

  const filteredTickets = tickets.filter((t) => {
    const statusUpper = String(t.status || 'OPEN').toUpperCase();
    if (ticketFilter !== 'ALL' && statusUpper !== ticketFilter) return false;
    const q = ticketSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(t.id || t.ticketId || '').toLowerCase().includes(q) ||
      String(t.name || '').toLowerCase().includes(q) ||
      String(t.contact || '').toLowerCase().includes(q) ||
      String(t.orderId || '').toLowerCase().includes(q) ||
      String(t.category || '').toLowerCase().includes(q)
    );
  });

  const totalReviewed = approvedCount + rejectedCount;
  const approvalRate =
    totalReviewed > 0 ? Math.round((approvedCount / totalReviewed) * 100) : 100;
  const queueProgress =
    pendingSellers.length + totalReviewed > 0
      ? Math.round((totalReviewed / (pendingSellers.length + totalReviewed)) * 100)
      : 100;

  return (
    <div className="min-h-screen bg-[#f6f7fb] pb-20 relative z-0 selection:bg-blue-200 selection:text-blue-900">
      <style>{`
        @keyframes adminFadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .admin-fade-in { animation: adminFadeIn 0.4s cubic-bezier(0.22,1,0.36,1) forwards; }

        @keyframes drawerSlideIn {
          from { transform: translateX(100%); opacity: 0.6; }
          to   { transform: translateX(0); opacity: 1; }
        }
        .admin-drawer-in { animation: drawerSlideIn 0.28s cubic-bezier(0.22,1,0.36,1) forwards; }

        @keyframes modalPop {
          from { opacity: 0; transform: translateY(14px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .admin-modal-pop { animation: modalPop 0.24s cubic-bezier(0.22,1,0.36,1) forwards; }

        @keyframes toastDrop {
          from { opacity: 0; transform: translate(-50%, -18px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
        .admin-toast-drop { animation: toastDrop 0.28s cubic-bezier(0.22,1,0.36,1) forwards; }

        .admin-checkbox {
          appearance: none;
          width: 18px; height: 18px;
          border: 2px solid #cbd5e1;
          border-radius: 6px;
          cursor: pointer;
          position: relative;
          transition: all 0.15s;
          flex-shrink: 0;
          background: white;
        }
        .admin-checkbox:checked {
          background-color: #0b5cff;
          border-color: #0b5cff;
        }
        .admin-checkbox:checked::after {
          content: '';
          position: absolute;
          left: 5px; top: 1px;
          width: 4px; height: 9px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }
      `}</style>

      {toast && (
        <div
          className={`fixed top-5 left-1/2 z-[140] admin-toast-drop px-5 py-3 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] text-xs md:text-sm font-black flex items-center gap-2.5 border bg-white whitespace-nowrap ${
            toast.type === 'success'
              ? 'border-emerald-200 text-emerald-700'
              : 'border-rose-200 text-rose-700'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          />
          {toast.message}
        </div>
      )}

      {logoutModalOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/55 backdrop-blur-sm px-4">
          <div className="absolute inset-0" onClick={() => setLogoutModalOpen(false)} />
          <div className="relative bg-white rounded-[28px] shadow-2xl p-6 max-w-sm w-full admin-modal-pop border border-slate-100 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#fff1f2] border border-[#fecdd3] text-[#e11d48] flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900">Sign Out</h3>
            <p className="text-xs font-semibold text-slate-500 mt-1.5 leading-relaxed mb-6">
              Are you sure you want to sign out of Zippy Admin Console?
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="flex-1 h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-black hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutModalOpen(false);
                  onLogout?.();
                }}
                className="flex-1 h-11 rounded-xl bg-[#e11d48] hover:bg-rose-700 text-white text-xs font-black transition cursor-pointer shadow-md shadow-rose-500/20"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {bulkConfirmType && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/55 backdrop-blur-sm px-4">
          <div className="absolute inset-0" onClick={() => setBulkConfirmType(null)} />
          <div className="relative bg-white rounded-[28px] shadow-2xl p-6 max-w-sm w-full admin-modal-pop border border-slate-100 text-center">
            <div
              className={`w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto mb-4 ${
                bulkConfirmType === 'approve'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                  : 'bg-[#fff1f2] border-[#fecdd3] text-[#e11d48]'
              }`}
            >
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={
                    bulkConfirmType === 'approve'
                      ? 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                      : 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
                  }
                />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900">
              {bulkConfirmType === 'approve'
                ? 'Approve Selected Sellers?'
                : 'Reject Selected Sellers?'}
            </h3>
            <p className="text-xs font-semibold text-slate-500 mt-1.5 leading-relaxed mb-6">
              Are you sure you want to {bulkConfirmType} {selectedSellers.length} seller(s)?
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setBulkConfirmType(null)}
                className="flex-1 h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-black hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => executeBulkAction(bulkConfirmType)}
                className={`flex-1 h-11 rounded-xl text-white text-xs font-black transition cursor-pointer shadow-md ${
                  bulkConfirmType === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-[#e11d48] hover:bg-rose-700'
                }`}
              >
                {bulkConfirmType === 'approve' ? 'Approve All' : 'Reject All'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-gray-900/55 backdrop-blur-sm px-4">
          <div className="absolute inset-0" onClick={() => !actionId && setConfirmDialog(null)} />
          <div className="relative bg-white rounded-[2rem] shadow-2xl p-7 max-w-md w-full admin-modal-pop border border-gray-100">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${
                confirmDialog.action === 'approve'
                  ? 'bg-emerald-50 border border-emerald-100 text-emerald-600'
                  : 'bg-rose-50 border border-rose-100 text-rose-600'
              }`}
            >
              {confirmDialog.action === 'approve' ? (
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              )}
            </div>

            <h3 className="text-xl font-black text-gray-900 mb-2">
              {confirmDialog.action === 'approve'
                ? 'Approve Seller Account?'
                : 'Reject Seller Application?'}
            </h3>
            <p className="text-xs md:text-sm text-gray-500 font-bold mb-5 leading-relaxed">
              {confirmDialog.action === 'approve'
                ? 'This seller will immediately gain access to the Zippy Partner portal and can begin listing inventory.'
                : 'This application will be permanently rejected and removed from the pending queue.'}
            </p>

            <div className="bg-[#f6f7fb] rounded-2xl p-4 mb-6 border border-gray-200/70 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#0b5cff] to-indigo-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                {String(confirmDialog.seller.name || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-black text-sm text-gray-900 truncate">
                  {confirmDialog.seller.name || 'Unnamed Seller'}
                </p>
                <p className="text-xs font-bold text-gray-500 truncate">
                  {confirmDialog.seller.email || 'no-email@zippy.com'}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                disabled={!!actionId}
                className="flex-1 px-5 py-3 rounded-xl border border-gray-200 bg-white text-gray-700 font-black text-xs md:text-sm hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  confirmDialog.action === 'approve'
                    ? handleApprove(confirmDialog.seller)
                    : handleReject(confirmDialog.seller)
                }
                disabled={!!actionId}
                className={`flex-1 px-5 py-3 rounded-xl text-white font-black text-xs md:text-sm transition-all disabled:opacity-70 cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                  confirmDialog.action === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25'
                    : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/25'
                }`}
              >
                {actionId ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : confirmDialog.action === 'approve' ? (
                  'Confirm Approve'
                ) : (
                  'Confirm Reject'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTicket && (
        <div className="fixed inset-0 z-[125] flex items-center justify-center bg-slate-900/55 backdrop-blur-sm px-4">
          <div className="absolute inset-0" onClick={() => !savingReply && setSelectedTicket(null)} />
          <div className="relative bg-white rounded-[28px] shadow-2xl p-6 max-w-lg w-full admin-modal-pop border border-slate-100">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Ticket #{selectedTicket.id || selectedTicket.ticketId}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">
                  {selectedTicket.name} · {selectedTicket.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-4">
              <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                {selectedTicket.message}
              </p>
            </div>

            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
              QUICK REPLIES
            </p>
            <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => setReplyText(qr)}
                  className="shrink-0 max-w-[230px] truncate bg-[#eef4ff] border border-[#bfdbfe] text-[#0b5cff] text-[11px] font-bold px-3 py-1.5 rounded-xl hover:bg-blue-100 transition cursor-pointer"
                >
                  {qr}
                </button>
              ))}
            </div>

            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
              REPLY TO CUSTOMER
            </p>
            <textarea
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your resolution or update for the customer..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#0b5cff] mb-4 resize-none"
            />

            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={savingReply}
                onClick={() => handleUpdateTicket('IN_PROGRESS')}
                className="flex-1 h-11 rounded-xl bg-[#eef4ff] border border-[#bfdbfe] text-[#0b5cff] text-xs font-black hover:bg-blue-100 transition cursor-pointer disabled:opacity-60"
              >
                In Progress
              </button>
              <button
                type="button"
                disabled={savingReply}
                onClick={() => handleUpdateTicket('RESOLVED')}
                className="flex-[1.3] h-11 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black transition cursor-pointer disabled:opacity-60 shadow-md shadow-emerald-500/20"
              >
                {savingReply ? 'Saving...' : 'Reply & Resolve'}
              </button>
            </div>
          </div>
        </div>
      )}

      {inspectedSeller && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-gray-900/45 backdrop-blur-xs">
          <div className="flex-1" onClick={() => setInspectedSeller(null)} />
          <div className="w-full max-w-md bg-white h-full shadow-2xl admin-drawer-in flex flex-col justify-between border-l border-gray-200 overflow-y-auto">
            <div>
              <div className="p-6 bg-gradient-to-br from-[#0b5cff] via-blue-700 to-[#111827] text-white relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
                <div className="relative z-10 flex justify-between items-start mb-5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 border border-white/20 px-3 py-1 rounded-full">
                    Applicant Inspector
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspectedSeller(null)}
                    className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white font-black flex items-center justify-center cursor-pointer transition"
                  >
                    ×
                  </button>
                </div>

                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center text-2xl font-black uppercase shadow-lg">
                    {String(inspectedSeller.name || 'S').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-black truncate">
                      {inspectedSeller.name || 'Unnamed Seller'}
                    </h3>
                    <p className="text-xs font-semibold text-blue-100/80 truncate mt-0.5">
                      {inspectedSeller.email || 'No email'}
                    </p>
                    <span className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-black bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2.5 py-0.5 rounded-full uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                      Pending Verification
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="bg-[#f6f7fb] rounded-2xl p-4 border border-gray-200/70 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-gray-400 uppercase">
                      Application ID
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(inspectedSeller._id, 'drawer-id')}
                      className="text-xs font-black text-gray-800 hover:text-[#0b5cff] flex items-center gap-1.5 cursor-pointer"
                    >
                      #{String(inspectedSeller._id || '').slice(-8).toUpperCase()}
                      <span className="text-[10px] bg-white border border-gray-200 px-1.5 py-0.5 rounded">
                        {copiedText === 'drawer-id' ? '✓' : 'Copy'}
                      </span>
                    </button>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-gray-400 uppercase">Email</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(inspectedSeller.email, 'drawer-email')}
                      className="text-xs font-black text-gray-800 hover:text-[#0b5cff] flex items-center gap-1.5 cursor-pointer truncate max-w-[210px]"
                    >
                      <span className="truncate">{inspectedSeller.email}</span>
                      <span className="text-[10px] bg-white border border-gray-200 px-1.5 py-0.5 rounded shrink-0">
                        {copiedText === 'drawer-email' ? '✓' : 'Copy'}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2.5">
                    Quick Readiness Check
                  </p>
                  <div className="space-y-2">
                    {[
                      {
                        label: 'Valid applicant name provided',
                        ok: Boolean(
                          inspectedSeller.name && inspectedSeller.name.trim().length >= 2
                        ),
                      },
                      {
                        label: 'Valid email syntax detected',
                        ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inspectedSeller.email || ''),
                      },
                      {
                        label: 'Unique MongoDB record active',
                        ok: Boolean(inspectedSeller._id),
                      },
                    ].map((chk, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-3.5 py-2.5 shadow-2xs"
                      >
                        <span className="text-xs font-bold text-gray-700">{chk.label}</span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            chk.ok
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {chk.ok ? 'Pass' : 'Check'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                      Private Admin Note
                    </p>
                    <span className="text-[10px] font-bold text-gray-400">Saved locally</span>
                  </div>
                  <textarea
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add verification notes, phone call status, or store location..."
                    className="w-full bg-[#f6f7fb] border border-gray-200 rounded-xl p-3 text-xs font-bold text-gray-800 focus:outline-none focus:bg-white focus:border-[#0b5cff] focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => saveSellerNote(inspectedSeller._id)}
                    className="mt-2 text-xs font-black text-[#0b5cff] hover:text-blue-800 cursor-pointer"
                  >
                    + Save Note
                  </button>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-100 bg-gray-50/70 flex gap-3">
              <button
                type="button"
                onClick={() =>
                  setConfirmDialog({ seller: inspectedSeller, action: 'reject' })
                }
                className="flex-1 py-3 rounded-xl text-xs font-black text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmDialog({ seller: inspectedSeller, action: 'approve' })
                }
                className="flex-1 py-3 rounded-xl text-xs font-black text-white bg-[#0b5cff] hover:bg-emerald-600 transition-all cursor-pointer shadow-md"
              >
                Approve Seller
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-base md:text-lg font-black text-slate-900 tracking-tight leading-none truncate">
              Zippy Admin
            </h1>
            <p className="text-[11px] font-semibold text-slate-500 mt-1 truncate">
              Welcome back, {user?.name || 'Admin'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('tickets');
                fetchAllTickets(false);
              }}
              aria-label="Open Support Desk"
              className="relative w-10 h-10 rounded-full bg-[#eef4ff] border border-[#dbeafe] text-[#0b5cff] flex items-center justify-center hover:bg-blue-100 transition cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 18v-6a9 9 0 0118 0v6M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
              </svg>
              {activeTicketsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#e11d48] border-2 border-white text-[9px] font-black text-white flex items-center justify-center">
                  {activeTicketsCount > 9 ? '9+' : activeTicketsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => fetchPendingSellers(true)}
              aria-label="Refresh"
              className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-center hover:border-[#0b5cff] hover:text-[#0b5cff] transition cursor-pointer"
            >
              <svg
                className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#0b5cff]' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.3}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-5 admin-fade-in">
        <div className="pb-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10.5px] font-black text-emerald-700 uppercase tracking-widest">
                OPERATIONS ACTIVE
              </span>
            </div>
            <span className="text-xs font-extrabold text-[#0b5cff]">
              {queueProgress}% Cleared
            </span>
          </div>

          <p className="text-sm font-bold text-slate-700">
            {pendingSellers.length > 0
              ? `${pendingSellers.length} seller application${
                  pendingSellers.length > 1 ? 's' : ''
                } awaiting verification`
              : 'Verification queue is completely clear'}
          </p>

          <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-[#0b5cff] rounded-full transition-all duration-700"
              style={{ width: `${queueProgress}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <button
              type="button"
              onClick={() => setAutoSync((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-black border transition cursor-pointer flex items-center gap-2 ${
                autoSync
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  autoSync ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                }`}
              />
              {autoSync ? 'Live Sync ON' : 'Auto-Sync'}
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-[#0b5cff] hover:border-blue-200 font-black text-xs transition cursor-pointer"
            >
              ↓ Export CSV
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('tickets');
                fetchAllTickets(false);
              }}
              className="px-3.5 py-2 rounded-full bg-[#eef4ff] border border-[#bfdbfe] text-[#0b5cff] hover:bg-blue-100 font-black text-xs transition cursor-pointer"
            >
              Support Desk ({activeTicketsCount} open)
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('tickets');
            fetchAllTickets(false);
          }}
          className="w-full text-left bg-white rounded-[20px] border border-slate-200 hover:border-[#0b5cff]/50 p-4 flex items-center gap-3.5 mb-4 transition cursor-pointer shadow-2xs"
        >
          <div className="w-11 h-11 rounded-[14px] bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 18v-6a9 9 0 0118 0v6M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-black text-slate-900">Customer Support Desk</span>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                  activeTicketsCount > 0
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}
              >
                {activeTicketsCount > 0 ? `${activeTicketsCount} OPEN` : 'ALL CLEAR'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
              Reply, update status &amp; resolve tickets · {ticketCounts.all} total
            </p>
          </div>
          <span className="text-slate-400 font-black text-lg">›</span>
        </button>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {[
            {
              label: 'PENDING QUEUE',
              value: pendingSellers.length,
              color: 'text-amber-600',
              dot: 'bg-amber-500',
              sub: 'Needs review',
            },
            {
              label: 'APPROVED',
              value: approvedCount,
              color: 'text-emerald-600',
              dot: 'bg-emerald-500',
              sub: 'This session',
            },
            {
              label: 'REJECTED',
              value: rejectedCount,
              color: 'text-rose-600',
              dot: 'bg-rose-500',
              sub: 'This session',
            },
            {
              label: 'APPROVAL RATE',
              value: `${approvalRate}%`,
              color: 'text-[#0b5cff]',
              dot: 'bg-[#0b5cff]',
              sub: `${totalReviewed} reviewed`,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white rounded-[18px] border border-slate-200/90 p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black text-slate-400 tracking-wider">
                  {kpi.label}
                </span>
                <span className={`w-2 h-2 rounded-full ${kpi.dot}`} />
              </div>
              <p className={`text-2xl font-black tracking-tight ${kpi.color}`}>{kpi.value}</p>
              <p className="text-[11px] font-bold text-slate-400 mt-0.5">{kpi.sub}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[22px] border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-4 md:px-6 py-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('queue')}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
                    activeTab === 'queue'
                      ? 'bg-[#0b5cff] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Pending Queue ({pendingSellers.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('tickets');
                    fetchAllTickets(false);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'tickets'
                      ? 'bg-[#0b5cff] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>Support Desk</span>
                  {activeTicketsCount > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                        activeTab === 'tickets'
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {activeTicketsCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
                    activeTab === 'activity'
                      ? 'bg-[#0b5cff] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Audit Log ({activityLog.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('promotions')}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'promotions'
                      ? 'bg-[#0b5cff] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>Discounts &amp; Offers</span>
                  {pendingDiscountsCount > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                        activeTab === 'promotions'
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {pendingDiscountsCount}
                    </span>
                  )}
                </button>
              </div>

              {activeTab === 'queue' && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex-1 sm:w-64">
                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      id="zippy-admin-search"
                      type="text"
                      placeholder="Search name, email, ID... (Press /)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#f6f7fb] border border-gray-200 rounded-xl pl-10 pr-3 py-2 text-xs font-bold text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#0b5cff] focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-[#f6f7fb] border border-gray-200 rounded-xl px-3 py-2 text-xs font-black text-gray-700 focus:outline-none focus:border-[#0b5cff] cursor-pointer"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name (A-Z)</option>
                    <option value="email">Email (A-Z)</option>
                  </select>

                  <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                        viewMode === 'table'
                          ? 'bg-white text-gray-900 shadow-2xs'
                          : 'text-gray-500'
                      }`}
                    >
                      Table
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                        viewMode === 'grid'
                          ? 'bg-white text-gray-900 shadow-2xs'
                          : 'text-gray-500'
                      }`}
                    >
                      Grid
                    </button>
                  </div>
                </div>
              )}
            </div>

            {activeTab === 'queue' && selectedSellers.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50 border border-blue-200/70 rounded-xl px-4 py-2.5">
                <p className="text-xs font-black text-[#0b5cff]">
                  {selectedSellers.length} seller{selectedSellers.length > 1 ? 's' : ''} selected
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSellers([])}
                    disabled={bulkProcessing}
                    className="text-xs font-black text-gray-600 hover:text-gray-900 px-2 py-1 cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkConfirmType('reject')}
                    disabled={bulkProcessing}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-black px-3.5 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    Reject Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkConfirmType('approve')}
                    disabled={bulkProcessing}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3.5 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {bulkProcessing ? 'Processing...' : 'Approve Selected'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {activeTab === 'promotions' ? (
            <AdminPromotionsPanel
              apiUrl={API_URL}
              user={user}
              showToast={showToast}
              onPendingCountChange={setPendingDiscountsCount}
            />
          ) : activeTab === 'tickets' ? (
            <div className="p-4 md:p-6 bg-[#fafafc] space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    id="zippy-ticket-search"
                    type="text"
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    placeholder="Search ticket ID, customer, order... (Press /)"
                    className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-3 py-2 text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0b5cff]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: 'ALL', label: `All (${ticketCounts.all})` },
                    { key: 'OPEN', label: `Open (${ticketCounts.open})` },
                    { key: 'IN_PROGRESS', label: `In Progress (${ticketCounts.inProgress})` },
                    { key: 'RESOLVED', label: `Resolved (${ticketCounts.resolved})` },
                  ].map((f) => {
                    const active = ticketFilter === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setTicketFilter(f.key)}
                        className={`px-3 py-1.5 rounded-full text-[11.5px] font-extrabold transition cursor-pointer ${
                          active
                            ? 'bg-[#0b5cff] text-white'
                            : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {loadingTickets ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-slate-200/60 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                  <p className="text-base font-black text-slate-900">No tickets found</p>
                  <p className="text-xs font-semibold text-slate-400 mt-1">
                    Customer support tickets from Web and Mobile will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {filteredTickets.map((t) => {
                    const tid = t.id || t.ticketId || t._id;
                    const statusUpper = String(t.status || 'OPEN').toUpperCase();
                    const statusCls =
                      statusUpper === 'RESOLVED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : statusUpper === 'IN_PROGRESS'
                        ? 'bg-blue-50 text-[#0b5cff] border-blue-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200';
                    const prioCls =
                      t.priority === 'Urgent'
                        ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : t.priority === 'High'
                        ? 'bg-orange-50 text-orange-700 border-orange-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200';

                    return (
                      <div
                        key={tid}
                        className="bg-white rounded-[20px] p-4 border border-slate-200 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="bg-[#eef4ff] text-[#0b5cff] text-[11px] font-black px-2 py-0.5 rounded-lg">
                                #{tid}
                              </span>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${prioCls}`}>
                                {t.priority || 'Normal'}
                              </span>
                              <span className="text-[10px] font-extrabold text-slate-400">
                                {t.source || 'MOBILE'}
                              </span>
                            </div>

                            <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${statusCls}`}>
                              {statusUpper.replace('_', ' ')}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-sm font-black text-slate-900">{t.category}</h4>
                            <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">
                              {t.message}
                            </p>
                          </div>

                          <div className="bg-slate-50 rounded-xl px-3 py-2">
                            <p className="text-xs font-extrabold text-slate-900 truncate">
                              {t.name} · {t.contact}
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              {formatTicketDate(t.createdAt)}
                              {t.orderId ? ` · Order ${t.orderId}` : ''}
                            </p>
                          </div>

                          {t.adminReply && (
                            <div className="bg-[#eef4ff] border border-[#bfdbfe] rounded-xl p-2.5">
                              <p className="text-[9.5px] font-black text-[#0b5cff] uppercase mb-0.5">
                                YOUR REPLY
                              </p>
                              <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                                {t.adminReply}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                          <a
                            href={getContactHref(t)}
                            className="px-3.5 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold flex items-center justify-center transition"
                          >
                            Contact
                          </a>
                          <button
                            type="button"
                            onClick={() => openReplyModal(t)}
                            className="flex-1 h-9 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-black transition cursor-pointer"
                          >
                            {t.adminReply ? 'Update Reply' : 'Reply & Solve'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'queue' ? (
            loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredSellers.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-4 text-[#0b5cff] font-black text-2xl">
                  ✓
                </div>
                <h3 className="text-lg font-black text-gray-900 mb-1">
                  {searchQuery ? 'No matching sellers found' : 'All caught up!'}
                </h3>
                <p className="text-xs md:text-sm font-bold text-gray-400 max-w-sm mx-auto">
                  {searchQuery
                    ? 'Try clearing your search or searching by a different email.'
                    : 'There are no pending seller applications waiting for review right now.'}
                </p>
              </div>
            ) : viewMode === 'table' ? (
              <>
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-[#f9fafb] border-b border-gray-100 items-center">
                  <div className="col-span-1">
                    <input
                      type="checkbox"
                      className="admin-checkbox"
                      checked={
                        paginatedSellers.length > 0 &&
                        paginatedSellers.every((s) => selectedSellers.includes(s._id))
                      }
                      onChange={toggleSelectAllOnPage}
                    />
                  </div>
                  <div className="col-span-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Applicant
                  </div>
                  <div className="col-span-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Email
                  </div>
                  <div className="col-span-1 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Note
                  </div>
                  <div className="col-span-3 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">
                    Actions
                  </div>
                </div>

                <div className="divide-y divide-gray-100">
                  {paginatedSellers.map((seller) => {
                    const isBusy = actionId === seller._id;
                    const isSelected = selectedSellers.includes(seller._id);
                    const hasNote = Boolean(sellerNotes[seller._id]);

                    return (
                      <div
                        key={seller._id}
                        className={`grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-4 md:px-6 py-4 items-center hover:bg-blue-50/30 transition-colors ${
                          isBusy ? 'opacity-50' : ''
                        } ${isSelected ? 'bg-blue-50/50' : ''}`}
                      >
                        <div className="hidden md:block md:col-span-1">
                          <input
                            type="checkbox"
                            className="admin-checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(seller._id)}
                            disabled={isBusy}
                          />
                        </div>

                        <div
                          onClick={() => openInspector(seller)}
                          className="md:col-span-4 flex items-center gap-3 min-w-0 cursor-pointer group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0b5cff] to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-blue-500/20 shrink-0 group-hover:scale-105 transition-transform">
                            {String(seller.name || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-black text-sm text-gray-900 group-hover:text-[#0b5cff] truncate transition-colors">
                              {seller.name || 'Unnamed Seller'}
                            </p>
                            <p className="text-[11px] font-bold text-gray-400 truncate">
                              #{String(seller._id || '').slice(-6).toUpperCase()}
                              <span className="md:hidden"> · {seller.email}</span>
                            </p>
                          </div>
                        </div>

                        <div className="hidden md:block md:col-span-3 min-w-0">
                          <p className="text-xs font-bold text-gray-600 truncate">
                            {seller.email || 'no-email@zippy.com'}
                          </p>
                        </div>

                        <div className="hidden md:block md:col-span-1">
                          <button
                            type="button"
                            onClick={() => openInspector(seller)}
                            className={`text-[10px] font-black px-2 py-1 rounded-lg cursor-pointer ${
                              hasNote
                                ? 'bg-blue-50 text-[#0b5cff]'
                                : 'bg-gray-100 text-gray-400 hover:text-gray-700'
                            }`}
                          >
                            {hasNote ? 'View' : '+ Note'}
                          </button>
                        </div>

                        <div className="md:col-span-3 flex items-center gap-2 md:justify-end">
                          <button
                            type="button"
                            onClick={() => openInspector(seller)}
                            className="px-3 py-2 rounded-xl text-xs font-black text-gray-600 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ seller, action: 'reject' })}
                            disabled={isBusy}
                            className="flex-1 md:flex-none px-3 py-2 rounded-xl text-xs font-black text-rose-600 bg-rose-50 border border-rose-100 hover:bg-rose-600 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ seller, action: 'approve' })}
                            disabled={isBusy}
                            className="flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs font-black text-white bg-gray-900 hover:bg-emerald-600 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-[#fafafc]">
                {paginatedSellers.map((seller) => {
                  const isSelected = selectedSellers.includes(seller._id);
                  return (
                    <div
                      key={seller._id}
                      className={`bg-white rounded-2xl border p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'border-[#0b5cff] ring-2 ring-blue-100'
                          : 'border-gray-200/80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <input
                            type="checkbox"
                            className="admin-checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(seller._id)}
                          />
                          <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            #{String(seller._id || '').slice(-6).toUpperCase()}
                          </span>
                        </div>

                        <div
                          onClick={() => openInspector(seller)}
                          className="flex flex-col items-center text-center cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#0b5cff] to-indigo-600 flex items-center justify-center text-white font-black text-sm mb-2">
                            {String(seller.name || 'S').charAt(0).toUpperCase()}
                          </div>
                          <h4 className="font-black text-sm text-gray-900 truncate w-full">
                            {seller.name || 'Unnamed Seller'}
                          </h4>
                          <p className="text-[11px] font-bold text-gray-400 truncate w-full">
                            {seller.email}
                          </p>
                        </div>

                        {sellerNotes[seller._id] && (
                          <p className="text-[11px] font-bold text-blue-700 bg-blue-50 rounded-lg px-3 py-2 mt-3 line-clamp-2">
                            {sellerNotes[seller._id]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pt-3 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => openInspector(seller)}
                          className="w-full py-2 rounded-xl text-xs font-black text-gray-600 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
                        >
                          Inspect
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ seller, action: 'reject' })}
                            className="py-2 rounded-xl text-xs font-black text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-600 hover:text-white transition cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDialog({ seller, action: 'approve' })}
                            className="py-2 rounded-xl text-xs font-black text-white bg-gray-900 hover:bg-emerald-600 transition cursor-pointer"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="p-6">
              {activityLog.length === 0 ? (
                <div className="text-center py-16">
                  <h4 className="font-black text-base text-gray-900">
                    No moderation actions yet
                  </h4>
                  <p className="text-xs font-bold text-gray-400 mt-1">
                    Approvals and rejections performed in this session will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activityLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-4 bg-[#f6f7fb] border border-gray-200/70 rounded-2xl px-4 py-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                            entry.action === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {entry.action}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs md:text-sm font-black text-gray-900 truncate">
                            {entry.sellerName}
                          </p>
                          <p className="text-[11px] font-bold text-gray-400 truncate">
                            {entry.sellerEmail}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-black text-gray-400 shrink-0">
                        {entry.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'queue' && filteredSellers.length > ITEMS_PER_PAGE && (
            <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between bg-[#fafafc]">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="px-4 py-2 rounded-xl text-xs font-black bg-white border border-gray-200 text-gray-700 hover:border-[#0b5cff] hover:text-[#0b5cff] disabled:opacity-40 cursor-pointer transition"
              >
                ← Prev
              </button>
              <span className="text-xs font-black text-gray-500">
                Page <span className="text-[#0b5cff]">{safePage}</span> of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="px-4 py-2 rounded-xl text-xs font-black bg-white border border-gray-200 text-gray-700 hover:border-[#0b5cff] hover:text-[#0b5cff] disabled:opacity-40 cursor-pointer transition"
              >
                Next →
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between mt-5 gap-2 px-1">
          <p className="text-xs font-bold text-slate-400">
            Zippy Admin Console · Press{' '}
            <kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px]">
              /
            </kbd>{' '}
            to search
          </p>
          <p className="text-xs font-bold text-slate-400">
            Showing {paginatedSellers.length} of {filteredSellers.length} pending applications
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLogoutModalOpen(true)}
          className="w-full mt-5 h-12 rounded-2xl bg-[#fff1f2] hover:bg-rose-100 border border-[#fecdd3] text-[#e11d48] text-sm font-black flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out of Admin Console
        </button>
      </div>
    </div>
  );
}

function SellerStatusView({ user, onLogout }) {
  const status = String(user?.status || '').toUpperCase();
  const isRejected = status === 'REJECTED' || user?.isRejected === true;

  return (
    <div className="min-h-[80vh] bg-[#f6f7fb] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-[2rem] border border-gray-200/80 shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-7 md:p-8 text-center">
        <div
          className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-5 ${
            isRejected
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-amber-50 text-amber-600 border border-amber-200'
          }`}
        >
          {isRejected ? '✕' : '⏳'}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-widest mb-3 ${
            isRejected
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isRejected ? 'bg-rose-500' : 'bg-amber-500 animate-pulse'
            }`}
          ></span>
          {isRejected ? 'Application Rejected' : 'Approval Pending'}
        </span>

        <h2 className="text-2xl font-black text-gray-900 tracking-tight">
          {isRejected ? 'Seller Request Not Approved' : 'Verification In Progress'}
        </h2>

        <p className="text-xs md:text-sm font-bold text-gray-500 mt-2 leading-relaxed">
          {isRejected
            ? 'Your seller application was rejected by the Zippy Admin team. Please contact support or sign out to use another account.'
            : 'Your seller application is currently under review. You will get full dashboard access as soon as an admin approves it.'}
        </p>

        <div className="mt-6 bg-[#f6f7fb] rounded-2xl p-4 border border-gray-200/70 text-left space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">Account</span>
            <span className="text-gray-900">{user?.name || 'Seller'}</span>
          </div>
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">Contact</span>
            <span className="text-gray-900">{user?.phone || user?.mobile || user?.email || '—'}</span>
          </div>
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">Status</span>
            <span className={isRejected ? 'text-rose-600 font-black' : 'text-amber-600 font-black'}>
              {isRejected ? 'REJECTED' : 'PENDING'}
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          {!isRejected && (
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-[#0b5cff] hover:bg-blue-700 text-white font-black text-xs md:text-sm py-3.5 rounded-xl transition-all cursor-pointer shadow-md"
            >
              Check Status Again
            </button>
          )}

          {isRejected && (
            <a
              href="mailto:support@zippygroceries.com?subject=Rejected%20Seller%20Application"
              className="block w-full bg-gray-900 hover:bg-black text-white font-black text-xs md:text-sm py-3.5 rounded-xl transition-all"
            >
              Contact Zippy Support
            </a>
          )}

          <button
            onClick={onLogout}
            className="w-full bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 font-black text-xs md:text-sm py-3.5 rounded-xl transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   ULTRA-PREMIUM ACCOUNT VIEW (DESKTOP + MOBILE)
========================================= */
function AccountView({
  user,
  onLogout,
  setView,
  savedAddresses = [],
  selectedAddress,
  onSelectAddress,
  onOpenAddressModal,
  onDeleteAddress,
  walletBalance = 0,
  walletTransactions = [],
  refreshWallet,
}) {
  const [myOrders, setMyOrders] = useState([]);
  const [filterTab, setFilterTab] = useState('ALL');
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAllAddresses, setShowAllAddresses] = useState(false);

  // Modals
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPlusModal, setShowPlusModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [activeOrderModal, setActiveOrderModal] = useState(null);
  const [copiedRefer, setCopiedRefer] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState('200');
  const [addingMoney, setAddingMoney] = useState(false);

  // Cancellation & Refund Modal State
  const [cancelTargetOrder, setCancelTargetOrder] = useState(null);
  const [selectedRefundMethod, setSelectedRefundMethod] = useState('WALLET');
  const [selectedCancelReason, setSelectedCancelReason] = useState('Ordered by mistake');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [cancelSuccessData, setCancelSuccessData] = useState(null);

  const CANCEL_REASONS = [
    'Ordered by mistake',
    'Want to change items or address',
    'Delivery taking too long',
    'Found a better price',
    'Changed my mind',
  ];

  // Persistent Settings Preferences
  const [prefs, setPrefs] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('zippy_user_prefs')) || {
          orderAlerts: true,
          whatsappUpdates: true,
          soundEffects: false,
        }
      );
    } catch {
      return { orderAlerts: true, whatsappUpdates: true, soundEffects: false };
    }
  });

  const togglePref = (key) => {
    setPrefs((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem('zippy_user_prefs', JSON.stringify(updated));
      return updated;
    });
  };

  // Lock background scroll whenever any Account modal is open
  const anyModalOpen =
    showSettingsModal ||
    showPlusModal ||
    showHelpModal ||
    showWalletModal ||
    Boolean(activeOrderModal) ||
    Boolean(cancelTargetOrder);

  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyModalOpen]);

  const currentUserId = user?._id || user?.id || user?.email;

  const fetchMyOrders = () => {
  if (!user) {
    setMyOrders([]);
    return;
  }

  const uid = String(currentUserId || user._id || user.id || '').trim();
  const uEmail = String(user.email || '').trim().toLowerCase();

  fetch(
    `${API_URL}/orders/user/${encodeURIComponent(uid)}?email=${encodeURIComponent(uEmail)}`
  )
    .then((res) => res.json())
    .then((data) => {
      if (!Array.isArray(data)) {
        setMyOrders([]);
        return;
      }

      setMyOrders(data);

      setActiveOrderModal((prev) => {
        if (!prev?._id) return prev;
        return data.find((item) => item._id === prev._id) || prev;
      });
    })
    .catch((err) => console.error(err));
};

  useEffect(() => {
    fetchMyOrders();
    const interval = setInterval(fetchMyOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  const openCancelModal = (order) => {
    setActiveOrderModal(null);
    setCancelTargetOrder(order);
    setSelectedRefundMethod('WALLET');
    setSelectedCancelReason('Ordered by mistake');
    setCancelError('');
    setCancelSuccessData(null);
  };

  const closeCancelModal = () => {
    if (isCancelling) return;
    setCancelTargetOrder(null);
    setCancelError('');
    setCancelSuccessData(null);
  };

  const getOrderRefundAmount = (order) =>
    Math.max(
      0,
      Math.round(Number(order?.totalAmount || 0) + Number(order?.deliveryFee || 0))
    );

  const handleConfirmCancelOrder = async () => {
    if (!cancelTargetOrder?._id || isCancelling) return;
    setIsCancelling(true);
    setCancelError('');

    try {
      const res = await fetch(`${API_URL}/orders/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: cancelTargetOrder._id,
          refundMethod: selectedRefundMethod,
          cancelReason: selectedCancelReason,
          userId: currentUserId,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setCancelError(data.message || 'Could not cancel this order. Please try again.');
        setIsCancelling(false);
        return;
      }

      // Immediately update local orders list + live Wallet balance
      if (data.order?._id) {
        setMyOrders((prev) =>
          prev.map((item) => (item._id === data.order._id ? data.order : item))
        );
      }
      await refreshWallet?.();
      fetchMyOrders();

      setCancelSuccessData({
        message: data.message,
        order: data.order,
        walletBalance: data.walletBalance,
        walletRefundedAmount: data.walletRefundedAmount || 0,
        razorpayRefundedAmount: data.razorpayRefundedAmount || 0,
      });
    } catch (err) {
      console.error('Cancel order error:', err);
      setCancelError('Network error while cancelling order. Please check your connection.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchMyOrders();
    refreshWallet?.();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const defaultAddress = selectedAddress || savedAddresses[0] || null;
  const totalSpent = myOrders
    .filter((o) => String(o.status || '').toUpperCase() !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const totalSaved = Math.round(
    myOrders
      .filter((o) => String(o.status || '').toUpperCase() !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.discountAmount || 0), 0)
  );
  const referralCode = `ZIPPY-${user.name.replace(/\s+/g, '').substring(0, 4).toUpperCase()}50`;

  const handleAddMoneyToWallet = async () => {
    const amt = Number(topupAmount);
    if (!amt || amt < 10) return alert('Minimum top-up is ₹10');
    setAddingMoney(true);

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setAddingMoney(false);
      return alert('Razorpay failed to load. Are you online?');
    }

    try {
      const orderData = await fetch(`${API_URL}/payment/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amt }),
      }).then((r) => r.json());

      if (!orderData || !orderData.id) {
        setAddingMoney(false);
        return alert('Server error! Could not start wallet top-up.');
      }

      const rzp = new window.Razorpay({
        key: 'rzp_test_T4Zw9v5VFk4BbP',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Zippy Wallet',
        description: `Add ₹${amt} to Zippy Wallet`,
        order_id: orderData.id,
        modal: { ondismiss: () => setAddingMoney(false) },
        handler: async (response) => {
          const verify = await fetch(`${API_URL}/payment/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          if (verify.ok) {
            await fetch(`${API_URL}/wallet/add`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: currentUserId,
                amount: amt,
                paymentId: response.razorpay_payment_id,
              }),
            });
            await refreshWallet?.();
          } else {
            alert('Payment verification failed.');
          }
          setAddingMoney(false);
        },
        prefill: {
          name: user?.name || 'Zippy Customer',
          email: user?.email || 'customer@zippy.in',
        },
        theme: { color: '#0b5cff' },
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      setAddingMoney(false);
    }
  };

  const formatOrderDate = (order) => {
    if (!order?.createdAt) return 'Recent order';
    try {
      return new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'Recent order';
    }
  };

  const getStatusMeta = (status) => {
    const s = String(status || '').toUpperCase();
    if (s === 'DELIVERED') {
      return {
        label: 'Delivered',
        pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
        progress: 100,
      };
    }
    if (s === 'DISPATCHED') {
      return {
        label: 'Shipped',
        pill: 'bg-blue-50 text-[#0b5cff] border-blue-200/70',
        progress: 75,
      };
    }
    if (s === 'CANCELLED') {
      return {
        label: 'Cancelled',
        pill: 'bg-rose-50 text-rose-600 border-rose-200/70',
        progress: 0,
      };
    }
    return {
      label: s === 'PACKING' ? 'Packing' : 'Processing',
      pill: 'bg-amber-50 text-amber-700 border-amber-200/70',
      progress: s === 'PACKING' ? 50 : 25,
    };
  };

  const filteredOrders = myOrders.filter((o) => {
    const s = String(o.status || '').toUpperCase();
    if (filterTab === 'ALL') return true;
    if (filterTab === 'PROCESSING') return s === 'RECEIVED' || s === 'PACKING';
    if (filterTab === 'SHIPPED') return s === 'DISPATCHED';
    if (filterTab === 'DELIVERED') return s === 'DELIVERED';
    if (filterTab === 'CANCELLED') return s === 'CANCELLED';
    return true;
  });

  const visibleOrders = showAllOrders ? filteredOrders : filteredOrders.slice(0, 2);

  const steps = [
    { label: 'Placed', min: 25 },
    { label: 'Packing', min: 50 },
    { label: 'On Way', min: 75 },
    { label: 'Delivered', min: 100 },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7ff] pb-16 relative z-10 selection:bg-blue-100 selection:text-blue-900">
      {/* Ambient Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-200/40 rounded-full blur-[110px]" />
        <div className="absolute top-1/2 -left-24 w-80 h-80 bg-indigo-200/35 rounded-full blur-[110px]" />
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-7 animate-fade-in-up">
        {/* MOBILE TOP BAR */}
        <div className="flex md:hidden items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => setView('home')}
            className="w-10 h-10 rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 active:scale-95 transition cursor-pointer"
            aria-label="Back to Home"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <span className="text-lg font-black tracking-tight text-[#0b5cff]">zippy</span>

          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="w-10 h-10 rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 active:scale-95 transition cursor-pointer"
            aria-label="Account Settings"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>

        {/* DESKTOP HEADER BAR */}
        <div className="hidden md:flex items-center justify-between mb-6">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setView('home')}
              className="w-10 h-10 rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 hover:bg-[#0b5cff] hover:text-white hover:border-[#0b5cff] transition cursor-pointer"
              aria-label="Back to Store"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                My Account
              </h1>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                Manage your profile, saved addresses & live orders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="px-4 py-2.5 rounded-full bg-white border border-slate-200/80 hover:border-blue-200 hover:text-[#0b5cff] shadow-xs text-xs font-extrabold text-slate-700 flex items-center gap-2 transition cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>
        </div>

        {/* RESPONSIVE 12-COLUMN GRID (1-Col Mobile, 2-Col Laptop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* LEFT COLUMN (5 COLS ON LAPTOP) */}
          <div className="lg:col-span-5 space-y-4">
            {/* 1. PROFILE CARD */}
            <div className="bg-white/90 backdrop-blur-md rounded-[1.75rem] border border-slate-200/75 shadow-[0_10px_30px_rgba(15,23,42,0.04)] p-4 sm:p-5">
              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0b5cff] via-blue-600 to-indigo-600 text-white flex items-center justify-center text-2xl font-black uppercase shadow-[0_10px_24px_rgba(11,92,255,0.28)]">
                    {user.name?.charAt(0) || 'Z'}
                  </div>
                  <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate">
                      {user.name}
                    </h2>
                    <span
                      className="inline-flex items-center justify-center shrink-0 text-[#0b5cff]"
                      title="Verified Zippy Account"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified Zippy Account">
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                        />
                      </svg>
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">
                    {user.email || 'View & manage your account'}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] font-bold text-slate-600">
                    <span>{myOrders.length} Orders</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <span className="text-emerald-600">₹{totalSaved} Saved</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. COMBINED WALLET & ZIPPY PLUS GRADIENT CARD */}
            <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-[#0b5cff] via-[#2563eb] to-[#4f46e5] p-4 sm:p-5 text-white shadow-[0_16px_36px_rgba(11,92,255,0.26)]">
              <div className="absolute -right-10 -top-10 w-36 h-36 bg-white/12 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-cyan-300/15 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowWalletModal(true)}
                  className="flex items-center gap-3 min-w-0 text-left cursor-pointer group active:scale-[0.98] transition"
                >
                  <div className="w-11 h-11 rounded-2xl bg-white/18 backdrop-blur-md border border-white/25 group-hover:bg-white/25 flex items-center justify-center shrink-0 transition">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-blue-100 leading-none">Wallet Balance</p>
                    <p className="text-xl font-black tracking-tight mt-1 tabular-nums flex items-center gap-1">
                      ₹{walletBalance}
                      <span className="text-sm text-blue-200 group-hover:translate-x-0.5 transition-transform">›</span>
                    </p>
                  </div>
                </button>

                <div className="w-px h-10 bg-white/20 shrink-0" />

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <svg
                        className="w-4 h-4 text-amber-300 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M3.5 18.5a1 1 0 001 1h15a1 1 0 001-1v-1.25H3.5v1.25zM2.6 8.2a1 1 0 011.58-.34l3.57 3.05 3.43-5.2a1 1 0 011.64 0l3.43 5.2 3.57-3.05a1 1 0 011.63.93l-1.35 7.21H3.9L2.55 8.79a1 1 0 01.05-.59z" />
                      </svg>
                      <span className="text-xs font-extrabold tracking-tight">Zippy Plus</span>
                    </div>
                    <p className="text-[10px] font-medium text-blue-100/90 mt-0.5">Free delivery & perks</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPlusModal(true)}
                    className="px-3.5 py-2 rounded-full bg-white text-[#0b5cff] hover:bg-blue-50 active:scale-95 text-[11px] font-extrabold shadow-sm transition cursor-pointer"
                  >
                    Upgrade
                  </button>
                </div>
              </div>
            </div>

            {/* 3. QUICK ACTIONS STRIP */}
            <div className="bg-white rounded-[1.5rem] border border-slate-200/75 shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-2.5 grid grid-cols-4 divide-x divide-slate-100">
              {[
                {
                  label: 'My Orders',
                  action: () => {
                    setShowAllOrders(true);
                    document.getElementById('zippy-orders-section')?.scrollIntoView({ behavior: 'smooth' });
                  },
                  icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  ),
                },
                {
                  label: 'Wishlist',
                  action: () => setView('home'),
                  icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  ),
                },
                {
                  label: 'Addresses',
                  action: () => onOpenAddressModal?.(),
                  icon: (
                    <>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </>
                  ),
                },
                {
                  label: 'Support',
                  action: () => setShowHelpModal(true),
                  icon: (
                    <>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.75 11V10a7.25 7.25 0 0114.5 0v1" />
                      <rect x="3" y="11" width="3.5" height="5.5" rx="1.75" />
                      <rect x="17.5" y="11" width="3.5" height="5.5" rx="1.75" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.25 16.5c0 2.1-1.6 3.5-4.25 3.5h-1" />
                      <rect x="10.5" y="18.75" width="3.5" height="2.5" rx="1.25" />
                    </>
                  ),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex flex-col items-center justify-center py-1.5 px-1 gap-1.5 group cursor-pointer active:scale-95 transition"
                >
                  <span className="w-10 h-10 rounded-2xl bg-[#eef4ff] text-[#0b5cff] group-hover:bg-[#0b5cff] group-hover:text-white flex items-center justify-center transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                      {item.icon}
                    </svg>
                  </span>
                  <span className="text-[11px] font-bold text-slate-700 leading-none">{item.label}</span>
                </button>
              ))}
            </div>

            {/* 4. SAVED ADDRESSES (INLINE EXPAND ON MANAGE ALL) */}
            <div className="bg-white rounded-[1.75rem] border border-slate-200/75 shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <h2 className="text-[15px] font-extrabold text-slate-900">
                    Saved Addresses {savedAddresses.length > 0 && `(${savedAddresses.length})`}
                  </h2>
                </div>

                {savedAddresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllAddresses((prev) => !prev)}
                    className="text-xs font-bold text-[#0b5cff] hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    {showAllAddresses ? 'Show Less' : 'Manage All'}
                    <svg
                      className={`w-3.5 h-3.5 transition-transform ${showAllAddresses ? 'rotate-90' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}
              </div>

              {savedAddresses.length === 0 ? (
                <div className="rounded-2xl bg-[#f8faff] border border-dashed border-slate-200 p-4 text-center">
                  <p className="text-xs font-bold text-slate-600">No default delivery address saved yet</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {(showAllAddresses ? savedAddresses : [defaultAddress].filter(Boolean)).map((addr) => {
                    const addrId = addr._id || addr.id;
                    const isDefault = (defaultAddress?._id || defaultAddress?.id) === addrId;
                    return (
                      <div
                        key={addrId}
                        onClick={() => onSelectAddress?.(addr)}
                        className={`rounded-2xl p-3 border transition cursor-pointer ${
                          isDefault
                            ? 'bg-[#f8faff] border-[#0b5cff]/40 ring-1 ring-[#0b5cff]/10'
                            : 'bg-white border-slate-200/75 hover:border-blue-200'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center shrink-0 mt-0.5">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-extrabold text-slate-900">
                                  {addr.label || 'Home'}
                                </span>
                                {isDefault ? (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                                    ✓ Default
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-bold text-[#0b5cff]">
                                    Tap to set default
                                  </span>
                                )}
                              </div>

                              {showAllAddresses && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteAddress?.(addrId);
                                  }}
                                  className="text-[11px] font-bold text-rose-500 hover:text-rose-700 px-1.5 py-0.5 cursor-pointer shrink-0"
                                >
                                  Delete
                                </button>
                              )}
                            </div>

                            <p className="text-[11.5px] font-medium text-slate-600 mt-0.5 leading-snug">
                              {addr.houseNo}, {addr.area}, {addr.city} - {addr.pincode}
                            </p>
                            {showAllAddresses && addr.phone && (
                              <p className="text-[11px] font-bold text-slate-500 mt-1">
                                {addr.fullName} · +91 {addr.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => onOpenAddressModal?.('add')}
                className="w-full py-2.5 rounded-xl bg-[#eef4ff] hover:bg-blue-100/80 text-[#0b5cff] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add New Address
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN (7 COLS ON LAPTOP) */}
          <div className="lg:col-span-7 space-y-4">
            {/* 5. MY ORDERS (COMPACT LATEST 2 + VIEW ALL) */}
            <div
              id="zippy-orders-section"
              className="bg-white rounded-[1.75rem] border border-slate-200/75 shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#0b5cff] flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </span>
                  <h2 className="text-base font-extrabold text-slate-900">My Orders</h2>
                </div>

                {filteredOrders.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAllOrders((prev) => !prev)}
                    className="text-xs font-bold text-[#0b5cff] hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    {showAllOrders ? 'Show Less' : `View All (${filteredOrders.length})`}
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto hide-scroll pb-0.5">
                {[
                  { id: 'ALL', label: `All (${myOrders.length})` },
                  { id: 'PROCESSING', label: 'Processing' },
                  { id: 'SHIPPED', label: 'Shipped' },
                  { id: 'DELIVERED', label: 'Delivered' },
                  { id: 'CANCELLED', label: 'Cancelled' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap transition cursor-pointer ${
                      filterTab === tab.id
                        ? 'bg-[#0b5cff] text-white shadow-sm shadow-blue-500/25'
                        : 'bg-[#f4f7ff] text-slate-600 hover:bg-blue-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Compact Order Cards */}
              {visibleOrders.length === 0 ? (
                <div className="rounded-2xl bg-[#f8faff] border border-dashed border-slate-200 py-10 px-4 text-center">
                  <p className="text-sm font-extrabold text-slate-800">No orders found</p>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {myOrders.length === 0
                      ? 'Place your first order to track it live here.'
                      : 'Try switching to another status filter.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleOrders.map((o) => {
                    const shortId = o._id ? o._id.substring(o._id.length - 6).toUpperCase() : '---';
                    const firstItem = o.items?.[0];
                    const itemCount = o.items?.length || 0;
                    const meta = getStatusMeta(o.status);
                    const statusUpper = String(o.status || '').toUpperCase();
                    const canCancel = statusUpper === 'RECEIVED';
                    const isCancelled = statusUpper === 'CANCELLED';

                    return (
                      <div
                        key={o._id}
                        className="rounded-2xl bg-[#fafcff] border border-slate-200/75 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3.5 hover:border-blue-200 hover:shadow-xs transition"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border border-slate-100 p-1.5 flex items-center justify-center shrink-0">
                            {firstItem?.imagePath ? (
                              <img
                                src={getImgSrc(firstItem.imagePath)}
                                alt={firstItem.title || 'Order item'}
                                className="w-full h-full object-contain mix-blend-multiply"
                                onError={(e) => (e.target.src = 'https://via.placeholder.com/50')}
                              />
                            ) : (
                              <span className="text-lg">🛍️</span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                Order #{shortId}
                              </p>
                              {itemCount > 1 && (
                                <span className="text-[10px] font-bold text-slate-400">
                                  {itemCount} items
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5 truncate tabular-nums">
                              {formatOrderDate(o)} · ₹{Number(o.totalAmount || 0).toFixed(0)}
                            </p>
                            <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                              <span
                                className={`inline-flex items-center text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${meta.pill}`}
                              >
                                {meta.label}
                              </span>
                              {isCancelled && o.refundAmount > 0 && (
                                <span className="inline-flex items-center text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                                  {o.refundMethod === 'WALLET'
                                    ? `₹${o.refundAmount} Wallet Refunded`
                                    : `₹${o.refundAmount} Refund ${o.refundStatus === 'COMPLETED' ? 'Done' : 'Initiated'}`}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 justify-end">
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => openCancelModal(o)}
                              className="px-3 py-2 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200/80 text-[11px] sm:text-xs font-extrabold transition cursor-pointer active:scale-95"
                            >
                              Cancel
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setActiveOrderModal(o)}
                            className="px-3.5 py-2 rounded-full bg-white hover:bg-[#eef4ff] border border-blue-200 text-[#0b5cff] text-[11px] sm:text-xs font-extrabold flex items-center gap-1 transition cursor-pointer"
                          >
                            {isCancelled ? 'Details' : 'Track Order'}
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 6. DEDICATED CUSTOMER SUPPORT BANNER */}
            <div className="rounded-[1.75rem] bg-gradient-to-r from-[#eef4ff] via-[#e6efff] to-[#edf2ff] border border-blue-200/70 p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white text-[#0b5cff] shadow-xs flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.75 11V10a7.25 7.25 0 0114.5 0v1" />
                    <rect x="3" y="11" width="3.5" height="5.5" rx="1.75" />
                    <rect x="17.5" y="11" width="3.5" height="5.5" rx="1.75" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.25 16.5c0 2.1-1.6 3.5-4.25 3.5h-1" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">Need Help?</h3>
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-0.5">
                    Our team is here to help you 24/7
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                className="shrink-0 px-4 py-2.5 rounded-full bg-white hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-200 text-[11px] sm:text-xs font-extrabold shadow-xs transition cursor-pointer flex items-center gap-1"
              >
                Contact Support
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* UPGRADED SETTINGS MODAL */}
      {showSettingsModal && (
        <div
          onClick={() => setShowSettingsModal(false)}
          className="fixed inset-0 z-[200] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[88dvh] bg-white rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-black text-slate-900">Account Settings</h3>
                <p className="text-[11px] font-medium text-slate-500">Preferences, sync & security</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-12 sm:pb-5 space-y-4">
              {/* Notification Preferences */}
              <div className="rounded-2xl bg-[#f8faff] border border-slate-200/75 p-3.5 space-y-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Preferences
                </p>

                {[
                  { key: 'orderAlerts', title: 'Live Order Alerts', sub: 'Status updates as your order moves' },
                  { key: 'whatsappUpdates', title: 'WhatsApp Delivery Updates', sub: 'Receive rider & invoice messages' },
                  { key: 'soundEffects', title: 'Sound Effects', sub: 'Chime on order confirmation' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{item.title}</p>
                      <p className="text-[10.5px] font-medium text-slate-500">{item.sub}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePref(item.key)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                        prefs[item.key] ? 'bg-[#0b5cff] justify-end' : 'bg-slate-200 justify-start'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs block" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Quick Tools */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  className="w-full p-3.5 rounded-2xl bg-[#f4f7ff] hover:bg-blue-50 flex items-center justify-between text-xs font-extrabold text-slate-800 cursor-pointer transition"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className={`w-4 h-4 text-[#0b5cff] ${isRefreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Sync Orders & Profile
                  </span>
                  <span className="text-[#0b5cff]">{isRefreshing ? 'Syncing...' : 'Sync Now'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    onOpenAddressModal?.();
                  }}
                  className="w-full p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-extrabold text-slate-800 cursor-pointer transition"
                >
                  <span>Manage Saved Addresses</span>
                  <span className="text-slate-400">{savedAddresses.length} saved ›</span>
                </button>
              </div>

              {/* Refer & Earn */}
              <div className="p-3.5 rounded-2xl bg-amber-50/75 border border-amber-200/70 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-slate-900">Refer & Earn ₹50</p>
                  <p className="text-[11px] font-bold text-amber-700 mt-0.5">{referralCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(referralCode);
                    setCopiedRefer(true);
                    setTimeout(() => setCopiedRefer(false), 1500);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-amber-300 text-amber-800 text-[11px] font-extrabold cursor-pointer"
                >
                  {copiedRefer ? '✓ Copied' : 'Copy'}
                </button>
              </div>

              {/* Logout */}
              <button
                type="button"
                onClick={() => {
                  setShowSettingsModal(false);
                  onLogout();
                }}
                className="w-full py-3.5 rounded-2xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-black transition cursor-pointer"
              >
                Logout from Zippy
              </button>

              <p className="text-center text-[10px] font-semibold text-slate-400 pt-1">
                Zippy Quick Commerce · v2.4
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ORDER TRACKING & RECEIPT MODAL */}
      {activeOrderModal && (
        <div
          onClick={() => setActiveOrderModal(null)}
          className="fixed inset-0 z-[200] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[85dvh] bg-white rounded-t-[2rem] sm:rounded-3xl p-5 pb-12 sm:pb-5 shadow-2xl overflow-y-auto overscroll-contain space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Order #{activeOrderModal._id?.slice(-6).toUpperCase()}
                </h3>
                <p className="text-[11px] font-semibold text-slate-500">
                  {formatOrderDate(activeOrderModal)} · Total ₹{Number(activeOrderModal.totalAmount || 0).toFixed(0)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrderModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            </div>

            {String(activeOrderModal.status || '').toUpperCase() === 'CANCELLED' ? (
              <div className="rounded-2xl bg-rose-50/80 border border-rose-200/80 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-rose-700">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Order Cancelled
                  </span>
                  {activeOrderModal.refundAmount > 0 && (
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Refund {activeOrderModal.refundStatus === 'COMPLETED' ? 'Completed' : 'Initiated'}
                    </span>
                  )}
                </div>

                {activeOrderModal.refundAmount > 0 && (
                  <div className="rounded-xl bg-white border border-rose-100 p-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-semibold">Refund Amount</span>
                      <span className="font-black text-emerald-700">₹{activeOrderModal.refundAmount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-semibold">Destination</span>
                      <span className="font-extrabold text-slate-800">
                        {activeOrderModal.refundMethod === 'WALLET'
                          ? 'Zippy Wallet (Instant)'
                          : 'Original Payment (5–7 days)'}
                      </span>
                    </div>
                    {activeOrderModal.refundId && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-semibold">Ref ID</span>
                        <span className="font-mono text-[11px] font-bold text-slate-600">
                          {activeOrderModal.refundId}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {activeOrderModal.cancelReason && (
                  <p className="text-[11px] font-semibold text-rose-700/85">
                    Reason: {activeOrderModal.cancelReason}
                  </p>
                )}
              </div>
            ) : (
              (() => {
                const meta = getStatusMeta(activeOrderModal.status);
                const isDelivered = activeOrderModal.status === 'DELIVERED';
                return (
                  <div className="relative flex justify-between items-center py-2">
                    <div className="absolute left-0 right-0 top-5 h-1 bg-slate-100 rounded-full" />
                    <div
                      className={`absolute left-0 top-5 h-1 rounded-full transition-all duration-500 ${
                        isDelivered ? 'bg-emerald-500' : 'bg-[#0b5cff]'
                      }`}
                      style={{ width: `${Math.max(0, ((meta.progress - 25) / 75) * 100)}%` }}
                    />
                    {steps.map((step, i) => {
                      const done = meta.progress >= step.min;
                      return (
                        <div key={step.label} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-6 h-6 rounded-full text-[10px] font-black flex items-center justify-center border-2 ${
                              done
                                ? isDelivered
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : 'bg-[#0b5cff] border-[#0b5cff] text-white'
                                : 'bg-white border-slate-200 text-slate-300'
                            }`}
                          >
                            {done ? '✓' : i + 1}
                          </div>
                          <span className={`text-[10px] font-bold mt-1 ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}

            {activeOrderModal.deliveryAddress?.area && (
              <div className="rounded-2xl bg-[#f4f7ff] border border-blue-100 p-3 text-xs">
                <p className="font-extrabold text-slate-900">
                  {activeOrderModal.deliveryAddress.fullName} ({activeOrderModal.deliveryAddress.label || 'Home'})
                </p>
                <p className="text-slate-600 font-medium mt-0.5">
                  {activeOrderModal.deliveryAddress.houseNo}, {activeOrderModal.deliveryAddress.area},{' '}
                  {activeOrderModal.deliveryAddress.city} - {activeOrderModal.deliveryAddress.pincode}
                </p>
                {activeOrderModal.deliveryAddress.phone && (
                  <p className="text-slate-700 font-bold mt-1">+91 {activeOrderModal.deliveryAddress.phone}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              {(activeOrderModal.items || []).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-slate-50 rounded-xl p-2.5">
                  <span className="font-bold text-slate-800 truncate pr-3">
                    {item.quantity}x {item.title}
                  </span>
                  <span className="font-black text-slate-900 shrink-0">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* CANCELLATION ACTION FOOTER INSIDE TRACK MODAL */}
            {String(activeOrderModal.status || '').toUpperCase() === 'RECEIVED' && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-semibold text-slate-500 text-center">
                  Free cancellation with 100% refund available before packing begins.
                </p>
                <button
                  type="button"
                  onClick={() => openCancelModal(activeOrderModal)}
                  className="w-full py-3 rounded-2xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-black transition cursor-pointer active:scale-[0.99]"
                >
                  Cancel Order & Choose Refund Method
                </button>
              </div>
            )}

            {['PACKING', 'DISPATCHED'].includes(String(activeOrderModal.status || '').toUpperCase()) && (
              <div className="rounded-xl bg-amber-50/75 border border-amber-200/70 px-3 py-2.5 text-[11px] font-semibold text-amber-800 text-center">
                Packing has already started, so this order can no longer be cancelled.
              </div>
            )}
          </div>
        </div>
      )}

      {/* PREMIUM CANCEL ORDER & REFUND DESTINATION MODAL */}
      {cancelTargetOrder && (
        <div
          onClick={closeCancelModal}
          className="fixed inset-0 z-[210] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[90dvh] bg-white rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {cancelSuccessData ? (
              <div className="p-6 pb-10 sm:pb-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border-4 border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>

                <div>
                  <span className="inline-block text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    {cancelSuccessData.order?.refundMethod === 'WALLET'
                      ? 'Instant Refund Credited'
                      : 'Refund Initiated'}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-2">Order Cancelled</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-1 leading-relaxed">
                    {cancelSuccessData.message}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f8faff] border border-slate-200/80 p-4 text-left space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Order ID</span>
                    <span className="font-extrabold text-slate-900">
                      #{cancelSuccessData.order?._id?.slice(-6).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Refund Amount</span>
                    <span className="font-black text-emerald-600 tabular-nums">
                      ₹{cancelSuccessData.order?.refundAmount || getOrderRefundAmount(cancelTargetOrder)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Refund Destination</span>
                    <span className="font-extrabold text-slate-900">
                      {cancelSuccessData.order?.refundMethod === 'WALLET'
                        ? 'Zippy Wallet'
                        : 'Original Payment Method'}
                    </span>
                  </div>
                  {cancelSuccessData.walletBalance !== null &&
                    cancelSuccessData.walletBalance !== undefined && (
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                        <span className="text-slate-600 font-bold">Updated Wallet Balance</span>
                        <span className="font-black text-[#0b5cff] tabular-nums">
                          ₹{cancelSuccessData.walletBalance}
                        </span>
                      </div>
                    )}
                  {cancelSuccessData.order?.refundId && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-semibold">Reference ID</span>
                      <span className="font-mono text-[11px] font-bold text-slate-600">
                        {cancelSuccessData.order.refundId}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2.5 pt-1">
                  {cancelSuccessData.order?.refundMethod === 'WALLET' && (
                    <button
                      type="button"
                      onClick={() => {
                        closeCancelModal();
                        setShowWalletModal(true);
                      }}
                      className="flex-1 py-3 rounded-2xl bg-[#eef4ff] hover:bg-blue-100 text-[#0b5cff] text-xs font-extrabold transition cursor-pointer"
                    >
                      View Wallet
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeCancelModal}
                    className="flex-1 py-3 rounded-2xl bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm shadow-blue-500/25 transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const refundAmt = getOrderRefundAmount(cancelTargetOrder);
                const isRazorpayPaid = String(cancelTargetOrder.paymentId || '')
                  .trim()
                  .startsWith('pay_');

                return (
                  <>
                    {/* Header */}
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                      <div>
                        <h3 className="text-base font-black text-slate-900">
                          Cancel Order #{cancelTargetOrder._id?.slice(-6).toUpperCase()}
                        </h3>
                        <p className="text-[11px] font-semibold text-slate-500">
                          100% Refundable Amount:{' '}
                          <span className="text-emerald-600 font-black">₹{refundAmt}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isCancelling}
                        onClick={closeCancelModal}
                        className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center cursor-pointer disabled:opacity-50"
                      >
                        ×
                      </button>
                    </div>

                    {/* Scrollable Body */}
                    <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-8 sm:pb-5 space-y-5">
                      {/* 1. Refund Destination Selection */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                            Where should we refund ₹{refundAmt}?
                          </p>
                        </div>

                        {/* Option A: Zippy Wallet */}
                        <button
                          type="button"
                          onClick={() => setSelectedRefundMethod('WALLET')}
                          className={`w-full text-left rounded-2xl p-3.5 border-2 transition cursor-pointer ${
                            selectedRefundMethod === 'WALLET'
                              ? 'bg-[#f4f7ff] border-[#0b5cff] ring-2 ring-[#0b5cff]/10'
                              : 'bg-white border-slate-200/80 hover:border-blue-200'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                                selectedRefundMethod === 'WALLET'
                                  ? 'border-[#0b5cff] bg-[#0b5cff]'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {selectedRefundMethod === 'WALLET' && (
                                <span className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs sm:text-sm font-black text-slate-900">
                                  Zippy Wallet
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                  Instant
                                </span>
                              </div>
                              <p className="text-[11px] font-medium text-slate-500 mt-0.5 leading-snug">
                                ₹{refundAmt} added immediately to your Zippy Wallet (Current: ₹{walletBalance} → New: ₹
                                {Number(walletBalance) + refundAmt})
                              </p>
                            </div>
                          </div>
                        </button>

                        {/* Option B: Original Payment Method */}
                        <button
                          type="button"
                          onClick={() => setSelectedRefundMethod('ORIGINAL_PAYMENT')}
                          className={`w-full text-left rounded-2xl p-3.5 border-2 transition cursor-pointer ${
                            selectedRefundMethod === 'ORIGINAL_PAYMENT'
                              ? 'bg-[#f4f7ff] border-[#0b5cff] ring-2 ring-[#0b5cff]/10'
                              : 'bg-white border-slate-200/80 hover:border-blue-200'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                                selectedRefundMethod === 'ORIGINAL_PAYMENT'
                                  ? 'border-[#0b5cff] bg-[#0b5cff]'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {selectedRefundMethod === 'ORIGINAL_PAYMENT' && (
                                <span className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs sm:text-sm font-black text-slate-900">
                                  Original Payment Method
                                </span>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                  {isRazorpayPaid ? '5–7 Days' : 'Wallet Instant'}
                                </span>
                              </div>
                              <p className="text-[11px] font-medium text-slate-500 mt-0.5 leading-snug">
                                {isRazorpayPaid
                                  ? 'Refunded back to your original UPI, Card, or Bank account via Razorpay.'
                                  : 'This order was paid via Zippy Wallet, so the amount returns instantly to your Wallet.'}
                              </p>
                            </div>
                          </div>
                        </button>
                      </div>

                      {/* 2. Reason Pills */}
                      <div className="space-y-2">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                          Reason for cancellation
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {CANCEL_REASONS.map((reason) => (
                            <button
                              key={reason}
                              type="button"
                              onClick={() => setSelectedCancelReason(reason)}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                                selectedCancelReason === reason
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-[#f8faff] text-slate-600 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {reason}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Error Banner */}
                      {cancelError && (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                          {cancelError}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2.5 pt-1">
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={closeCancelModal}
                          className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
                        >
                          Keep Order
                        </button>
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={handleConfirmCancelOrder}
                          className="flex-[1.35] py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm shadow-rose-500/25 transition cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                        >
                          {isCancelling ? (
                            <>
                              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                              Processing Refund...
                            </>
                          ) : (
                            `Confirm Cancel · ₹${refundAmt}`
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* ZIPPY WALLET MODAL */}
      {showWalletModal && (
        <div
          onClick={() => setShowWalletModal(false)}
          className="fixed inset-0 z-[200] bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[85dvh] bg-white rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-black text-slate-900">Zippy Wallet</h3>
                <p className="text-xs font-bold text-[#0b5cff]">Available Balance: ₹{walletBalance}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowWalletModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-12 sm:pb-5 space-y-4">
              <div className="rounded-2xl bg-[#f4f7ff] border border-blue-100 p-4 space-y-3">
                <p className="text-xs font-extrabold text-slate-800">Add Money to Wallet</p>
                <div className="grid grid-cols-4 gap-2">
                  {['100', '200', '500', '1000'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTopupAmount(val)}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                        topupAmount === val
                          ? 'bg-[#0b5cff] text-white border-[#0b5cff]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-200'
                      }`}
                    >
                      +₹{val}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="10"
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="flex-1 h-10 rounded-xl bg-white border border-slate-200 px-3 text-xs font-bold text-slate-900 outline-none focus:border-[#0b5cff]"
                  />
                  <button
                    type="button"
                    disabled={addingMoney}
                    onClick={handleAddMoneyToWallet}
                    className="px-4 h-10 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60 transition"
                  >
                    {addingMoney ? 'Opening...' : 'Add Money'}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                  Recent Transactions
                </p>
                {walletTransactions.length === 0 ? (
                  <p className="text-xs font-medium text-slate-500 text-center py-6 bg-slate-50 rounded-2xl">
                    No wallet transactions yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {walletTransactions.map((tx, idx) => (
                      <div
                        key={tx._id || idx}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">{tx.title}</p>
                          <p className="text-[10px] font-semibold text-slate-400">
                            {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-black tabular-nums ${
                            tx.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ZIPPY PLUS MODAL */}
      {showPlusModal && (
        <div
          onClick={() => setShowPlusModal(false)}
          className="fixed inset-0 z-[200] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-white rounded-3xl p-6 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-500 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3.5 18.5a1 1 0 001 1h15a1 1 0 001-1v-1.25H3.5v1.25zM2.6 8.2a1 1 0 011.58-.34l3.57 3.05 3.43-5.2a1 1 0 011.64 0l3.43 5.2 3.57-3.05a1 1 0 011.63.93l-1.35 7.21H3.9L2.55 8.79a1 1 0 01.05-.59z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900">Zippy Plus</h3>
            <p className="text-xs font-semibold text-slate-500 mt-1 mb-5">
              Zero delivery fees on all orders above ₹99, priority 10-minute dispatch, and exclusive member discounts.
            </p>
            <button
              type="button"
              onClick={() => setShowPlusModal(false)}
              className="w-full py-3 rounded-full bg-[#0b5cff] text-white text-xs font-extrabold cursor-pointer"
            >
              Coming Soon
            </button>
          </div>
        </div>
      )}

      {/* SUPPORT MODAL */}
      {showHelpModal && (
        <div
          onClick={() => setShowHelpModal(false)}
          className="fixed inset-0 z-[200] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-black text-slate-900">Zippy 24/7 Support</h3>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            </div>
            <p className="text-xs font-medium text-slate-500 mb-5 leading-relaxed">
              Need help with a live order, missing item, or refund? Reach our team anytime.
            </p>
            <div className="space-y-2.5">
              <a
                href="mailto:support@zippygroceries.com?subject=Zippy%20Account%20Support"
                className="w-full py-3 rounded-full bg-[#0b5cff] text-white text-xs font-extrabold flex items-center justify-center"
              >
                Email Support Team
              </a>
              <button
                type="button"
                onClick={() => {
                  setShowHelpModal(false);
                  setView('help');
                }}
                className="w-full py-3 rounded-full bg-[#eef4ff] text-[#0b5cff] text-xs font-extrabold cursor-pointer"
              >
                Open Help Center
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================
   FOOTER COMPONENT (Instamart Exact Match)
========================================= */
function Footer({ setView, currentView = 'home' }) {
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [activeLink, setActiveLink] = useState(currentView);

  // Quick Links with icons
  const quickLinks = [
    { name: '🏠 Home', targetView: 'home' },
    { name: '📋 Menu', targetView: 'categories' },
    { name: '🎯 Offers', targetView: 'home' },
    { name: '💬 Contact', targetView: 'help' }
  ];

  // Handle page change with animation
  const handlePageChange = (targetView, linkName) => {
    setActiveLink(targetView);
    
    const footer = document.querySelector('footer');
    footer.style.opacity = '0.7';
    footer.style.transform = 'scale(0.98)';
    
    setTimeout(() => {
      setView(targetView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      setTimeout(() => {
        footer.style.opacity = '1';
        footer.style.transform = 'scale(1)';
      }, 100);
    }, 200);
  };

  // Handle subscribe with loading state
  const handleSubscribe = async (e) => {
    e.preventDefault();
    setIsSubscribing(true);
    const emailInput = e.target.elements[0].value;

    try {
      const res = await fetch(`https://zippy-backend-vc4w.onrender.com/api/admin/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput })
      });

      if (res.ok) {
        alert("🎉 Thanks for subscribing to Zippy! We'll keep you updated. 🚀");
        e.target.reset();
      } else {
        const data = await res.json();
        alert(data.message || "❌ Failed to subscribe. Try again!");
      }
    } catch (error) {
      alert("⚠️ Server error! Are you connected to the internet?");
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <footer 
      className="w-full bg-[#fcfcfc] pt-16 pb-8 border-t border-gray-100 transition-all duration-500"
      style={{ 
        opacity: 1, 
        transform: 'scale(1)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-10 mb-16">
          
          {/* BRANDING SECTION */}
          <div className="flex-1 w-full">
            <h1 className="text-[46px] font-black tracking-tighter text-[#adb5bd] leading-none mb-3 lowercase transition-colors duration-300">
              zippy
            </h1>
            <p 
              className="text-[14px] md:text-[16px] font-medium text-[#7a8089] flex items-center justify-start tracking-tight transition-colors duration-300"
              style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
            >
              Crafted with 
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-[15px] h-[15px] md:w-[17px] md:h-[17px] mx-1 text-[#005af0] transition-all duration-300 hover:scale-125 hover:rotate-12">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              in Patna, India
            </p>
            <p className="text-[13px] text-[#9aa0a9] tracking-wide font-light transition-colors duration-300">
              ☕ Freshly Brewed • Every Day
            </p>
          </div>

          <div className="flex-1 w-full">
            <h4 className="font-black text-[#a1a1aa] mb-5 uppercase tracking-widest text-[11px] transition-colors duration-300">
              Quick Links
            </h4>
            <ul className="space-y-1">
              {quickLinks.map((link) => {
                const cleanName = String(link.name || '')
                  .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
                  .trim();
                const nameKey = cleanName.toLowerCase();
                const isActive =
                  activeLink === link.name ||
                  (activeLink === link.targetView &&
                    (link.targetView !== 'home' || nameKey === 'home'));

                const getIcon = () => {
                  if (nameKey.includes('home')) {
                    return (
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                    );
                  }
                  if (nameKey.includes('menu') || nameKey.includes('catalog') || nameKey.includes('category')) {
                    return (
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    );
                  }
                  if (nameKey.includes('offer') || nameKey.includes('deal') || nameKey.includes('discount')) {
                    return (
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    );
                  }
                  if (nameKey.includes('contact') || nameKey.includes('help') || nameKey.includes('support')) {
                    return (
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    );
                  }
                  if (nameKey.includes('order') || nameKey.includes('track')) {
                    return (
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    );
                  }
                  if (nameKey.includes('account') || nameKey.includes('profile')) {
                    return (
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    );
                  }
                  return (
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  );
                };

                return (
                  <li key={link.name}>
                    <button
                      onClick={() => handlePageChange(link.targetView, link.name)}
                      className={`group inline-flex items-center gap-2.5 py-1.5 bg-transparent border-none p-0 text-left text-[13.5px] font-semibold transition-all duration-200 cursor-pointer ${
                        isActive ? 'text-[#0b5cff]' : 'text-gray-500 hover:text-[#0b5cff]'
                      }`}
                    >
                      <span
                        className={`transition-transform duration-200 group-hover:scale-110 ${
                          isActive ? 'text-[#0b5cff]' : 'text-gray-400 group-hover:text-[#0b5cff]'
                        }`}
                      >
                        {getIcon()}
                      </span>

                      <span className="relative inline-block transition-transform duration-200 group-hover:translate-x-1">
                        {cleanName || link.name}
                        <span
                          className={`absolute left-0 -bottom-0.5 h-[1.5px] bg-[#0b5cff] rounded-full transition-all duration-300 ${
                            isActive ? 'w-full' : 'w-0 group-hover:w-full'
                          }`}
                        ></span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* CONNECT WITH US & SUBSCRIBE SECTION - FIXED FOR MOBILE */}
          <div className="flex-[1.5] w-full">
            <h4 className="font-black text-[#a1a1aa] mb-5 uppercase tracking-widest text-[11px] transition-colors duration-300">
              Connect With Us
            </h4>
            
            <div className="flex gap-3 mb-6 flex-wrap">
              {/* INSTAGRAM */}
              <a href="https://www.instagram.com/_s.a.t.y.a.m.m_/" target="_blank" rel="noreferrer" 
                className="w-10 h-10 bg-[#f3f4f6] text-[#6b7280] rounded-full flex items-center justify-center hover:bg-gradient-to-tr hover:from-yellow-400 hover:via-pink-500 hover:to-purple-600 hover:text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>
              {/* FACEBOOK */}
              <a href="https://facebook.com/your_id" target="_blank" rel="noreferrer" 
                className="w-10 h-10 bg-[#f3f4f6] text-[#6b7280] rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35C.598 0 0 .598 0 1.325v21.351C0 23.402.598 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.598 1.323-1.325V1.325C24 .598 23.402 0 22.675 0z"/></svg>
              </a>
              {/* X (Twitter) */}
              <a href="https://twitter.com/your_id" target="_blank" rel="noreferrer" 
                className="w-10 h-10 bg-[#f3f4f6] text-[#6b7280] rounded-full flex items-center justify-center hover:bg-black hover:text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              {/* YOUTUBE */}
              <a href="https://www.youtube.com/channel/UC27JTGeeqX4ZxROqmyuhypQ/posts?pvf=CAI%253D" target="_blank" rel="noreferrer" 
                className="w-10 h-10 bg-[#f3f4f6] text-[#6b7280] rounded-full flex items-center justify-center hover:bg-red-600 hover:text-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
            </div>

            <p className="text-[13px] font-bold text-[#6b7280] mb-3 transition-colors duration-300">
              Subscribe for fresh updates ☕
            </p>
            
            {/* 🔥 FIXED: Mobile Responsive Subscribe Form */}
            <form className="flex flex-col sm:flex-row gap-2 w-full max-w-[380px]" onSubmit={handleSubscribe}>
              <input 
                type="email" 
                required 
                placeholder="Your email" 
                className="flex-1 w-full bg-white border border-gray-200 px-4 py-2.5 rounded-[2rem] text-sm font-bold text-gray-800 focus:outline-none focus:border-[#005af0] focus:ring-2 focus:ring-[#005af0]/20 transition-all duration-300 shadow-sm placeholder-gray-400"
              />
              <button 
                type="submit" 
                disabled={isSubscribing}
                className="w-full sm:w-auto bg-[#005af0] text-white font-black px-5 py-2.5 rounded-[2rem] text-sm hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center whitespace-nowrap"
              >
                {isSubscribing ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-xs sm:text-sm">Loading...</span>
                  </>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>
            </form>
          </div>

        </div>

        {/* BOTTOM LEGAL BAR */}
        <div className="pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-[12px] font-bold text-[#9ca3af] transition-colors duration-300">
          <p>© 2026 Zippy Cafe. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-gray-800 transition-colors">
              Privacy Policy
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-gray-800 transition-colors">
              Terms of Service
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-gray-800 transition-colors">
              Cookie Policy
            </a>
          </div>
        </div>
        
      </div>
    </footer>
  );
}