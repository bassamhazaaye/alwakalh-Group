import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSTREAM_BASE = 'https://alwakalh-group.com';
const TIMEOUT_MS = 8500;

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Live Cloud Auth Proxy -> alwakalh-group.com/api/mobile/v1/auth.php
  app.post('/api/wakalah/login', async (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(422).json({
        success: false,
        source: 'validation',
        message: 'يرجى إدخال اسم المستخدم أو رقم الهاتف وكلمة المرور',
      });
      return;
    }

    try {
      const upstream = await fetchWithTimeout(`${UPSTREAM_BASE}/api/mobile/v1/auth.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'AlWakalahApp-Android/1.0',
        },
        body: JSON.stringify({ action: 'login', username, password }),
      });

      const text = await upstream.text();
      let parsed: Record<string, unknown> | null = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }

      if (!parsed) {
        res.status(502).json({
          success: false,
          source: 'upstream_invalid',
          message: 'تعذر قراءة استجابة السيرفر السحابي. يمكنك الدخول بحساب التجربة للتجربة الفورية.',
        });
        return;
      }

      res.status(upstream.status).json({ ...parsed, source: 'cloud' });
    } catch {
      res.status(503).json({
        success: false,
        source: 'network',
        message: 'تعذر الوصول إلى خادم مجموعة الوكالة السحابي حالياً. يمكنك استخدام حساب العميل التجريبي.',
      });
    }
  });

  // 2. Live Public Info Proxy -> alwakalh-group.com/api/mobile/v1/public_info.php
  app.get('/api/wakalah/public-info', async (_req, res) => {
    try {
      const upstream = await fetchWithTimeout(`${UPSTREAM_BASE}/api/mobile/v1/public_info.php`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!upstream.ok) {
        res.status(upstream.status).json({ success: false, source: 'upstream_error', status: upstream.status });
        return;
      }
      const data = await upstream.json();
      res.json({ ...data, source: 'cloud' });
    } catch {
      res.status(503).json({ success: false, source: 'network' });
    }
  });

  // 3. Live Store Products Proxy -> alwakalh-group.com/index.php (action=filter_products)
  app.post('/api/wakalah/store-products', async (req, res) => {
    try {
      const params = new URLSearchParams();
      params.set('action', 'filter_products');
      params.set('search', String(req.body?.search ?? ''));
      params.set('brand_id', String(req.body?.brand_id ?? ''));
      params.set('category_id', String(req.body?.category_id ?? ''));
      params.set('sort', String(req.body?.sort ?? 'newest'));
      params.set('page', String(Number(req.body?.page) || 1));
      params.set('limit', String(Math.min(Number(req.body?.limit) || 24, 48)));

      const upstream = await fetchWithTimeout(`${UPSTREAM_BASE}/index.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest',
          Accept: 'application/json',
        },
        body: params.toString(),
      });

      if (!upstream.ok) {
        res.status(upstream.status).json({ success: false, source: 'upstream_error' });
        return;
      }
      const data = await upstream.json();
      res.json({ ...data, source: 'cloud' });
    } catch {
      res.status(503).json({ success: false, source: 'network' });
    }
  });

  // 4. Live Session Check Proxy -> alwakalh-group.com/api/mobile/v1/auth.php?action=me
  app.get('/api/wakalah/me', async (req, res) => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'غير مصرح' });
      return;
    }
    try {
      const upstream = await fetchWithTimeout(`${UPSTREAM_BASE}/api/mobile/v1/auth.php?action=me`, {
        method: 'GET',
        headers: {
          Authorization: authHeader,
          Accept: 'application/json',
        },
      });
      const data = await upstream.json();
      res.status(upstream.status).json({ ...data, source: 'cloud' });
    } catch {
      res.status(503).json({ success: false, source: 'network' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Al Wakalah Group server running on http://0.0.0.0:${port}`);
  });
}

createServer();
