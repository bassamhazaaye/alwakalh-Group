import {
  ASSET_IMAGES,
  CATALOG_PRODUCTS,
  DEFAULT_COMPANY_DIRECTORY,
} from '../data/wakalahData';
import { CompanyDirectory, CustomerUser, ProductItem } from '../types';

export interface LoginResult {
  success: boolean;
  message?: string;
  token?: string;
  user?: CustomerUser;
  source?: 'cloud' | 'demo' | 'error';
}

function normalizeImageUrl(raw?: string | null, fallbackIndex = 0): string {
  const fallbacks = [
    ASSET_IMAGES.piston,
    ASSET_IMAGES.chain,
    ASSET_IMAGES.shock,
    ASSET_IMAGES.brake,
    ASSET_IMAGES.stator,
  ];
  const fallback = fallbacks[fallbackIndex % fallbacks.length];
  if (!raw || typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/^[./]+/, '');
  if (!cleaned) return fallback;
  if (cleaned.startsWith('/src/assets/')) return cleaned;
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) return cleaned;
  return `https://alwakalh-group.com/${cleaned}`;
}

export async function loginToCloud(username: string, password: string): Promise<LoginResult> {
  try {
    const res = await fetch('/api/wakalah/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data?.success && data?.token && data?.user) {
      const u = data.user;
      const mapped: CustomerUser = {
        id: Number(u.id || 0),
        customer_id: u.customer_id ? Number(u.customer_id) : null,
        id_code: String(u.id_code || u.id__Cod || `AW-${u.id || '001'}`),
        username: String(u.username || username),
        full_name: String(u.full_name || u.username || 'عميل الوكالة'),
        shop_name: String(u.customerName_ar || u.full_name || 'حساب تجاري معتمد'),
        phone: String(u.phone || ''),
        whatsapp: String(u.whatsapp || u.phone || ''),
        city: String(u.city || 'صنعاء'),
        address: String(u.address || ''),
        email: String(u.email || ''),
        role_id: Number(u.role_id || 5),
        role_name: String(u.role_name || 'وكيل معتمد'),
        balance: Number(u.balance || 0),
        credit_limit: Number(u.credit_limit || 25000),
        currency: 'ر.س',
        isDemo: false,
      };
      return { success: true, token: String(data.token), user: mapped, source: 'cloud' };
    }
    return {
      success: false,
      message: data?.message || 'بيانات الدخول غير صحيحة أو تعذر التحقق من السيرفر',
      source: 'error',
    };
  } catch {
    return {
      success: false,
      message: 'تعذر الاتصال بالخادم السحابي حالياً. يمكنك الدخول بحساب العميل التجريبي.',
      source: 'error',
    };
  }
}

export async function fetchCompanyDirectory(): Promise<{
  directory: CompanyDirectory;
  fromCloud: boolean;
}> {
  try {
    const res = await fetch('/api/wakalah/public-info');
    if (!res.ok) return { directory: DEFAULT_COMPANY_DIRECTORY, fromCloud: false };
    const data = await res.json();
    if (data?.success && data?.company) {
      return {
        directory: {
          name: data.company.name || DEFAULT_COMPANY_DIRECTORY.name,
          whatsapp: data.company.whatsapp || DEFAULT_COMPANY_DIRECTORY.whatsapp,
          phone: data.company.phone || DEFAULT_COMPANY_DIRECTORY.phone,
          email: data.company.email || DEFAULT_COMPANY_DIRECTORY.email,
          address: data.company.address || DEFAULT_COMPANY_DIRECTORY.address,
          website: data.company.website || DEFAULT_COMPANY_DIRECTORY.website,
          contacts:
            Array.isArray(data.company.contacts) && data.company.contacts.length > 0
              ? data.company.contacts
              : DEFAULT_COMPANY_DIRECTORY.contacts,
        },
        fromCloud: true,
      };
    }
    return { directory: DEFAULT_COMPANY_DIRECTORY, fromCloud: false };
  } catch {
    return { directory: DEFAULT_COMPANY_DIRECTORY, fromCloud: false };
  }
}

export async function fetchStoreCatalog(search = ''): Promise<{
  products: ProductItem[];
  fromCloud: boolean;
}> {
  try {
    const res = await fetch('/api/wakalah/store-products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ search, page: 1, limit: 30 }),
    });
    if (!res.ok) return { products: CATALOG_PRODUCTS, fromCloud: false };
    const data = await res.json();
    if (data?.success && Array.isArray(data?.products) && data.products.length > 0) {
      const mapped: ProductItem[] = data.products.map(
        (raw: Record<string, unknown>, idx: number) => {
          const brandName = String(raw.brand_display_name || raw.brand_name || 'RAKAN').toUpperCase();
          const brandArMap: Record<string, string> = {
            RAKAN: 'راكان',
            ASEELTOP: 'أصيل توب',
            GLMOD: 'جلمود',
            BRAVORA: 'برافورا',
          };
          return {
            id: Number(raw.id || idx + 1),
            barcode: String(raw.barcode || `AW-${raw.id || idx + 1}`),
            name: String(raw.display_name || raw.name_ar || raw.name || `صنف #${raw.id}`),
            brand: brandName,
            brandAr: brandArMap[brandName] || brandName,
            category: String(raw.category_name || raw.category || 'قطع غيار معتمدة'),
            price: Number(raw.final_price ?? raw.price ?? 45),
            wholesaleUnit: 'قطعة / طقم',
            stockQty: Number(raw.quantity ?? raw.stock_qty ?? 80),
            image: normalizeImageUrl(
              String(raw.thumb_image || raw.primary_image || raw.image || ''),
              idx
            ),
            description: String(
              raw.description ||
                'قطعة غيار أصلية معتمدة من مجموعة الوكالة التجارية وفق المواصفات القياسية.'
            ),
            specs: [
              `الباركود: ${String(raw.barcode || raw.id || '')}`,
              `التصنيف: ${String(raw.category_name || 'قطع غيار معتمدة')}`,
              'ضمان جودة مجموعة الوكالة',
            ],
          };
        }
      );
      return { products: mapped, fromCloud: true };
    }
    return { products: CATALOG_PRODUCTS, fromCloud: false };
  } catch {
    return { products: CATALOG_PRODUCTS, fromCloud: false };
  }
}
