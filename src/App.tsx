import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Building2,
  ClipboardList,
  LogIn,
  ShoppingBag,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { AccountProfileView } from './components/AccountProfileView';
import { BalancesView } from './components/BalancesView';
import { CartCheckoutView } from './components/CartCheckoutView';
import { LoginView } from './components/LoginView';
import { MagazineView } from './components/MagazineView';
import { NotificationsView } from './components/NotificationsView';
import { OrdersView } from './components/OrdersView';
import { PublicProfileView } from './components/PublicProfileView';
import { StoreView } from './components/StoreView';
import {
  CATALOG_PRODUCTS,
  DEFAULT_COMPANY_DIRECTORY,
  INITIAL_INSTALLMENTS,
  INITIAL_LEDGER,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
} from './data/wakalahData';
import { fetchCompanyDirectory, fetchStoreCatalog } from './services/wakalahApi';
import {
  AppNotification,
  AppRoute,
  CartLine,
  CompanyDirectory,
  CustomerOrder,
  CustomerUser,
  DebtInstallment,
  LedgerEntry,
  OrderStage,
  ProductItem,
} from './types';

const STORAGE_KEYS = {
  user: 'wakalah_user_v1',
  token: 'wakalah_token_v1',
  cart: 'wakalah_cart_v1',
  orders: 'wakalah_orders_v1',
  ledger: 'wakalah_ledger_v1',
  installments: 'wakalah_installments_v1',
  notifications: 'wakalah_notifications_v1',
  theme: 'wakalah_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const STAGE_SEQUENCE: OrderStage[] = [
  'submitted',
  'sales_approved',
  'finance_verified',
  'warehouse_packing',
  'shipped',
  'delivered',
];

const STAGE_MESSAGES: Record<OrderStage, { dept: AppNotification['department']; note: string }> = {
  submitted: { dept: 'المبيعات', note: 'تم استلام الطلب وقيده بانتظار مراجعة المبيعات' },
  sales_approved: { dept: 'المبيعات', note: 'تم اعتماد الطلب من قسم المبيعات وتحويله للمالية' },
  finance_verified: { dept: 'المالية', note: 'تم التحقق المالي واعتماد الفاتورة وإحالتها للمستودع' },
  warehouse_packing: { dept: 'المستودع', note: 'جارٍ تجهيز وتغليف الأصناف في المستودع الرئيسي' },
  shipped: { dept: 'المستودع', note: 'تم تسليم الشحنة لشركة النقل وجارٍ التوصيل لمدينتكم' },
  delivered: { dept: 'المبيعات', note: 'تم التسليم بنجاح وإغلاق دورة الطلب' },
};

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.theme, 'dark');
    return saved !== 'light';
  });

  const [user, setUser] = useState<CustomerUser | null>(() =>
    readStorage<CustomerUser | null>(STORAGE_KEYS.user, null)
  );
  const [token, setToken] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.token, null)
  );

  const [route, setRoute] = useState<AppRoute>(() =>
    readStorage<CustomerUser | null>(STORAGE_KEYS.user, null) ? 'customer-store' : 'login'
  );

  const [directory, setDirectory] = useState<CompanyDirectory>(DEFAULT_COMPANY_DIRECTORY);
  const [products, setProducts] = useState<ProductItem[]>(CATALOG_PRODUCTS);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);

  const [cart, setCart] = useState<CartLine[]>(() => readStorage<CartLine[]>(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<CustomerOrder[]>(() =>
    readStorage<CustomerOrder[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [ledger, setLedger] = useState<LedgerEntry[]>(() =>
    readStorage<LedgerEntry[]>(STORAGE_KEYS.ledger, INITIAL_LEDGER)
  );
  const [installments, setInstallments] = useState<DebtInstallment[]>(() =>
    readStorage<DebtInstallment[]>(STORAGE_KEYS.installments, INITIAL_INSTALLMENTS)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    readStorage<AppNotification[]>(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Sync Tailwind v4 dark class on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(isDark ? 'dark' : 'light'));
  }, [isDark]);

  // Persist customer workflow states
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.token, JSON.stringify(token));
  }, [token]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(ledger));
  }, [ledger]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.installments, JSON.stringify(installments));
  }, [installments]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  // Load live data from alwakalh-group.com via server proxy (fallback gracefully)
  useEffect(() => {
    let active = true;
    async function hydrateCloud() {
      setCatalogLoading(true);
      const [dirRes, prodRes] = await Promise.all([
        fetchCompanyDirectory(),
        fetchStoreCatalog(''),
      ]);
      if (!active) return;
      setDirectory(dirRes.directory);
      setProducts(prodRes.products);
      setCatalogLoading(false);
    }
    hydrateCloud();
    return () => {
      active = false;
    };
  }, []);

  const isLoggedIn = Boolean(user && token);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const navigateTo = (target: AppRoute) => {
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (newToken: string, loggedUser: CustomerUser) => {
    setToken(newToken);
    setUser(loggedUser);
    navigateTo('customer-store');
    showToast(`أهلاً بك، ${loggedUser.full_name}`);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    navigateTo('login');
    showToast('تم تسجيل الخروج بنجاح');
  };

  const handleAddToCart = (product: ProductItem, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.product.id === product.id);
      if (existing) {
        return prev.map((line) =>
          line.product.id === product.id
            ? { ...line, quantity: line.quantity + quantity }
            : line
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`تمت إضافة "${product.name}" إلى السلة`);
  };

  const handleUpdateCartQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: qty } : item))
    );
  };

  const handleRemoveCartItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSubmitOrder = (payload: {
    paymentMethod: 'credit' | 'cod' | 'transfer';
    shippingCarrier: string;
    shippingCity: string;
    notes: string;
  }): CustomerOrder => {
    const orderNum = `ORD-2026-${Math.floor(5000 + Math.random() * 4900)}`;
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = `${dateStr} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const items = cart.map((line) => ({
      productId: line.product.id,
      barcode: line.product.barcode,
      name: line.product.name,
      brand: line.product.brand,
      quantity: line.quantity,
      unitPrice: line.product.price,
      lineTotal: line.product.price * line.quantity,
    }));

    const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);
    const currency = user?.currency || 'ر.س';

    const newOrder: CustomerOrder = {
      id: orderNum,
      createdAt: timeStr,
      items,
      totalAmount,
      currency,
      paymentMethod: payload.paymentMethod,
      shippingCarrier: payload.shippingCarrier,
      shippingCity: payload.shippingCity,
      notes: payload.notes,
      stage: 'submitted',
      salesRep: 'أ. طارق المبيعات',
      lastUpdate: 'تم إرسال الطلب إلى قسم المبيعات وجارٍ المراجعة والاعتماد',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);

    if (user && payload.paymentMethod === 'credit') {
      const nextBalance = user.balance + totalAmount;
      setUser({ ...user, balance: nextBalance });
      setLedger((prev) => [
        {
          id: `MOV-${Date.now()}`,
          date: dateStr,
          reference: orderNum,
          type: 'invoice',
          description: `طلب مبيعات جديد #${orderNum} — ${items.length} أصناف`,
          debit: totalAmount,
          credit: 0,
          runningBalance: nextBalance,
        },
        ...prev,
      ]);
    }

    setNotifications((prev) => [
      {
        id: `NTF-IN-${Date.now() + 1}`,
        direction: 'incoming',
        department: 'المبيعات',
        title: `تأكيد استلام طلبكم رقم ${orderNum}`,
        body: `شكراً ${user?.full_name || 'عميلنا العزيز'}. وصل طلبكم بقيمة ${totalAmount.toLocaleString(
          'en-US'
        )} ${currency} إلى فريق المبيعات وسيتم إشعاركم فور الاعتماد والتجهيز.`,
        timestamp: 'الآن',
        read: false,
        orderRef: orderNum,
      },
      {
        id: `NTF-OUT-${Date.now()}`,
        direction: 'outgoing',
        department: 'المبيعات',
        title: `إرسال طلب شراء جديد #${orderNum}`,
        body: `تم إرسال طلب يحتوي على ${items.length} أصناف للشحن عبر ${payload.shippingCarrier} إلى ${payload.shippingCity}.`,
        timestamp: 'الآن',
        read: true,
        orderRef: orderNum,
      },
      ...prev,
    ]);

    showToast(`تم إرسال الطلب ${orderNum} إلى المبيعات بنجاح`);
    return newOrder;
  };

  const handleAdvanceOrderStage = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = STAGE_SEQUENCE.indexOf(order.stage);
        if (idx < 0 || idx >= STAGE_SEQUENCE.length - 1) return order;
        const nextStage = STAGE_SEQUENCE[idx + 1];
        const info = STAGE_MESSAGES[nextStage];

        setNotifications((nPrev) => [
          {
            id: `NTF-STG-${Date.now()}`,
            direction: 'incoming',
            department: info.dept,
            title: `تحديث حالة الطلب ${orderId}`,
            body: info.note,
            timestamp: 'الآن',
            read: false,
            orderRef: orderId,
          },
          ...nPrev,
        ]);

        showToast(`تم تحديث الطلب ${orderId}: ${info.note}`);
        return { ...order, stage: nextStage, lastUpdate: info.note };
      })
    );
  };

  const handleSendNotification = (payload: {
    department: AppNotification['department'];
    title: string;
    body: string;
    orderRef?: string;
  }) => {
    const outgoingId = `NTF-OUT-${Date.now()}`;
    const incomingId = `NTF-ACK-${Date.now() + 1}`;
    setNotifications((prev) => [
      {
        id: incomingId,
        direction: 'incoming',
        department: payload.department,
        title: `رد آلي من ${payload.department}: تم استلام رسالتكم`,
        body: `تم تسجيل إشعاركم "${payload.title}" لدى فريق ${payload.department} وسيتواصل معكم الموظف المختص خلال وقت قصير.`,
        timestamp: 'الآن',
        read: false,
        orderRef: payload.orderRef,
      },
      {
        id: outgoingId,
        direction: 'outgoing',
        department: payload.department,
        title: payload.title,
        body: payload.body,
        timestamp: 'الآن',
        read: true,
        orderRef: payload.orderRef,
      },
      ...prev,
    ]);
    showToast(`تم إرسال الإشعار إلى ${payload.department}`);
  };

  const handleSendOrderFollowUp = (orderId: string, message: string) => {
    handleSendNotification({
      department: 'المبيعات',
      title: `متابعة العميل للطلب ${orderId}`,
      body: message,
      orderRef: orderId,
    });
  };

  const handleSubmitPaymentTransfer = (payload: {
    amount: number;
    transferRef: string;
    exchangeCompany: string;
  }) => {
    if (!user) return;
    const nextBalance = Math.max(0, user.balance - payload.amount);
    const today = new Date().toISOString().slice(0, 10);
    setUser({ ...user, balance: nextBalance });

    setLedger((prev) => [
      {
        id: `MOV-PAY-${Date.now()}`,
        date: today,
        reference: payload.transferRef,
        type: 'receipt',
        description: `إشعار سداد عبر ${payload.exchangeCompany} — قيد المراجعة المالية`,
        debit: 0,
        credit: payload.amount,
        runningBalance: nextBalance,
      },
      ...prev,
    ]);

    setInstallments((prev) => {
      let remaining = payload.amount;
      return prev.map((inst) => {
        if (inst.status === 'paid' || remaining <= 0) return inst;
        const owed = inst.amount - inst.paid;
        const applied = Math.min(owed, remaining);
        remaining -= applied;
        const newPaid = inst.paid + applied;
        return {
          ...inst,
          paid: newPaid,
          status: newPaid >= inst.amount ? 'paid' : inst.status,
        };
      });
    });

    handleSendNotification({
      department: 'المالية',
      title: `تأكيد حوالة سداد بقيمة ${payload.amount.toLocaleString('en-US')} ${user.currency}`,
      body: `تم إرسال حوالة عبر ${payload.exchangeCompany} برقم مرجع ${payload.transferRef}.`,
    });
  };

  const handleUpdateProfile = (updates: Partial<CustomerUser>) => {
    if (!user) return;
    setUser({ ...user, ...updates });
    showToast('تم حفظ بيانات الملف الشخصي');
  };

  const handleMarkNotifRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllNotifRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Top bar links (strictly 4–5 single-line items per Top Bar Contract)
  const navLinks: { id: AppRoute; label: string }[] = isLoggedIn
    ? [
        { id: 'customer-store', label: 'المتجر' },
        { id: 'orders', label: 'الطلبات' },
        { id: 'balances', label: 'الأرصدة' },
        {
          id: 'notifications',
          label: unreadNotifCount > 0 ? `الإشعارات (${unreadNotifCount})` : 'الإشعارات',
        },
        { id: 'account', label: 'حسابي' },
      ]
    : [
        { id: 'open-store', label: 'المتجر المفتوح' },
        { id: 'profile-public', label: 'الملف التعريفي' },
        { id: 'magazine', label: 'المجلة' },
        { id: 'login', label: 'تسجيل الدخول' },
      ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F5] dark:bg-[#0B0C10] text-zinc-900 dark:text-zinc-100 pb-20 lg:pb-0">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#0B0C10]/90 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo(isLoggedIn ? 'customer-store' : 'login')}
            className="font-display text-lg font-black tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            مجموعة الوكالة التجارية
          </button>

          {/* Zone 2: 4-5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-7 text-sm font-semibold"
          >
            {navLinks.map((link) => {
              const active = route === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#C8102E] dark:text-[#E5C17B] border-[#C8102E] dark:border-[#E5C17B]'
                      : 'text-zinc-600 dark:text-zinc-300 border-transparent hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action CTA */}
          <div className="shrink-0">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => navigateTo('cart')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>سلة الطلب</span>
                <span className="font-mono-num">({cartCount})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                دخول العملاء
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Frame */}
      <main className="flex-1">
        {route === 'login' && (
          <LoginView onLoginSuccess={handleLoginSuccess} onNavigate={navigateTo} />
        )}

        {(route === 'open-store' || route === 'customer-store') && (
          <StoreView
            products={products}
            loading={catalogLoading}
            isLoggedIn={isLoggedIn}
            directory={directory}
            onAddToCart={handleAddToCart}
            onGoToLogin={() => navigateTo('login')}
            onGoToCart={() => navigateTo('cart')}
            cartCount={cartCount}
          />
        )}

        {route === 'profile-public' && (
          <PublicProfileView
            directory={directory}
            onNavigate={navigateTo}
            isLoggedIn={isLoggedIn}
          />
        )}

        {route === 'magazine' && (
          <MagazineView
            products={products}
            directory={directory}
            isLoggedIn={isLoggedIn}
            onAddToCart={handleAddToCart}
          />
        )}

        {route === 'cart' && user && (
          <CartCheckoutView
            cart={cart}
            user={user}
            directory={directory}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onSubmitOrder={handleSubmitOrder}
            onGoToStore={() => navigateTo('customer-store')}
            onGoToOrders={() => navigateTo('orders')}
          />
        )}

        {route === 'orders' && user && (
          <OrdersView
            orders={orders}
            onAdvanceOrderStage={handleAdvanceOrderStage}
            onSendOrderFollowUp={handleSendOrderFollowUp}
            onGoToStore={() => navigateTo('customer-store')}
          />
        )}

        {route === 'balances' && user && (
          <BalancesView
            user={user}
            ledger={ledger}
            installments={installments}
            onSubmitPaymentTransfer={handleSubmitPaymentTransfer}
          />
        )}

        {route === 'notifications' && user && (
          <NotificationsView
            notifications={notifications}
            orders={orders}
            onMarkRead={handleMarkNotifRead}
            onMarkAllRead={handleMarkAllNotifRead}
            onSendNotification={handleSendNotification}
          />
        )}

        {route === 'account' && user && (
          <AccountProfileView
            user={user}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Quiet Footer with Secondary Public Links */}
      <footer className="hidden lg:block border-t border-zinc-200 dark:border-white/[0.08] py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div>
            © {new Date().getFullYear()} {directory.name} · صنعاء، شارع خولان، سوق الجملة
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigateTo('profile-public')}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              الملف التعريفي وأرقام التواصل
            </button>
            <button
              type="button"
              onClick={() => navigateTo('magazine')}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              المجلة التفاعلية
            </button>
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              {isDark ? 'الوضع النهاري' : 'الوضع الداكن'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Touch-First Fixed Bottom Tab Bar (< lg) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B0C10]/95 backdrop-blur-md border-t border-zinc-200 dark:border-white/[0.08] pb-safe"
      >
        {isLoggedIn ? (
          <div className="grid grid-cols-5 h-16 items-center">
            {(
              [
                { id: 'customer-store', label: 'المتجر', icon: Store },
                { id: 'orders', label: 'الطلبات', icon: ClipboardList },
                { id: 'balances', label: 'الأرصدة', icon: Wallet },
                { id: 'notifications', label: 'الإشعارات', icon: Bell, count: unreadNotifCount },
                { id: 'account', label: 'حسابي', icon: User },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = route === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateTo(tab.id)}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#C8102E] dark:text-[#E5C17B]'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {'count' in tab && tab.count > 0 && (
                      <span className="font-mono-num text-[10px] font-bold text-[#C8102E] dark:text-[#E5C17B] absolute -top-2 -left-3">
                        {tab.count}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold leading-none">{tab.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-4 h-16 items-center">
            {(
              [
                { id: 'login', label: 'الدخول', icon: LogIn },
                { id: 'open-store', label: 'المتجر', icon: Store },
                { id: 'magazine', label: 'المجلة', icon: BookOpen },
                { id: 'profile-public', label: 'التعريفي', icon: Building2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = route === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateTo(tab.id)}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#C8102E] dark:text-[#E5C17B]'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] font-semibold leading-none">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* Non-intrusive Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:right-auto sm:left-6 z-50 px-4 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-semibold shadow-lg max-w-sm"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
