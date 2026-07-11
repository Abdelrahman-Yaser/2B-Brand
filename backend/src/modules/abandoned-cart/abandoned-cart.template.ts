import { baseTemplate } from '../mail/templates/email.templates';

export const abandonedCartTemplate = (
  userName: string,
  items: any[],
  cartTotal: number,
  recoveryUrl: string,
) => {
  const itemsHtml = items.slice(0, 3).map((item) => `
    <div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #EDD9B5;align-items:center;">
      <img src="${item.productImage || 'https://via.placeholder.com/56x56/F5ECD5/9A7B5A?text=IMG'}"
           alt="${item.productNameAr}"
           style="width:56px;height:56px;object-fit:cover;background:#EDD9B5;flex-shrink:0;" />
      <div style="flex:1;">
        <p style="font-size:14px;font-weight:500;color:#1A1410;margin:0;">${item.productNameAr}</p>
        <p style="font-size:12px;color:#9A7B5A;margin:2px 0 0;">${item.size} · ${item.color} · ${item.quantity} قطعة</p>
      </div>
      <p style="font-size:14px;font-weight:700;color:#1A1410;white-space:nowrap;">
        ${(Number(item.price) * item.quantity).toLocaleString()} ج.م
      </p>
    </div>
  `).join('');

  const moreItems = items.length > 3
    ? `<p style="font-size:12px;color:#9A7B5A;text-align:center;padding:8px 0;">+ ${items.length - 3} منتجات أخرى في سلتك</p>`
    : '';

  return baseTemplate(`
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:40px;margin-bottom:12px;">🛒</div>
      <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:24px;color:#1A1410;margin:0 0 8px;">
        نسيت حاجة في سلتك!
      </h1>
      <p style="font-size:14px;color:#7C6840;margin:0;">
        يا ${userName}، عندك ${items.length} ${items.length === 1 ? 'منتج' : 'منتجات'} بتستناك في سلتك
      </p>
    </div>

    <!-- Items -->
    <div style="background:#FAF5E8;border:1px solid #EDD9B5;padding:16px 20px;margin:0 0 20px;">
      ${itemsHtml}
      ${moreItems}
      <div style="display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid #EDD9B5;margin-top:4px;">
        <span style="font-size:14px;color:#7C6840;">إجمالي سلتك</span>
        <span style="font-size:18px;font-weight:700;color:#1A1410;font-family:'Playfair Display',Georgia,serif;">
          ${cartTotal.toLocaleString()} ج.م
        </span>
      </div>
    </div>

    <!-- Urgency -->
    <div style="background:#FFF8E8;border:1px solid #F0C040;padding:12px 16px;margin:0 0 20px;text-align:center;">
      <p style="font-size:13px;color:#8B6914;margin:0;">
        ⚡ المنتجات دي ممكن تنفد — أكمل شراءك دلوقتي
      </p>
    </div>

    <a href="${recoveryUrl}" style="display:block;background:#D4A017;color:#FDFBF5;text-decoration:none;text-align:center;padding:16px 32px;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">
      أكمل شراءك الآن ←
    </a>

    <p style="font-size:12px;color:#9A7B5A;text-align:center;margin-top:16px;line-height:1.8;">
      ✦ توصيل مجاني فوق ٥٠٠ ج.م &nbsp;|&nbsp; إرجاع خلال ١٤ يوم &nbsp;|&nbsp; دفع آمن
    </p>
  `, `${userName}، عندك منتجات في سلتك تستناك 🛒`);
};
