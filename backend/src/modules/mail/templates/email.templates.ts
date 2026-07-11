// Shared base layout for all 2B emails
export const baseTemplate = (content: string, previewText: string = '') => `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>2B</title>
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #F5ECD5; font-family: 'Tajawal', Arial, sans-serif; direction: rtl; }
    .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
    .card { background: #FDFBF5; border: 1px solid #EDD9B5; }
    .header { background: #1A1410; padding: 32px; text-align: center; }
    .logo { font-size: 28px; font-weight: 700; color: #F0C040; letter-spacing: 8px; }
    .logo-sub { font-size: 10px; color: #9A7B5A; letter-spacing: 4px; margin-top: 4px; }
    .divider { height: 1px; background: linear-gradient(90deg,transparent,#D4A017,transparent); margin: 0; }
    .body { padding: 40px 36px; }
    .title { font-size: 22px; font-weight: 700; color: #1A1410; margin-bottom: 8px; }
    .subtitle { font-size: 14px; color: #7C6840; margin-bottom: 28px; }
    .order-box { background: #FAF5E8; border: 1px solid #EDD9B5; padding: 20px 24px; margin: 24px 0; }
    .order-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; border-bottom: 1px solid #EDD9B5; }
    .order-row:last-child { border-bottom: none; font-weight: 700; font-size: 15px; color: #1A1410; }
    .order-label { color: #7C6840; }
    .order-value { color: #1A1410; font-weight: 500; }
    .items-title { font-size: 12px; letter-spacing: 3px; text-transform: uppercase; color: #7C6840; margin-bottom: 12px; }
    .item { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid #EDD9B5; }
    .item:last-child { border-bottom: none; }
    .item-img { width: 56px; height: 56px; object-fit: cover; background: #EDD9B5; flex-shrink: 0; }
    .item-info { flex: 1; }
    .item-name { font-size: 14px; font-weight: 500; color: #1A1410; }
    .item-meta { font-size: 12px; color: #9A7B5A; margin-top: 2px; }
    .item-price { font-size: 14px; font-weight: 700; color: #1A1410; white-space: nowrap; }
    .status-badge { display: inline-block; padding: 6px 18px; font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 20px; }
    .btn { display: block; background: #D4A017; color: #FDFBF5 !important; text-decoration: none; text-align: center; padding: 14px 32px; font-size: 13px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; margin: 28px 0 0; }
    .footer { background: #1A1410; padding: 24px 36px; text-align: center; }
    .footer p { font-size: 11px; color: #5C4A30; line-height: 1.8; }
    .footer a { color: #9A7B5A; text-decoration: none; }
  </style>
</head>
<body>
  ${previewText ? `<div style="display:none;max-height:0;overflow:hidden;">${previewText}</div>` : ''}
  <div class="wrapper">
    <div class="card">
      <!-- Header -->
      <div class="header">
        <div class="logo">2B</div>
        <div class="logo-sub">FASHION STORE</div>
      </div>
      <div class="divider"></div>

      <!-- Content -->
      <div class="body">
        ${content}
      </div>
      <div class="divider"></div>

      <!-- Footer -->
      <div class="footer">
        <p>
          © 2025 2B Fashion Store · جميع الحقوق محفوظة<br/>
          توصيل مجاني فوق ٥٠٠ ج.م ✦ إرجاع خلال ١٤ يوم<br/>
          <a href="#">سياسة الإرجاع</a> · <a href="#">تواصل معنا</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`;

// ─── Order item rows HTML ─────────────────────────────────────────────────────
const itemsHtml = (items: any[]) =>
  items.map((item) => `
    <div class="item">
      <img class="item-img" src="${item.productImage || 'https://via.placeholder.com/56x56/F5ECD5/9A7B5A?text=IMG'}" alt="${item.productNameAr}" />
      <div class="item-info">
        <div class="item-name">${item.productNameAr}</div>
        <div class="item-meta">${item.size} · ${item.color} · ${item.quantity} قطعة</div>
      </div>
      <div class="item-price">${(Number(item.price) * item.quantity).toLocaleString()} ج.م</div>
    </div>
  `).join('');

// ─── Order summary box ────────────────────────────────────────────────────────
const summaryHtml = (order: any) => `
  <div class="order-box">
    <div class="order-row">
      <span class="order-label">رقم الطلب</span>
      <span class="order-value">${order.orderNumber}</span>
    </div>
    <div class="order-row">
      <span class="order-label">العنوان</span>
      <span class="order-value">${order.shippingAddress || '—'}</span>
    </div>
    <div class="order-row">
      <span class="order-label">رقم الموبايل</span>
      <span class="order-value">${order.phone || '—'}</span>
    </div>
    <div class="order-row">
      <span class="order-label">التوصيل</span>
      <span class="order-value">${Number(order.deliveryFee) === 0 ? 'مجاني 🎉' : Number(order.deliveryFee).toLocaleString() + ' ج.م'}</span>
    </div>
    <div class="order-row">
      <span class="order-label">الإجمالي</span>
      <span class="order-value">${Number(order.total).toLocaleString()} ج.م</span>
    </div>
  </div>
`;

// ═══════════════════════════════════════════════════════════════════════════════
// 1. ORDER CONFIRMED
// ═══════════════════════════════════════════════════════════════════════════════
export const orderConfirmedTemplate = (userName: string, order: any) =>
  baseTemplate(`
    <span class="status-badge" style="background:#D4A017;color:#FDFBF5;">✦ تم تأكيد طلبك</span>
    <div class="title">أهلاً ${userName}! 🎉</div>
    <div class="subtitle">طلبك اتأكد وبدأنا نجهزه. هيوصلك خلال ٢-٣ أيام عمل.</div>

    <div class="items-title">منتجاتك</div>
    ${itemsHtml(order.items || [])}
    ${summaryHtml(order)}

    <a href="${process.env.FRONTEND_URL}/account" class="btn">تابع طلبك</a>
  `, `طلبك #${order.orderNumber} اتأكد — 2B`);

// ═══════════════════════════════════════════════════════════════════════════════
// 2. ORDER SHIPPED
// ═══════════════════════════════════════════════════════════════════════════════
export const orderShippedTemplate = (userName: string, order: any, trackingNumber?: string) =>
  baseTemplate(`
    <span class="status-badge" style="background:#1A1410;color:#F0C040;">📦 طلبك اتشحن</span>
    <div class="title">في الطريق إليك! 🚚</div>
    <div class="subtitle">طلبك خرج من المخزن وبيتوجه إليك دلوقتي.</div>

    ${trackingNumber ? `
    <div class="order-box">
      <div class="order-row">
        <span class="order-label">رقم التتبع</span>
        <span class="order-value" style="font-family:monospace;font-size:16px;color:#D4A017;">${trackingNumber}</span>
      </div>
      <div class="order-row">
        <span class="order-label">رقم الطلب</span>
        <span class="order-value">${order.orderNumber}</span>
      </div>
      <div class="order-row">
        <span class="order-label">موعد التوصيل المتوقع</span>
        <span class="order-value">خلال ١-٢ يوم عمل</span>
      </div>
    </div>
    ` : summaryHtml(order)}

    <div class="items-title">منتجاتك</div>
    ${itemsHtml(order.items || [])}

    <a href="${process.env.FRONTEND_URL}/account" class="btn">تابع طلبك</a>
  `, `طلبك #${order.orderNumber} خرج للتوصيل — 2B`);

// ═══════════════════════════════════════════════════════════════════════════════
// 3. ORDER DELIVERED
// ═══════════════════════════════════════════════════════════════════════════════
export const orderDeliveredTemplate = (userName: string, order: any) =>
  baseTemplate(`
    <span class="status-badge" style="background:#2D6A4F;color:#fff;">✓ تم التوصيل</span>
    <div class="title">وصلك طلبك! ✦</div>
    <div class="subtitle">نتمنى تكون عاجبك المنتجات. رأيك مهم بالنسبالنا.</div>

    ${summaryHtml(order)}

    <div style="background:#FAF5E8;border:1px solid #EDD9B5;padding:20px 24px;margin:20px 0;text-align:center;">
      <p style="font-size:14px;color:#7C6840;margin-bottom:12px;">إزيك في المنتجات؟</p>
      <a href="${process.env.FRONTEND_URL}/account" style="display:inline-block;background:#1A1410;color:#F0C040;text-decoration:none;padding:10px 24px;font-size:12px;letter-spacing:2px;font-weight:700;">
        ⭐ قيّم طلبك
      </a>
    </div>

    <p style="font-size:12px;color:#9A7B5A;margin-top:16px;">
      مش عاجبك حاجة؟ عندك ١٤ يوم للإرجاع المجاني.
      <a href="${process.env.FRONTEND_URL}" style="color:#D4A017;">سياسة الإرجاع</a>
    </p>

    <a href="${process.env.FRONTEND_URL}/products" class="btn">تسوق تاني ✦</a>
  `, `وصلك طلبك #${order.orderNumber} — 2B`);

// ═══════════════════════════════════════════════════════════════════════════════
// 4. ORDER CANCELLED
// ═══════════════════════════════════════════════════════════════════════════════
export const orderCancelledTemplate = (userName: string, order: any, reason?: string) =>
  baseTemplate(`
    <span class="status-badge" style="background:#C0392B;color:#fff;">✕ تم إلغاء الطلب</span>
    <div class="title">اتألغي طلبك</div>
    <div class="subtitle">
      ${reason ? `سبب الإلغاء: ${reason}` : 'تم إلغاء طلبك بناءً على طلبك أو لأسباب تقنية.'}
    </div>

    ${summaryHtml(order)}

    <div class="order-box" style="border-color:#C0392B20;background:#FFF5F5;">
      <p style="font-size:13px;color:#7C6840;">
        لو الطلب اتخصم منك، المبلغ هيرجعلك خلال ٣-٥ أيام عمل حسب طريقة الدفع.
      </p>
    </div>

    <a href="${process.env.FRONTEND_URL}/products" class="btn">تسوق تاني</a>
  `, `طلبك #${order.orderNumber} اتألغي — 2B`);

// ═══════════════════════════════════════════════════════════════════════════════
// 5. PAYMENT FAILED
// ═══════════════════════════════════════════════════════════════════════════════
export const paymentFailedTemplate = (userName: string, order: any, failureReason?: string) =>
  baseTemplate(`
    <span class="status-badge" style="background:#E67E22;color:#fff;">⚠ فشلت عملية الدفع</span>
    <div class="title">في مشكلة في الدفع</div>
    <div class="subtitle">
      ${failureReason || 'الدفع مكملش بنجاح. الطلب اتحفظ وتقدر تحاول تاني.'}
    </div>

    ${summaryHtml(order)}

    <div class="order-box">
      <p style="font-size:13px;color:#7C6840;margin-bottom:8px;">الأسباب الشائعة:</p>
      <ul style="font-size:13px;color:#1A1410;padding-right:16px;line-height:2;">
        <li>رصيد غير كافي في البطاقة</li>
        <li>بيانات البطاقة غلط</li>
        <li>تم رفض العملية من البنك</li>
      </ul>
    </div>

    <a href="${process.env.FRONTEND_URL}/checkout?retry=${order.id}" class="btn">حاول تاني ←</a>
  `, `فشلت عملية دفع طلب #${order.orderNumber} — 2B`);

// ═══════════════════════════════════════════════════════════════════════════════
// 6. WELCOME EMAIL (after register)
// ═══════════════════════════════════════════════════════════════════════════════
export const welcomeTemplate = (userName: string) =>
  baseTemplate(`
    <div style="text-align:center;padding:8px 0 24px;">
      <div style="font-size:48px;margin-bottom:16px;">✦</div>
      <div class="title">أهلاً بك في 2B</div>
      <div class="subtitle">حساب بيانك اتأنشئ بنجاح. مرحباً بيك في عالم الستايل الراقي.</div>
    </div>

    <div class="order-box" style="text-align:center;">
      <p style="font-size:13px;color:#7C6840;margin-bottom:16px;">ابدأ تسوقك دلوقتي</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        <a href="${process.env.FRONTEND_URL}/products?gender=men" style="background:#1A1410;color:#FDFBF5;text-decoration:none;padding:10px 20px;font-size:12px;letter-spacing:2px;">رجالي</a>
        <a href="${process.env.FRONTEND_URL}/products?gender=women" style="background:#D4A017;color:#FDFBF5;text-decoration:none;padding:10px 20px;font-size:12px;letter-spacing:2px;">حريمي</a>
      </div>
    </div>

    <div style="margin-top:24px;font-size:12px;color:#9A7B5A;text-align:center;line-height:2;">
      ✦ توصيل مجاني فوق ٥٠٠ ج.م<br/>
      ✦ إرجاع مجاني خلال ١٤ يوم<br/>
      ✦ ضمان جودة على كل المنتجات
    </div>

    <a href="${process.env.FRONTEND_URL}/products" class="btn">ابدأ التسوق ✦</a>
  `, `أهلاً ${userName} في 2B Fashion Store`);
