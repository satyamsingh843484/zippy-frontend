import React, { useState, useEffect } from 'react';

const PROMO_CATEGORIES = [
  'Fresh',
  'Grocery',
  'Electronics',
  'Fashion',
  'Beauty',
  'Home',
  'Kids',
  '50% Off',
  'School Time',
  "Father's Day",
];

const EMPTY_PROMO_FORM = {
  title: '',
  badgeText: '',
  description: '',
  promoType: 'PLATFORM_OFFER',
  discountType: 'PERCENTAGE',
  discountValue: '',
  maxDiscount: '',
  bogoBuyQty: '1',
  bogoGetQty: '1',
  scope: 'ALL',
  targetCategories: [],
  targetSellerIds: '',
  targetProductIds: '',
  minOrderAmount: '',
  eligibility: 'ALL',
  priority: '10',
  stackableWithSellerDiscount: false,
  stackableWithCoupon: true,
  startsAt: '',
  endsAt: '',
  usageLimit: '',
  perUserLimit: '',
};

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

export default function AdminPromotionsPanel({
  apiUrl,
  user,
  showToast,
  onPendingCountChange,
}) {
  const [subTab, setSubTab] = useState('approvals'); // 'approvals' | 'offers' | 'coupons' | 'rules'
  const [loading, setLoading] = useState(true);

  // Seller Discount Approval Queue
  const [sellerDiscounts, setSellerDiscounts] = useState([]);
  const [approvalFilter, setApprovalFilter] = useState('PENDING');
  const [reviewingId, setReviewingId] = useState(null);
  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  // Platform Offers / Festival / Flash / BOGO / Free Delivery
  const [promotions, setPromotions] = useState([]);
  const [promoForm, setPromoForm] = useState(EMPTY_PROMO_FORM);
  const [editingPromoId, setEditingPromoId] = useState(null);
  const [savingPromo, setSavingPromo] = useState(false);

  // Admin Coupons
  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState(EMPTY_COUPON_FORM);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [savingCoupon, setSavingCoupon] = useState(false);

  // Global Discount Caps & Stacking Rules
  const [settings, setSettings] = useState({
    maxSellerDiscountPercent: 60,
    maxPlatformDiscountPercent: 80,
    requireAdminApprovalForSellerDiscount: true,
    allowSellerAndPlatformStacking: false,
    allowOfferStackingWithCoupons: true,
    defaultDeliveryFee: 25,
    freeDeliveryThreshold: 199,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const baseOrigin = String(apiUrl || '').replace(/\/api\/?$/, '');
  const resolveImg = (imgPath) => {
    if (!imgPath) return 'https://via.placeholder.com/80';
    if (String(imgPath).startsWith('http')) return imgPath;
    return `${baseOrigin}${String(imgPath).startsWith('/') ? '' : '/uploads/'}${imgPath}`;
  };

  const toDateInput = (val) => {
    if (!val) return '';
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [sdRes, promoRes, settingsRes] = await Promise.all([
        fetch(`${apiUrl}/promotions/seller-discounts?status=ALL`),
        fetch(`${apiUrl}/promotions/all`),
        fetch(`${apiUrl}/promotions/settings`),
      ]);

      const [sdData, promoData, settingsData] = await Promise.all([
        sdRes.ok ? sdRes.json() : [],
        promoRes.ok ? promoRes.json() : [],
        settingsRes.ok ? settingsRes.json() : null,
      ]);

      const safeSd = Array.isArray(sdData) ? sdData : [];
      setSellerDiscounts(safeSd);
      onPendingCountChange?.(
        safeSd.filter((p) => p.sellerDiscount?.approvalStatus === 'PENDING').length
      );

      setPromotions(Array.isArray(promoData) ? promoData : []);
      if (settingsData && typeof settingsData === 'object') {
        setSettings((prev) => ({ ...prev, ...settingsData }));
      }

      // Load coupons cleanly (works with either /coupons/all or /coupons)
      let cList = [];
      const cRes1 = await fetch(`${apiUrl}/coupons/all`);
      if (cRes1.ok) {
        const d1 = await cRes1.json();
        if (Array.isArray(d1)) cList = d1;
      } else {
        const cRes2 = await fetch(`${apiUrl}/coupons`);
        if (cRes2.ok) {
          const d2 = await cRes2.json();
          if (Array.isArray(d2)) cList = d2;
        }
      }
      setCoupons(cList);
    } catch (err) {
      console.error('Admin promotions load error:', err);
      showToast?.('Failed to load promotions data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // 1. SELLER DISCOUNT REVIEW HANDLER
  const handleReviewSellerDiscount = async (productId, action, reason = '') => {
    setReviewingId(productId);
    try {
      const res = await fetch(`${apiUrl}/promotions/seller-discounts/${productId}/review`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          rejectionReason: reason,
          reviewedBy: user?.email || user?.name || 'ADMIN',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast?.(data.message || 'Review failed', 'error');
        return;
      }

      setSellerDiscounts((prev) => {
        const updated = prev.map((item) =>
          (item._id || item.id) === productId ? data.product : item
        );
        onPendingCountChange?.(
          updated.filter((p) => p.sellerDiscount?.approvalStatus === 'PENDING').length
        );
        return updated;
      });
      setRejectTargetId(null);
      setRejectReason('');
      showToast?.(data.message || 'Updated seller discount', 'success');
    } catch (err) {
      console.error(err);
      showToast?.('Network error reviewing seller discount', 'error');
    } finally {
      setReviewingId(null);
    }
  };

  // 2. PLATFORM PROMOTION CRUD HANDLERS
  const toggleCategoryChip = (cat) => {
    setPromoForm((prev) => {
      const exists = prev.targetCategories.includes(cat);
      return {
        ...prev,
        targetCategories: exists
          ? prev.targetCategories.filter((c) => c !== cat)
          : [...prev.targetCategories, cat],
      };
    });
  };

  const handleEditPromo = (p) => {
    setEditingPromoId(p._id);
    setPromoForm({
      title: p.title || '',
      badgeText: p.badgeText || '',
      description: p.description || '',
      promoType: p.promoType || 'PLATFORM_OFFER',
      discountType: p.discountType === 'FLAT' ? 'FLAT' : 'PERCENTAGE',
      discountValue: p.discountValue ? String(p.discountValue) : '',
      maxDiscount: p.maxDiscount ? String(p.maxDiscount) : '',
      bogoBuyQty: String(p.bogoBuyQty || 1),
      bogoGetQty: String(p.bogoGetQty || 1),
      scope: p.scope || 'ALL',
      targetCategories: Array.isArray(p.targetCategories) ? p.targetCategories : [],
      targetSellerIds: (p.targetSellerIds || []).join(', '),
      targetProductIds: (p.targetProductIds || []).join(', '),
      minOrderAmount: p.minOrderAmount ? String(p.minOrderAmount) : '',
      eligibility: p.eligibility || 'ALL',
      priority: String(p.priority ?? 10),
      stackableWithSellerDiscount: Boolean(p.stackableWithSellerDiscount),
      stackableWithCoupon: p.stackableWithCoupon !== false,
      startsAt: toDateInput(p.startsAt),
      endsAt: toDateInput(p.endsAt),
      usageLimit: p.usageLimit ? String(p.usageLimit) : '',
      perUserLimit: p.perUserLimit ? String(p.perUserLimit) : '',
    });
  };

  const handleSavePromo = async (e) => {
    e.preventDefault();
    if (!promoForm.title.trim()) {
      showToast?.('Enter an offer title', 'error');
      return;
    }

    setSavingPromo(true);
    try {
      const url = editingPromoId
        ? `${apiUrl}/promotions/${editingPromoId}`
        : `${apiUrl}/promotions`;
      const method = editingPromoId ? 'PUT' : 'POST';

      const payload = {
        ...promoForm,
        discountValue: Number(promoForm.discountValue || 0),
        maxDiscount: promoForm.maxDiscount ? Number(promoForm.maxDiscount) : null,
        bogoBuyQty: Number(promoForm.bogoBuyQty || 1),
        bogoGetQty: Number(promoForm.bogoGetQty || 1),
        minOrderAmount: Number(promoForm.minOrderAmount || 0),
        priority: Number(promoForm.priority || 10),
        startsAt: promoForm.startsAt || null,
        endsAt: promoForm.endsAt || null,
        usageLimit: promoForm.usageLimit ? Number(promoForm.usageLimit) : null,
        perUserLimit: promoForm.perUserLimit ? Number(promoForm.perUserLimit) : null,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        showToast?.(data.message || 'Could not save offer', 'error');
        return;
      }

      if (editingPromoId) {
        setPromotions((prev) => prev.map((p) => (p._id === editingPromoId ? data : p)));
        showToast?.(`Offer "${data.title}" updated!`, 'success');
      } else {
        setPromotions((prev) => [data, ...prev]);
        showToast?.(`Offer "${data.title}" is now live!`, 'success');
      }
      setEditingPromoId(null);
      setPromoForm(EMPTY_PROMO_FORM);
    } catch (err) {
      console.error(err);
      showToast?.('Network error saving offer', 'error');
    } finally {
      setSavingPromo(false);
    }
  };

  const handleTogglePromo = async (promo) => {
    try {
      const res = await fetch(`${apiUrl}/promotions/${promo._id}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !promo.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast?.(data.message || 'Could not toggle offer', 'error');
        return;
      }
      setPromotions((prev) => prev.map((p) => (p._id === promo._id ? data : p)));
      showToast?.(
        `${data.title} ${data.isActive ? 'activated' : 'paused'}`,
        'success'
      );
    } catch (err) {
      console.error(err);
      showToast?.('Network error toggling offer', 'error');
    }
  };

  const handleDeletePromo = async (promo) => {
    if (!window.confirm(`Delete platform offer "${promo.title}"?`)) return;
    try {
      const res = await fetch(`${apiUrl}/promotions/${promo._id}`, { method: 'DELETE' });
      if (res.ok) {
        setPromotions((prev) => prev.filter((p) => p._id !== promo._id));
        if (editingPromoId === promo._id) {
          setEditingPromoId(null);
          setPromoForm(EMPTY_PROMO_FORM);
        }
        showToast?.(`Deleted "${promo.title}"`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast?.('Failed to delete offer', 'error');
    }
  };

  // 3. ADMIN COUPONS CRUD HANDLERS
  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    setSavingCoupon(true);

    const payload = {
      code: couponForm.code.trim().toUpperCase(),
      discountType: couponForm.discountType,
      discountValue:
        couponForm.discountType === 'FREE_DELIVERY'
          ? 0
          : Number(couponForm.discountValue || 0),
      maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : null,
      minOrderAmount: Number(couponForm.minOrderAmount || 0),
      description: couponForm.description.trim(),
      startsAt: couponForm.startsAt || null,
      expiresAt: couponForm.expiresAt || null,
      isSingleUse: Boolean(couponForm.isSingleUse),
      usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : null,
    };

    try {
      const url = editingCouponId
        ? `${apiUrl}/coupons/${editingCouponId}`
        : `${apiUrl}/coupons`;
      const method = editingCouponId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast?.(data.message || 'Failed to save coupon', 'error');
        return;
      }

      if (editingCouponId) {
        setCoupons((prev) =>
          prev.map((c) => ((c._id || c.id) === editingCouponId ? data : c))
        );
        showToast?.(`Coupon ${data.code} updated!`, 'success');
      } else {
        setCoupons((prev) => [data, ...prev]);
        showToast?.(`Coupon ${data.code} published!`, 'success');
      }
      setEditingCouponId(null);
      setCouponForm(EMPTY_COUPON_FORM);
    } catch (err) {
      console.error(err);
      showToast?.('Network error saving coupon', 'error');
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleToggleCoupon = async (c) => {
    const id = c._id || c.id;
    try {
      const res = await fetch(`${apiUrl}/coupons/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      const updated = await res.json().catch(() => ({}));
      if (res.ok) {
        setCoupons((prev) => prev.map((x) => ((x._id || x.id) === id ? updated : x)));
        showToast?.(`${updated.code} ${updated.isActive ? 'live' : 'paused'}`, 'success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (c) => {
    const id = c._id || c.id;
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    try {
      const res = await fetch(`${apiUrl}/coupons/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCoupons((prev) => prev.filter((x) => (x._id || x.id) !== id));
        showToast?.(`Deleted ${c.code}`, 'success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. GLOBAL RULES & CAPS HANDLER
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch(`${apiUrl}/promotions/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast?.(data.message || 'Could not update settings', 'error');
        return;
      }
      if (data.settings) setSettings(data.settings);
      showToast?.('Global discount rules & caps saved!', 'success');
    } catch (err) {
      console.error(err);
      showToast?.('Network error saving settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const pendingApprovalsCount = sellerDiscounts.filter(
    (p) => p.sellerDiscount?.approvalStatus === 'PENDING'
  ).length;

  const filteredSellerDiscounts = sellerDiscounts.filter((p) => {
    if (approvalFilter === 'ALL') return true;
    return p.sellerDiscount?.approvalStatus === approvalFilter;
  });

  const isPriceDiscountPromo = ['PLATFORM_OFFER', 'FESTIVAL_SALE', 'FLASH_SALE'].includes(
    promoForm.promoType
  );

  return (
    <div className="p-4 md:p-6 bg-[#fafafc] space-y-5">
      {/* SUB-NAVIGATION BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-gray-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'approvals', label: 'Seller Approvals', badge: pendingApprovalsCount, alert: true },
            { id: 'offers', label: 'Platform Offers & Sales', badge: promotions.filter((p) => p.runtimeStatus === 'ACTIVE').length },
            { id: 'coupons', label: 'Coupons', badge: coupons.filter((c) => c.isActive).length },
            { id: 'rules', label: 'Caps & Stacking Rules', badge: null },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                subTab === tab.id
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== null && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                    subTab === tab.id
                      ? 'bg-white/20 text-white'
                      : tab.alert && tab.badge > 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-50 text-[#0b5cff]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={loadAllData}
          className="px-3 py-1.5 rounded-xl bg-[#f6f7fb] hover:bg-blue-50 text-xs font-black text-gray-600 hover:text-[#0b5cff] border border-gray-200 transition cursor-pointer"
        >
          ↻ Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-white rounded-2xl border border-gray-100 animate-pulse" />
          ))}
        </div>
      ) : subTab === 'approvals' ? (
        /* ================= SUB-TAB 1: SELLER DISCOUNT APPROVALS ================= */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setApprovalFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-[11px] font-black transition cursor-pointer ${
                    approvalFilter === st
                      ? 'bg-[#0b5cff] text-white shadow-xs'
                      : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <p className="text-xs font-bold text-gray-400">
              Global Seller Cap: <span className="text-gray-800">{settings.maxSellerDiscountPercent}% OFF MRP</span>
            </p>
          </div>

          {filteredSellerDiscounts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200/80 py-14 px-4 text-center">
              <p className="text-3xl mb-2">✅</p>
              <h4 className="font-black text-base text-gray-900">
                No {approvalFilter.toLowerCase()} seller discounts
              </h4>
              <p className="text-xs font-bold text-gray-400 mt-1">
                When sellers schedule product discounts, they appear here for verification.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSellerDiscounts.map((p) => {
                const sd = p.sellerDiscount || {};
                const status = sd.approvalStatus || 'NONE';
                const sellP = Number(p.sellingPrice ?? p.basePrice ?? p.price ?? 0);
                const mrpP = Math.max(sellP, Number(p.mrp ?? sellP));
                const discPrice =
                  sd.discountedPrice ||
                  (sd.discountType === 'FLAT'
                    ? Math.max(1, sellP - Number(sd.discountValue || 0))
                    : Math.max(1, Math.round(sellP * (1 - Number(sd.discountValue || 0) / 100))));
                const totalOffMrp = mrpP > 0 ? Math.round(((mrpP - discPrice) / mrpP) * 100) : 0;
                const isBusy = reviewingId === p._id;

                return (
                  <div
                    key={p._id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-14 rounded-xl bg-[#f6f7fb] border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                          <img
                            src={resolveImg(p.imagePath)}
                            alt={p.title}
                            className="max-w-full max-h-full object-contain mix-blend-multiply"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-black text-sm text-gray-900 truncate">{p.title}</h4>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                                status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : status === 'APPROVED'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {status}
                            </span>
                            {sd.badgeLabel && (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-50 text-[#0b5cff]">
                                {sd.badgeLabel}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 flex-wrap mt-1 text-xs font-bold text-gray-600">
                            <span>MRP: ₹{mrpP}</span>
                            <span>Selling: ₹{sellP}</span>
                            <span className="text-emerald-700 font-black">
                              Offer Price: ₹{discPrice} ({totalOffMrp}% off MRP)
                            </span>
                            <span className="text-[#0b5cff]">
                              Extra -{sd.discountType === 'FLAT' ? `₹${sd.discountValue}` : `${sd.discountValue}%`}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 flex-wrap mt-1 text-[11px] font-semibold text-gray-400">
                            <span>Seller: {p.sellerId}</span>
                            <span>Category: {p.category}</span>
                            {sd.startsAt && (
                              <span>Starts: {new Date(sd.startsAt).toLocaleDateString('en-IN')}</span>
                            )}
                            {sd.endsAt && (
                              <span>Ends: {new Date(sd.endsAt).toLocaleDateString('en-IN')}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectTargetId(rejectTargetId === p._id ? null : p._id);
                            setRejectReason('');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-black transition cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleReviewSellerDiscount(p._id, 'APPROVE')}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? 'Saving...' : 'Approve Deal ✓'}
                        </button>
                      </div>
                    </div>

                    {rejectTargetId === p._id && (
                      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Rejection reason (e.g. Inflated MRP or exceeds margin policy)"
                          className="flex-1 h-10 px-3.5 bg-[#f6f7fb] border border-gray-200 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-rose-400 focus:bg-white"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleReviewSellerDiscount(
                              p._id,
                              'REJECT',
                              rejectReason || 'Rejected by Admin'
                            )
                          }
                          className="px-4 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer shrink-0"
                        >
                          Confirm Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : subTab === 'offers' ? (
        /* ================= SUB-TAB 2: PLATFORM OFFERS, FESTIVAL, FLASH, BOGO, FREE DELIVERY ================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: CREATE / EDIT OFFER FORM */}
          <div className="lg:col-span-5 bg-white rounded-[1.75rem] border border-gray-200/80 shadow-2xs overflow-hidden">
            <div className="bg-gradient-to-r from-gray-900 to-[#0b5cff] px-5 py-4 flex items-center justify-between gap-2 text-white">
              <div>
                <h3 className="font-black text-base">
                  {editingPromoId ? 'Edit Platform Offer' : 'Create Platform Offer'}
                </h3>
                <p className="text-[11px] font-semibold text-blue-100/85">
                  Festival sales, flash deals, BOGO &amp; free-delivery promos
                </p>
              </div>
              {editingPromoId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPromoId(null);
                    setPromoForm(EMPTY_PROMO_FORM);
                  }}
                  className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-black cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSavePromo} className="p-5 space-y-3.5">
              {/* Quick Presets */}
              {!editingPromoId && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">
                    Quick Launch Presets
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      {
                        label: '⚡ Flash 20%',
                        data: {
                          ...EMPTY_PROMO_FORM,
                          title: 'Midnight Flash Sale',
                          badgeText: 'FLASH SALE',
                          promoType: 'FLASH_SALE',
                          discountType: 'PERCENTAGE',
                          discountValue: '20',
                          maxDiscount: '100',
                          priority: '30',
                          description: 'Limited-time 20% off across all essentials',
                        },
                      },
                      {
                        label: '🎉 Festival 15%',
                        data: {
                          ...EMPTY_PROMO_FORM,
                          title: 'Grand Festival Sale',
                          badgeText: 'FESTIVAL OFFER',
                          promoType: 'FESTIVAL_SALE',
                          discountType: 'PERCENTAGE',
                          discountValue: '15',
                          priority: '20',
                          description: 'Celebrate with 15% off on Grocery & Fresh',
                        },
                      },
                      {
                        label: '🎁 BOGO 1+1',
                        data: {
                          ...EMPTY_PROMO_FORM,
                          title: 'Buy 1 Get 1 Free',
                          badgeText: 'BUY 1 GET 1',
                          promoType: 'BOGO',
                          bogoBuyQty: '1',
                          bogoGetQty: '1',
                          priority: '25',
                          description: 'Add 2 items and get the 2nd item free automatically',
                        },
                      },
                      {
                        label: '🚚 Free Delivery',
                        data: {
                          ...EMPTY_PROMO_FORM,
                          title: 'Free Express Delivery',
                          badgeText: 'FREE DELIVERY',
                          promoType: 'FREE_DELIVERY',
                          minOrderAmount: '99',
                          priority: '15',
                          description: '₹0 delivery fee on orders above ₹99',
                        },
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPromoForm(preset.data)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-[#0b5cff] text-[#0b5cff] hover:text-white border border-blue-100 text-[11px] font-black transition cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Offer Type
                  </label>
                  <select
                    value={promoForm.promoType}
                    onChange={(e) => setPromoForm({ ...promoForm, promoType: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none cursor-pointer"
                  >
                    <option value="PLATFORM_OFFER">Platform Offer</option>
                    <option value="FESTIVAL_SALE">Festival Sale</option>
                    <option value="FLASH_SALE">Flash Sale</option>
                    <option value="BOGO">BOGO (Buy X Get Y)</option>
                    <option value="FREE_DELIVERY">Free Delivery Promo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={promoForm.badgeText}
                    onChange={(e) => setPromoForm({ ...promoForm, badgeText: e.target.value })}
                    placeholder="e.g. FLASH SALE"
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none focus:bg-white focus:border-[#0b5cff]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                  Offer Title
                </label>
                <input
                  type="text"
                  required
                  value={promoForm.title}
                  onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })}
                  placeholder="e.g. Super Saver Weekend Sale"
                  className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-900 outline-none focus:bg-white focus:border-[#0b5cff]"
                />
              </div>

              {isPriceDiscountPromo && (
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Discount Mode
                    </label>
                    <select
                      value={promoForm.discountType}
                      onChange={(e) => setPromoForm({ ...promoForm, discountType: e.target.value })}
                      className="w-full h-10 px-2.5 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                    >
                      <option value="PERCENTAGE">Percent (%)</option>
                      <option value="FLAT">Flat (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      {promoForm.discountType === 'FLAT' ? 'Value (₹)' : 'Value (%)'}
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={promoForm.discountValue}
                      onChange={(e) => setPromoForm({ ...promoForm, discountValue: e.target.value })}
                      placeholder="20"
                      className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-xs text-gray-900 outline-none focus:bg-white focus:border-[#0b5cff]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Max Cap (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={promoForm.maxDiscount}
                      onChange={(e) => setPromoForm({ ...promoForm, maxDiscount: e.target.value })}
                      placeholder="Optional"
                      className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                    />
                  </div>
                </div>
              )}

              {promoForm.promoType === 'BOGO' && (
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Buy Qty
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={promoForm.bogoBuyQty}
                      onChange={(e) => setPromoForm({ ...promoForm, bogoBuyQty: e.target.value })}
                      className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-xs text-gray-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Get Free Qty
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={promoForm.bogoGetQty}
                      onChange={(e) => setPromoForm({ ...promoForm, bogoGetQty: e.target.value })}
                      className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-xs text-gray-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Max Free ₹
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={promoForm.maxDiscount}
                      onChange={(e) => setPromoForm({ ...promoForm, maxDiscount: e.target.value })}
                      placeholder="Optional"
                      className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Targeting Scope */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Applies To
                  </label>
                  <select
                    value={promoForm.scope}
                    onChange={(e) => setPromoForm({ ...promoForm, scope: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  >
                    <option value="ALL">All Products</option>
                    <option value="CATEGORY">Selected Categories</option>
                    <option value="SELLER">Specific Seller IDs</option>
                    <option value="PRODUCT">Specific Product IDs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    User Eligibility
                  </label>
                  <select
                    value={promoForm.eligibility}
                    onChange={(e) => setPromoForm({ ...promoForm, eligibility: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  >
                    <option value="ALL">All Users</option>
                    <option value="NEW_USERS">New Users Only</option>
                    <option value="EXISTING_USERS">Returning Users</option>
                  </select>
                </div>
              </div>

              {promoForm.scope === 'CATEGORY' && (
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1.5">
                    Select Categories
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PROMO_CATEGORIES.map((cat) => {
                      const active = promoForm.targetCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategoryChip(cat)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-black border transition cursor-pointer ${
                            active
                              ? 'bg-[#0b5cff] text-white border-[#0b5cff]'
                              : 'bg-[#f6f7fb] text-gray-600 border-gray-200 hover:border-blue-200'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {promoForm.scope === 'SELLER' && (
                <input
                  type="text"
                  value={promoForm.targetSellerIds}
                  onChange={(e) => setPromoForm({ ...promoForm, targetSellerIds: e.target.value })}
                  placeholder="Seller emails/IDs separated by commas"
                  className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                />
              )}

              {promoForm.scope === 'PRODUCT' && (
                <input
                  type="text"
                  value={promoForm.targetProductIds}
                  onChange={(e) => setPromoForm({ ...promoForm, targetProductIds: e.target.value })}
                  placeholder="MongoDB Product IDs separated by commas"
                  className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                />
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={promoForm.minOrderAmount}
                    onChange={(e) => setPromoForm({ ...promoForm, minOrderAmount: e.target.value })}
                    placeholder="0"
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Priority (Higher Wins)
                  </label>
                  <input
                    type="number"
                    value={promoForm.priority}
                    onChange={(e) => setPromoForm({ ...promoForm, priority: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={promoForm.startsAt}
                    onChange={(e) => setPromoForm({ ...promoForm, startsAt: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={promoForm.endsAt}
                    onChange={(e) => setPromoForm({ ...promoForm, endsAt: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Total Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={promoForm.usageLimit}
                    onChange={(e) => setPromoForm({ ...promoForm, usageLimit: e.target.value })}
                    placeholder="Unlimited"
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Per-User Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={promoForm.perUserLimit}
                    onChange={(e) => setPromoForm({ ...promoForm, perUserLimit: e.target.value })}
                    placeholder="Unlimited"
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                  Customer Description
                </label>
                <input
                  type="text"
                  value={promoForm.description}
                  onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                  placeholder="Shown on product page & cart"
                  className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs text-gray-800 outline-none"
                />
              </div>

              {/* Stacking toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-center justify-between gap-2 bg-[#f6f7fb] border border-gray-200 rounded-xl px-3 py-2.5 cursor-pointer">
                  <span className="text-[11px] font-extrabold text-gray-700">Stack w/ Seller Deal</span>
                  <input
                    type="checkbox"
                    checked={promoForm.stackableWithSellerDiscount}
                    onChange={(e) =>
                      setPromoForm({ ...promoForm, stackableWithSellerDiscount: e.target.checked })
                    }
                    className="admin-checkbox"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 bg-[#f6f7fb] border border-gray-200 rounded-xl px-3 py-2.5 cursor-pointer">
                  <span className="text-[11px] font-extrabold text-gray-700">Stack w/ Coupons</span>
                  <input
                    type="checkbox"
                    checked={promoForm.stackableWithCoupon}
                    onChange={(e) =>
                      setPromoForm({ ...promoForm, stackableWithCoupon: e.target.checked })
                    }
                    className="admin-checkbox"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={savingPromo}
                className="w-full h-11 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white font-black text-xs shadow-md shadow-blue-500/20 transition cursor-pointer disabled:opacity-60"
              >
                {savingPromo
                  ? 'Publishing Offer...'
                  : editingPromoId
                  ? 'Save Offer Changes ✓'
                  : 'Launch Platform Offer →'}
              </button>
            </form>
          </div>

          {/* RIGHT: LIVE OFFERS LIST */}
          <div className="lg:col-span-7 space-y-3">
            {promotions.length === 0 ? (
              <div className="bg-white rounded-[1.75rem] border border-gray-200/80 py-16 px-4 text-center">
                <p className="text-3xl mb-2">🏷️</p>
                <h4 className="font-black text-base text-gray-900">No platform offers yet</h4>
                <p className="text-xs font-bold text-gray-400 mt-1">
                  Use a Quick Launch Preset on the left to start a Flash Sale, Festival Sale, or BOGO deal.
                </p>
              </div>
            ) : (
              promotions.map((p) => {
                const state = p.runtimeStatus || (p.isActive ? 'ACTIVE' : 'PAUSED');
                return (
                  <div
                    key={p._id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0b5cff] border border-blue-200 font-black text-[10px] uppercase">
                          {p.promoType.replace('_', ' ')}
                        </span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                            state === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : state === 'SCHEDULED'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : state === 'EXPIRED' || state === 'LIMIT_REACHED'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {state}
                        </span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                          Priority {p.priority}
                        </span>
                      </div>

                      <h4 className="font-black text-sm text-gray-900">
                        {p.title}{' '}
                        <span className="text-[#0b5cff]">
                          {p.promoType === 'BOGO'
                            ? `(Buy ${p.bogoBuyQty} Get ${p.bogoGetQty})`
                            : p.promoType === 'FREE_DELIVERY'
                            ? '(Free Delivery)'
                            : p.discountType === 'FLAT'
                            ? `(₹${p.discountValue} OFF)`
                            : `(${p.discountValue}% OFF${p.maxDiscount ? ` up to ₹${p.maxDiscount}` : ''})`}
                        </span>
                      </h4>

                      {p.description && (
                        <p className="text-xs font-semibold text-gray-500">{p.description}</p>
                      )}

                      <div className="flex items-center gap-3 flex-wrap text-[11px] font-semibold text-gray-400">
                        <span>
                          Scope:{' '}
                          <strong className="text-gray-700">
                            {p.scope === 'CATEGORY'
                              ? (p.targetCategories || []).join(', ') || 'Categories'
                              : p.scope}
                          </strong>
                        </span>
                        <span>Eligibility: {p.eligibility}</span>
                        <span>
                          Used: {p.usedCount || 0}
                          {p.usageLimit ? `/${p.usageLimit}` : 'x'}
                        </span>
                        {p.endsAt && (
                          <span>Ends: {new Date(p.endsAt).toLocaleDateString('en-IN')}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePromo(p)}
                        className={`relative w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                          p.isActive ? 'bg-emerald-500' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                            p.isActive ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditPromo(p)}
                        className="px-2.5 py-1.5 rounded-xl bg-blue-50 text-[#0b5cff] hover:bg-[#0b5cff] hover:text-white text-xs font-black transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePromo(p)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-black transition cursor-pointer"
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
      ) : subTab === 'coupons' ? (
        /* ================= SUB-TAB 3: CENTRALIZED COUPONS ================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white rounded-[1.75rem] border border-gray-200/80 shadow-2xs overflow-hidden">
            <div className="bg-gradient-to-r from-gray-900 to-[#0b5cff] px-5 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="font-black text-base">
                  {editingCouponId ? 'Edit Coupon' : 'Create Platform Coupon'}
                </h3>
                <p className="text-[11px] font-semibold text-blue-100/85">
                  Centralized checkout promo codes
                </p>
              </div>
              {editingCouponId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCouponId(null);
                    setCouponForm(EMPTY_COUPON_FORM);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-black cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSaveCoupon} className="p-5 space-y-3.5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                  Coupon Code
                </label>
                <input
                  type="text"
                  required
                  value={couponForm.code}
                  onChange={(e) =>
                    setCouponForm({
                      ...couponForm,
                      code: e.target.value.toUpperCase().replace(/\s+/g, ''),
                    })
                  }
                  placeholder="e.g. FESTIVE100"
                  className="w-full h-10 px-3.5 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm uppercase tracking-wider outline-none focus:bg-white focus:border-[#0b5cff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Type
                  </label>
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none"
                  >
                    <option value="FLAT">Flat (₹)</option>
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FREE_DELIVERY">Free Delivery</option>
                  </select>
                </div>
                {couponForm.discountType !== 'FREE_DELIVERY' && (
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                      Value
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={couponForm.discountValue}
                      onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                      placeholder="50"
                      className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-xs outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Min Cart (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.minOrderAmount}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })}
                    placeholder="0"
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Max Cap (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    disabled={couponForm.discountType === 'FREE_DELIVERY'}
                    value={couponForm.maxDiscount}
                    onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: e.target.value })}
                    placeholder="Optional"
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={couponForm.startsAt}
                    onChange={(e) => setCouponForm({ ...couponForm, startsAt: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={couponForm.expiresAt}
                    onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                    className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <input
                  type="number"
                  min="1"
                  value={couponForm.usageLimit}
                  onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })}
                  placeholder="Usage limit"
                  className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none"
                />
                <label className="flex items-center justify-between bg-[#f6f7fb] border border-gray-200 rounded-xl px-3 h-10 cursor-pointer">
                  <span className="text-[11px] font-extrabold text-gray-700">1x / User</span>
                  <input
                    type="checkbox"
                    checked={couponForm.isSingleUse}
                    onChange={(e) => setCouponForm({ ...couponForm, isSingleUse: e.target.checked })}
                    className="admin-checkbox"
                  />
                </label>
              </div>

              <input
                type="text"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                placeholder="Description shown in cart & product pages"
                className="w-full h-10 px-3 bg-[#f6f7fb] border border-gray-200 rounded-xl font-bold text-xs outline-none"
              />

              <button
                type="submit"
                disabled={savingCoupon}
                className="w-full h-11 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white font-black text-xs cursor-pointer disabled:opacity-60"
              >
                {savingCoupon ? 'Saving...' : editingCouponId ? 'Update Coupon ✓' : 'Publish Coupon →'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {coupons.length === 0 ? (
              <div className="bg-white rounded-[1.75rem] border border-gray-200/80 py-14 text-center">
                <p className="text-3xl mb-2">🎟️</p>
                <p className="font-black text-sm text-gray-900">No coupons found</p>
              </div>
            ) : (
              coupons.map((c) => {
                const id = c._id || c.id;
                return (
                  <div
                    key={id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 border border-dashed border-[#0b5cff] text-[#0b5cff] font-black text-xs">
                          {c.code}
                        </span>
                        <span className="text-[11px] font-black text-gray-700">
                          {c.discountType === 'FREE_DELIVERY'
                            ? 'FREE DELIVERY'
                            : c.discountType === 'PERCENT'
                            ? `${c.discountValue}% OFF`
                            : `₹${c.discountValue} OFF`}
                        </span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-gray-500">
                        {c.description || 'Checkout coupon'} · Min ₹{c.minOrderAmount || 0} · Used {c.usedCount || 0}x
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleCoupon(c)}
                        className={`relative w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                          c.isActive ? 'bg-emerald-500' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                            c.isActive ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCouponId(id);
                          setCouponForm({
                            code: c.code || '',
                            discountType: c.discountType || 'FLAT',
                            discountValue: c.discountValue ? String(c.discountValue) : '',
                            maxDiscount: c.maxDiscount ? String(c.maxDiscount) : '',
                            minOrderAmount: c.minOrderAmount ? String(c.minOrderAmount) : '',
                            description: c.description || '',
                            startsAt: toDateInput(c.startsAt),
                            expiresAt: toDateInput(c.expiresAt),
                            isSingleUse: Boolean(c.isSingleUse),
                            usageLimit: c.usageLimit ? String(c.usageLimit) : '',
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-blue-50 text-[#0b5cff] text-xs font-black cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-black cursor-pointer"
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
      ) : (
        /* ================= SUB-TAB 4: GLOBAL CAPS, ELIGIBILITY & STACKING RULES ================= */
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-[1.75rem] border border-gray-200/80 p-6 max-w-2xl space-y-5 shadow-2xs"
        >
          <div>
            <h3 className="font-black text-lg text-gray-900">
              Platform Discount Limits &amp; Stacking Governance
            </h3>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">
              Enforced automatically by the server-side pricing engine on every product &amp; checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-black text-gray-400 uppercase mb-1">
                Max Seller Discount Cap (% off MRP)
              </label>
              <input
                type="number"
                min="0"
                max="95"
                value={settings.maxSellerDiscountPercent}
                onChange={(e) =>
                  setSettings({ ...settings, maxSellerDiscountPercent: Number(e.target.value) })
                }
                className="w-full h-11 px-4 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm outline-none focus:bg-white focus:border-[#0b5cff]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-gray-400 uppercase mb-1">
                Max Platform Discount Cap (% off MRP)
              </label>
              <input
                type="number"
                min="0"
                max="95"
                value={settings.maxPlatformDiscountPercent}
                onChange={(e) =>
                  setSettings({ ...settings, maxPlatformDiscountPercent: Number(e.target.value) })
                }
                className="w-full h-11 px-4 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm outline-none focus:bg-white focus:border-[#0b5cff]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-gray-400 uppercase mb-1">
                Standard Delivery Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={settings.defaultDeliveryFee}
                onChange={(e) =>
                  setSettings({ ...settings, defaultDeliveryFee: Number(e.target.value) })
                }
                className="w-full h-11 px-4 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm outline-none focus:bg-white focus:border-[#0b5cff]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-gray-400 uppercase mb-1">
                Free Delivery Threshold (₹)
              </label>
              <input
                type="number"
                min="0"
                value={settings.freeDeliveryThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })
                }
                className="w-full h-11 px-4 bg-[#f6f7fb] border border-gray-200 rounded-xl font-black text-sm outline-none focus:bg-white focus:border-[#0b5cff]"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              {
                key: 'requireAdminApprovalForSellerDiscount',
                title: 'Require Admin Approval for Seller Discounts',
                sub: 'New/edited seller deals wait in the approval queue before going live.',
              },
              {
                key: 'allowSellerAndPlatformStacking',
                title: 'Allow Seller Discount + Platform Offer Stacking',
                sub: 'If OFF, customers automatically receive whichever single offer gives the lower price.',
              },
              {
                key: 'allowOfferStackingWithCoupons',
                title: 'Allow Checkout Coupons on Top of Active Offers',
                sub: 'If OFF, coupon codes are blocked when a Flash/Festival/BOGO promo is active in cart.',
              },
            ].map((rule) => (
              <div
                key={rule.key}
                className="flex items-center justify-between gap-4 bg-[#f6f7fb] border border-gray-200/80 rounded-2xl p-4"
              >
                <div>
                  <p className="text-xs font-black text-gray-900">{rule.title}</p>
                  <p className="text-[11px] font-semibold text-gray-500 mt-0.5">{rule.sub}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, [rule.key]: !prev[rule.key] }))
                  }
                  className={`relative w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    settings[rule.key] ? 'bg-[#0b5cff]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      settings[rule.key] ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="w-full h-12 rounded-xl bg-[#0b5cff] hover:bg-blue-700 text-white font-black text-sm shadow-lg shadow-blue-500/25 transition cursor-pointer disabled:opacity-60"
          >
            {savingSettings ? 'Saving Global Rules...' : 'Save Global Pricing Rules ✓'}
          </button>
        </form>
      )}
    </div>
  );
}