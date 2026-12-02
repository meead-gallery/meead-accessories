import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Lock, Unlock, Copy, Check, CheckCircle2, X, ChevronRight,
  Search, Clock, Upload, Users, Settings as SettingsIcon, Database,
  AlertTriangle, TrendingUp, TrendingDown, Package, History, LayoutDashboard,Headphones,Phone, PhoneCall, MapPin,
  ShieldAlert ,
} from "lucide-react";
import { iranLocations } from "./iranLocations";
import { trackSiteVisit } from "./siteAnalytics";
import MarketAnalysisCard from "./MarketAnalysisCard";
import TabAnalytics from "./TabAnalytics";
function HeaderDateStrip() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const timeZone = "Asia/Tehran";
  const persianDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(now);
  const gregorianDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(now);
  const clock = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone,
  }).format(now);

  return (
    <section className="header-date-strip" aria-label="تاریخ و ساعت">
      <div className="header-date-primary">
        <span>{persianDate}</span>
        <span className="header-date-clock"><Clock size={12} aria-hidden="true" />{clock}</span>
      </div>
      <div className="header-date-secondary" dir="ltr">{gregorianDate}</div>
    </section>
  );
}

function PwaInstallPrompt({ onClose }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) {
      onClose();
      return;
    }

    const ios =
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !window.MSStream &&
      !/CriOS|FxiOS/.test(navigator.userAgent);

    setIsIOS(ios);

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
    };
  }, [onClose]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();

    await deferredPrompt.userChoice;

    setDeferredPrompt(null);
    onClose();
  };

  return (
    <div className="pwa-overlay">
      <div className="pwa-card" dir="rtl">
        <button className="pwa-close" onClick={onClose}>
          ×
        </button>

        <div className="pwa-icon">M</div>

        <h2>نصب Meead</h2>

        <p>
          برای دسترسی سریع‌تر، Meead را به صفحه اصلی گوشی خود اضافه کنید.
        </p>

        {isIOS ? (
          <div className="pwa-steps">
            <div className="pwa-step">
              <strong>۱</strong>
              در Safari روی دکمه <b>Share</b> بزنید.
            </div>

            <div className="pwa-step">
              <strong>۲</strong>
              گزینه <b>Add to Home Screen</b> یا «افزودن به صفحه اصلی» را
              انتخاب کنید.
            </div>

            <div className="pwa-step">
              <strong>۳</strong>
              روی <b>Add</b> یا «افزودن» بزنید.
            </div>
          </div>
        ) : deferredPrompt ? (
          <button className="pwa-install-btn" onClick={handleInstall}>
            افزودن Meead به صفحه اصلی
          </button>
        ) : (
          <div className="pwa-steps">
            <div className="pwa-step">
              از منوی مرورگر گزینه <b>Add to Home Screen</b> را انتخاب کنید.
            </div>
          </div>
        )}

        <button className="pwa-later" onClick={onClose}>
          فعلاً نه
        </button>
      </div>
    </div>
  );
}

/* ---------------------------- Config & helpers --------------------------- */

const PRODUCTS = [
  { key: "9999", title: "ساچمه نقره عیار ۹۹۹.۹", purityLabel: "999.9" },
  { key: "990", title: "ساچمه نقره عیار ۹۹۰", purityLabel: "990" },
];

const DEFAULT_SETTINGS = {
  products: {
    "9999": { buyPrice: 0, sellPrice: 0, minWeight: 1, maxWeight: 1000, buyActive: true, sellActive: true, priceHistory: [] },
    "990": { buyPrice: 0, sellPrice: 0, minWeight: 1, maxWeight: 1000, buyActive: true, sellActive: true, priceHistory: [] },
  },
  market: { closeStart: "00:00", closeEnd: "11:00", buyEnabled: true, sellEnabled: true, emergencyStop: false },
  priceLockMinutes: 5,
  sellValidityDays: 3,
  receiptDeadlineMinutes: 30,
  highWeightThreshold: 10,
  liveAnalysisEnabled: true,
  bank: { cardNumber: "", accountNumber: "", sheba: "", ownerName: "" },
  sellAddress: "",
  nextOrderSeq: 1058,
  lastPriceUpdate: null,
support: {
  landline: "",
  mobile: "",
  whatsapp: "",
  telegram: "",
  instagram: "",
  address: "",
},
};
function mergeSettings(patch = {}) {
  const s = patch || {};

  return {
    ...DEFAULT_SETTINGS,
    ...s,
    products: {
      ...DEFAULT_SETTINGS.products,
      ...(s.products || {}),
    },
    market: {
      ...DEFAULT_SETTINGS.market,
      ...(s.market || {}),
    },
    bank: {
      ...DEFAULT_SETTINGS.bank,
      ...(s.bank || {}),
    },
    support: {
  ...DEFAULT_SETTINGS.support,
  ...(s.support || {}),
},
  };
}
const BUY_STATUSES = ["در انتظار تأیید کارشناس", "در انتظار پرداخت", "در انتظار تأیید پرداخت", "پرداخت تأیید شد", "پرداخت رد شد", "تکمیل شد", "لغو شد"];
const SELL_STATUSES = ["درخواست جدید", "منتظر دریافت ساچمه", "ساچمه دریافت شد", "در حال بررسی", "وزن نهایی ثبت شد", "مبلغ نهایی تعیین شد", "پرداخت شد", "تکمیل شد", "لغو شد"];

const toman = (n) => (Math.round(Number(n)) || 0).toLocaleString("fa-IR") + " تومان";
const fmtTime = (d) => new Date(d).toLocaleString("fa-IR", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
const fmtClock = (d) => new Date(d).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });

function minutesSinceMidnight(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// Handles wrap-around windows (e.g. 22:00 -> 06:00) as well as same-day windows.
function isWithinClosedWindow(closeStart, closeEnd, now = new Date()) {
  const cur = now.getHours() * 60 + now.getMinutes();
  const start = minutesSinceMidnight(closeStart);
  const end = minutesSinceMidnight(closeEnd);
  if (start === end) return false;
  if (start < end) return cur >= start && cur < end;
  return cur >= start || cur < end;
}

function genOrderCode(seq) {
  return `SP-${seq}`;
}

async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error("read failed"));
    r.readAsDataURL(file);
  });
}

/* ============================================================================
   DATA / SERVICE LAYER — Supabase backend.
   ----------------------------------------------------------------------------
   UI components below this layer continue to call `api.*`; persistence,
   pricing, quotes, orders, admin actions and receipt uploads are handled by
   Supabase RPCs, Auth and the Edge Function.
   ============================================================================ */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error("Supabase environment variables are missing");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

function mapProduct(row, history = []) {
  return {
    buyPrice: Number(row?.buy_price ?? 0), sellPrice: Number(row?.sell_price ?? 0),
    minWeight: Number(row?.min_weight ?? 0), maxWeight: Number(row?.max_weight ?? 0),
    buyActive: !!row?.buy_active, sellActive: !!row?.sell_active,
    priceHistory: history.map(h => ({ time: h.created_at, buyPrice: Number(h.buy_price), sellPrice: Number(h.sell_price) }))
  };
}

function mapOrder(row, histories = [], fallbackReceiptDeadlineMinutes = DEFAULT_SETTINGS.receiptDeadlineMinutes) {
  if (!row) return null;
  const history = histories
    .filter(h => Number(h.order_id) === Number(row.id))
    .sort((a,b) => new Date(a.created_at) - new Date(b.created_at))
    .map(h => ({ status: h.status, time: h.created_at }));
  return {
    id: row.order_number || `SP-${row.id}`,
    dbId: Number(row.id),
    type: row.type, purity: row.purity, weight: Number(row.weight),
    pricePerGram: Number(row.price_per_gram ?? 0), total: row.total == null ? null : Number(row.total),
    approxTotal: row.approx_total == null ? null : Number(row.approx_total),
    name: row.name,
firstName: row.first_name || "",
lastName: row.last_name || "",
phone: row.phone,
province: row.province || "",
city: row.city || "",
address: row.address || "",
postalCode: row.postal_code || "",
createdAt: row.created_at,
    lockExpiresAt: row.lock_expires_at,
    receiptDeadlineAt:
      row.receipt_deadline_at ||
      (row.type === "buy" && row.status === "در انتظار پرداخت" && row.created_at
        ? new Date(new Date(row.created_at).getTime() + Number(fallbackReceiptDeadlineMinutes || 30) * 60 * 1000).toISOString()
        : null),
    sellValidUntil: row.sell_valid_until,
    bankSnapshot: row.bank_snapshot || null,
    requiresPaymentApproval: row.requiresPaymentApproval === true || row.requires_payment_approval === true,
    receiptPath: row.receipt_url || null,
    receiptImage: null,
    status: row.status, adminNote: row.admin_note || "",
    finalWeight: row.final_weight == null ? null : Number(row.final_weight),
    finalPricePerGram: row.final_price_per_gram == null ? null : Number(row.final_price_per_gram),
    finalTotal: row.final_total == null ? null : Number(row.final_total),
    history
  };
}

function normalizePaymentDigits(value = "") {
  return String(value || "")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

function toPersianDigits(value = "") {
  return normalizePaymentDigits(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatCardNumber(value = "") {
  const digits = normalizePaymentDigits(value).replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})(?=.)/g, "$1-");
}

const PERSIAN_ONES = ["","یک","دو","سه","چهار","پنج","شش","هفت","هشت","نه"];
const PERSIAN_TEENS = ["ده","یازده","دوازده","سیزده","چهارده","پانزده","شانزده","هفده","هجده","نوزده"];
const PERSIAN_TENS = ["","","بیست","سی","چهل","پنجاه","شصت","هفتاد","هشتاد","نود"];
const PERSIAN_HUNDREDS = ["","صد","دویست","سیصد","چهارصد","پانصد","ششصد","هفتصد","هشتصد","نهصد"];
const PERSIAN_SCALES = ["","هزار","میلیون","میلیارد","تریلیون","کوادریلیون"];

function persianIntegerWords(value) {
  let n = Math.floor(Math.abs(Number(value) || 0));
  if (n === 0) return "صفر";
  const parts = [];
  const underThousand = (num) => {
    const words = [];
    const h = Math.floor(num / 100);
    const r = num % 100;
    if (h) words.push(PERSIAN_HUNDREDS[h]);
    if (r >= 20) {
      words.push(PERSIAN_TENS[Math.floor(r / 10)]);
      if (r % 10) words.push(PERSIAN_ONES[r % 10]);
    } else if (r >= 10) {
      words.push(PERSIAN_TEENS[r - 10]);
    } else if (r) {
      words.push(PERSIAN_ONES[r]);
    }
    return words.join(" و ");
  };
  let scale = 0;
  while (n > 0) {
    const chunk = n % 1000;
    if (chunk) {
      const text = underThousand(chunk);
      parts.unshift(scale ? `${text} ${PERSIAN_SCALES[scale]}` : text);
    }
    n = Math.floor(n / 1000);
    scale += 1;
  }
  return parts.join(" و ");
}

function tomanInWords(value) {
  const digits = String(value ?? "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/,/g, "").replace(/\D/g, "");
  if (!digits) return "";
  return `${persianIntegerWords(Number(digits))} تومان`;
}

function getPaymentAccounts(bank = {}) {
  const legacyOwnerParts = String(bank.ownerName || "").trim().split(/\s+/).filter(Boolean);
  const legacyOwner = { ownerFirstName: legacyOwnerParts[0] || "", ownerLastName: legacyOwnerParts.slice(1).join(" ") };
  const normalizeOwner = (value) => ({ ownerFirstName: String(value?.ownerFirstName ?? legacyOwner.ownerFirstName).trim(), ownerLastName: String(value?.ownerLastName ?? legacyOwner.ownerLastName).trim() });
  const cards = Array.isArray(bank.cards) && bank.cards.length ? bank.cards.filter(Boolean).map((value) => ({ number: formatCardNumber(typeof value === "object" ? value.number || "" : value), amount: typeof value === "object" && value.amount != null && value.amount !== "" ? String(value.amount) : "", ...normalizeOwner(typeof value === "object" ? value : {}) })) : (bank.cardNumber ? [{ number: formatCardNumber(bank.cardNumber), amount: "", ...legacyOwner }] : []);
  const shebas = Array.isArray(bank.shebas) && bank.shebas.length ? bank.shebas.filter(Boolean).map((value) => ({ number: String(typeof value === "object" ? value.number || "" : value).replace(/^IR/i, ""), amount: typeof value === "object" && value.amount != null && value.amount !== "" ? String(value.amount) : "", ...normalizeOwner(typeof value === "object" ? value : {}) })) : (bank.sheba ? [{ number: String(bank.sheba).replace(/^IR/i, ""), amount: "", ...legacyOwner }] : []);
  const accountSource = bank.account && typeof bank.account === "object" ? bank.account : { number: bank.accountNumber || "", amount: bank.accountAmount ?? "", ...legacyOwner };
  const account = { number: String(accountSource.number || "").trim(), amount: accountSource.amount == null || accountSource.amount === "" ? "" : String(accountSource.amount), ...normalizeOwner(accountSource) };
  const destinations = Array.isArray(bank.destinations) ? bank.destinations.filter(Boolean).map((value) => ({
    cardNumber: formatCardNumber(value?.cardNumber || ""),
    shebaNumber: String(value?.shebaNumber || "").replace(/^IR/i, ""),
    accountNumber: String(value?.accountNumber || "").trim(),
    amount: value?.amount == null || value?.amount === "" ? "" : String(value.amount),
    ownerFirstName: String(value?.ownerFirstName || "").trim(),
    ownerLastName: String(value?.ownerLastName || "").trim(),
  })) : [];
  return { cards, shebas, account, destinations, accountNumber: account.number, ownerName: bank.ownerName || "", description: bank.description || "" };
}

function mapSettings(publicData) {
  const products = publicData?.products || {};
  const market = publicData?.market || {};
  const system = publicData?.system || {};
  return mergeSettings({
    products: Object.fromEntries(PRODUCTS.map(p => [p.key, products[p.key] || {}])),
    market: {
      closeStart: market.closeStart ?? "00:00", closeEnd: market.closeEnd ?? "11:00",
      buyEnabled: market.buyEnabled ?? true, sellEnabled: market.sellEnabled ?? true,
      emergencyStop: market.emergencyStop ?? false
    },
    priceLockMinutes: Number(system.priceLockMinutes ?? 5),
    sellValidityDays: Number(system.sellValidityDays ?? 3),
    receiptDeadlineMinutes: Number(system.receiptDeadlineMinutes ?? 30),
    sellAddress: system.sellAddress ?? "",
    highWeightThreshold: Number(system.highWeightThreshold ?? DEFAULT_SETTINGS.highWeightThreshold),
    liveAnalysisEnabled: system.liveAnalysisEnabled ?? true,
    lastPriceUpdate: system.lastPriceUpdate ?? null ,
    support: {

  landline: system.support?.landline ?? "",

  mobile: system.support?.mobile ?? "",

  whatsapp: system.support?.whatsapp ?? "",

  telegram: system.support?.telegram ?? "",

  instagram: system.support?.instagram ?? "",
  address: system.support?.address ?? "",
}
  });
}

async function publicSettings() {
  const { data, error } = await supabase.rpc("get_public_settings");
  if (error) throw error;
  return data?.ok === false ? null : data;
}

async function adminState() {
  const [pub, productsRes, historiesRes, marketRes, systemRes, ordersRes, orderHistoriesRes, logRes] = await Promise.all([
    publicSettings(),
    supabase.from("products").select("*").order("key"),
    supabase.from("price_history").select("*").order("created_at", { ascending: false }),
    supabase.from("market_settings").select("*").order("id", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("system_settings").select("*").order("id", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("orders").select("*").order("Created_at", { ascending: false }),
    supabase.from("order_history").select("*").order("created_at", { ascending: true }),
    supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(300)
  ]);
  for (const r of [productsRes,historiesRes,marketRes,systemRes,ordersRes,orderHistoriesRes,logRes]) if (r.error) throw r.error;
  const products = productsRes.data || [];
  const ph = historiesRes.data || [];
  const m = marketRes.data || {};
  const sys = systemRes.data || {};
  const settings = mergeSettings({
    products: Object.fromEntries(
  PRODUCTS.map(p => [
    p.key,
    mapProduct(
      products.find(r => String(r.key) === String(p.key)) || {},
      ph.filter(h => String(h.product_key) === String(p.key))
    )
  ])
),
    market: { closeStart:m.close_start ?? "00:00", closeEnd:m.close_end ?? "11:00", buyEnabled:m.buy_enabled ?? true, sellEnabled:m.sell_enabled ?? true, emergencyStop:m.emergency_stop ?? false },
    priceLockMinutes: Number(sys.price_lock_minutes ?? 5), sellValidityDays: Number(sys.sell_validity_days ?? 3),
    receiptDeadlineMinutes: Number(sys.receipt_deadline_minutes ?? 30),
    highWeightThreshold: Number(sys.high_weight_threshold ?? 10),
    bank: { cardNumber:sys.bank_card_number || "", accountNumber:sys.bank_account_number || "", sheba:sys.bank_sheba || "", ownerName:sys.bank_owner_name || "" },
    sellAddress: sys.sell_address || "",
lastPriceUpdate: sys.last_price_update || null,
nextOrderSeq: Number(sys.next_order_seq ?? 1058),
liveAnalysisEnabled: sys.live_analysis_enabled ?? true,
support: {
  landline: sys.support_landline || "",
  mobile: sys.support_mobile || "",
  whatsapp: sys.support_whatsapp || "",
  telegram: sys.support_telegram || "",
  instagram: sys.support_instagram || "",
  address: sys.support_address || "",
}
  });
  const orders = await Promise.all((ordersRes.data || []).map(async (r) => {
  const order = mapOrder(r, orderHistoriesRes.data || [], settings.receiptDeadlineMinutes);
  if (order) {
    order.requiresPaymentApproval = order.type === "buy" && order.weight > settings.highWeightThreshold;
  }
  if (order?.receiptPath) {
    try {
      const { data: signed, error: signedError } = await supabase.storage
        .from("receipts")
        .createSignedUrl(order.receiptPath, 3600);

      if (!signedError && signed?.signedUrl) {
        order.receiptImage = signed.signedUrl;
      }
    } catch (e) {
      console.error("Receipt preview URL error:", e);
    }
  }
  return order;
}));
  const log = (logRes.data || []).map(x => ({ time:x.created_at, action:x.action, detail:x.detail }));
  return { settings, orders, log };
}

const api = {
  async getState() {
    const data = await publicSettings();
    return { settings: mapSettings(data), orders: [], log: [] };
  },
  async getAdminState() { return adminState(); },
  isMarketOpen(settings, mode) {
    const closed = isWithinClosedWindow(settings.market.closeStart, settings.market.closeEnd);
    const enabled = mode === "buy" ? settings.market.buyEnabled : settings.market.sellEnabled;
    return enabled && !closed && !settings.market.emergencyStop;
  },
  async createQuote(purityKey, mode) {
    const { data, error } = await supabase.rpc("create_quote", { p_purity_key: purityKey, p_mode: mode });
    if (error) return { ok:false, reason:error.message || "خطا در دریافت قیمت" };
    if (!data?.ok) return data || { ok:false, reason:"دریافت قیمت ناموفق بود" };
    return data;
  },
  async submitOrder(quote, weight, customer) {
    const { data, error } = await supabase.rpc("submit_order", {
  p_quote: quote,
  p_weight: Number(weight),
  p_first_name: customer.firstName,
p_last_name: customer.lastName,
p_phone: customer.phone,
p_address: customer.address,
p_province: customer.province,
p_city: customer.city,
p_postal_code: customer.postalCode,
});
    if (error) return { ok:false, reason:error.message || "ثبت سفارش ناموفق بود" };
    if (!data?.ok) return data || {ok:false, reason:"ثبت سفارش ناموفق بود"};
    const row = data.order || data;
    const pub = await publicSettings().catch(()=>null);
    const pubSettings = mapSettings(pub || {});
    const order = mapOrder(row, [], pubSettings.receiptDeadlineMinutes);
    const trackedOrder = await api.findOrder(order.id, customer.phone).catch(() => null);
    const finalOrder = trackedOrder || order;
    return { ok:true, order: finalOrder, orders:[], settings:pubSettings };
  },
  async attachReceipt(order, file, onProgress) {
  try {
    const fd = new FormData();

    fd.append("orderNumber", order.id);
    fd.append("phone", order.phone);
    fd.append("file", file);

    if (onProgress) onProgress(0);

    const { data, error: invokeError } = await supabase.functions.invoke("upload-receipt", {
      body: fd,
    });

    const response = invokeError?.context || null;
    const responseStatus = response?.status || 0;

    if (invokeError || data?.ok === false) {
      const reasonMap = {
        file_too_large: "حجم فایل از حد مجاز سرور بیشتر است",
        invalid_file_type: "نوع فایل پشتیبانی نمی‌شود",
        invalid_input: "اطلاعات فایل یا سفارش ناقص است",
        order_not_found: "سفارش پیدا نشد",
        receipt_not_allowed: "ارسال رسید برای این سفارش مجاز نیست",
        order_closed: "این سفارش بسته شده است",
        order_expired: "مهلت ارسال فیش به پایان رسیده و سفارش منقضی شده است.",
        price_changed: "نرخ خرید تغییر کرده و سفارش قبل از ارسال فیش منقضی شده است.",
        storage_upload_error: "ذخیره فایل در فضای رسیدها با خطای سرور مواجه شد",
        receipt_update_error: "فایل ذخیره شد اما ثبت رسید روی سفارش ناموفق بود",
        order_lookup_error: "بررسی سفارش در سرور ناموفق بود",
        server_configuration_error: "پیکربندی سرور ناقص است",
        method_not_allowed: "روش ارسال درخواست مجاز نیست",
      };

      const serverReason = data?.reason || "";
      const reasonText =
        reasonMap[serverReason] ||
        serverReason ||
        `پاسخ نامعتبر از سرور (HTTP ${responseStatus || "نامشخص"})`;

      console.error("Receipt upload failed:", {
        status: responseStatus,
        reason: serverReason,
        data,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || "نامشخص",
      });

      return {
        ok: false,
        reason: [
          "ارسال رسید ناموفق بود",
          `فایل: ${file.name || "بدون نام"}`,
          `حجم: ${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          `نوع: ${file.type || "نامشخص"}`,
          `مرحله: ${response ? "پاسخ سرور دریافت شد" : "قبل از دریافت پاسخ از سرور"}`,
          `HTTP: ${responseStatus || "نامشخص"}`,
          `علت: ${reasonText}`,
        ].join("\n"),
      };
    }

    if (onProgress) onProgress(100);

    return {
      ok: true,
      order: {
        ...order,
        status:
          data?.status ||
          "در انتظار تأیید پرداخت",
        receiptPath:
          data?.receiptPath ||
          order.receiptPath ||
          null,
        receiptDeadlineAt:
          data?.receiptDeadlineAt ||
          order.receiptDeadlineAt ||
          null,
      },
      orders: [],
    };
  } catch (e) {
    const errorName = e?.name || "UnknownError";
    const errorMessage = e?.message || "بدون پیام";
    const onlineState =
      typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
        ? (navigator.onLine ? "آنلاین" : "آفلاین")
        : "نامشخص";

    const networkReason =
      errorName === "AbortError"
        ? "ارسال توسط مرورگر متوقف شد یا زمان انتظار تمام شد"
        : errorMessage === "Load failed"
          ? "مرورگر قبل از دریافت پاسخ از سرور، اتصال درخواست را قطع کرد"
          : "خطای شبکه یا مرورگر هنگام ارسال درخواست";

    console.error("Receipt upload error:", {
      errorName,
      errorMessage,
      onlineState,
      fileName: file?.name,
      fileSize: file?.size,
      fileType: file?.type,
    });

    return {
      ok: false,
      reason: [
        "ارسال رسید ناموفق بود",
        `فایل: ${file?.name || "بدون نام"}`,
        `حجم: ${file?.size ? (file.size / (1024 * 1024)).toFixed(2) : "0.00"} MB`,
        `نوع: ${file?.type || "نامشخص"}`,
        "مرحله: قبل از دریافت پاسخ از سرور",
        `وضعیت اتصال: ${onlineState}`,
        `کد خطا: ${errorName}`,
        `خطای مرورگر: ${errorMessage}`,
        `تشخیص: ${networkReason}`,
      ].join("\n"),
    };
  }
},
  
  async findOrder(code, phone) {
  const normalizedCode = String(code || "").trim();
  const normalizedPhone = String(phone || "")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .trim();

  const { data, error } = await supabase.rpc("find_order", {
    p_order_number: normalizedCode,
    p_phone: normalizedPhone
  });

  console.log("Meead find_order:", {
    code: normalizedCode,
    phone: normalizedPhone,
    data,
    error
  });

  if (error) {
    throw new Error(error.message || "خطا در پیگیری سفارش");
  }

  if (!data?.ok || !data?.order) {
  throw new Error(
    data?.reason ||
    data?.message ||
    "find_order پاسخ نامعتبر برگرداند: " + JSON.stringify(data)
  );
}

  const o = data.order;

  return {
    id: o.order_number || normalizedCode,
    dbId: Number(o.id),
    type: o.type,
    purity: o.purity,
    weight: Number(o.weight),
    pricePerGram: Number(o.price_per_gram ?? 0),
    total: o.total == null ? null : Number(o.total),
    approxTotal: o.approx_total == null ? null : Number(o.approx_total),
    name: o.name,
    firstName: o.first_name || "",
    lastName: o.last_name || "",
    phone: o.phone,
    address: o.address || "",
    createdAt: o.created_at,
    lockExpiresAt: o.lock_expires_at,
    receiptDeadlineAt: o.receipt_deadline_at,
    sellValidUntil: o.sell_valid_until,
    bankSnapshot: o.bank_snapshot || null,
    receiptPath: o.receipt_url || null,
    receiptImage: null,
    status: o.status,
    adminNote: o.admin_note || "",
    finalWeight: o.final_weight == null ? null : Number(o.final_weight),
    finalPricePerGram: o.final_price_per_gram == null ? null : Number(o.final_price_per_gram),
    finalTotal: o.final_total == null ? null : Number(o.final_total),
    history: (Array.isArray(o.history) ? o.history : []).map(h => ({
      status: h.status,
      time: h.created_at || h.time
    }))
  };
},
  async login(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data?.session) {
      return {
        ok: false,
        reason: error?.message || "ورود ناموفق بود",
      };
    }

    // اطمینان از اینکه session جدید واقعاً روی کلاینت ثبت شده است
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !sessionData?.session) {
      return {
        ok: false,
        reason: sessionError?.message || "نشست کاربری ایجاد نشد",
      };
    }

    const { data: admin, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError) {
      console.error("Admin check failed:", adminError);
      return {
        ok: false,
        reason: adminError.message || "خطا در بررسی دسترسی مدیر",
      };
    }

    if (admin !== true) {
      await supabase.auth.signOut();

      return {
        ok: false,
        reason: "این حساب دسترسی مدیریت ندارد",
      };
    }

    return { ok: true };
  } catch (error) {
    console.error("Admin login error:", error);

    return {
      ok: false,
      reason: error?.message || "خطا در ورود به پنل مدیریت",
    };
  }
},
  async logout() { await supabase.auth.signOut(); },
  async updatePrices(productsForm) {
    const toBoolean = (value) =>
      value === true || value === "true" || value === 1 || value === "1";

    const productPayload = Object.fromEntries(
      PRODUCTS.map((p) => {
        const v = productsForm[p.key] || {};
        return [
          p.key,
          {
            buyPrice: Number(v.buyPrice),
            sellPrice: Number(v.sellPrice),
            minWeight: Number(v.minWeight),
            maxWeight: Number(v.maxWeight),
            buyActive: toBoolean(v.buyActive),
            sellActive: toBoolean(v.sellActive),
          },
        ];
      })
    );

    const { data, error } = await supabase.rpc("save_product_settings", {
      p_products: productPayload,
    });

    if (error || !data?.ok) {
      throw error || new Error(
        data?.reason || "ذخیره تنظیمات قیمت ناموفق بود"
      );
    }

    return adminState();
  },
   async updateMarket(marketPatch) {
    const { data, error } = await supabase.rpc("update_market_settings", {
      p_close_start: marketPatch.closeStart,
      p_close_end: marketPatch.closeEnd,
      p_buy_enabled: !!marketPatch.buyEnabled,
      p_sell_enabled: !!marketPatch.sellEnabled,
      p_emergency_stop: !!marketPatch.emergencyStop
    });

    if (error) throw error;

    if (!data?.ok) {
      throw new Error(data?.reason || "ذخیره تنظیمات بازار ناموفق بود");
    }

    return mergeSettings({
      market: {
        closeStart: data.closeStart,
        closeEnd: data.closeEnd,
        buyEnabled: data.buyEnabled,
        sellEnabled: data.sellEnabled,
        emergencyStop: data.emergencyStop,
      },
    });
  },

  async setEmergencyStop(flag) {
    const s = (await adminState()).settings.market;
    const { error } = await supabase.rpc("update_market_settings", {
      p_close_start: s.closeStart,
      p_close_end: s.closeEnd,
      p_buy_enabled: s.buyEnabled,
      p_sell_enabled: s.sellEnabled,
      p_emergency_stop: !!flag
    });

    if (error) throw error;
    return (await adminState()).settings;
  },
  async updateHighWeightThreshold(threshold) {
    const { data, error } = await supabase.rpc("update_high_weight_threshold", {
      p_threshold: Number(threshold),
    });
    if (error) throw error;
    if (!data?.ok) throw new Error(data?.reason || "ذخیره حد آستانه وزن ناموفق بود");
    return Number(data.highWeightThreshold ?? threshold);
  },
  async updateReceiptDeadlineMinutes(minutes) {
    const { data, error } = await supabase.rpc("update_receipt_deadline_minutes", {
      p_minutes: Number(minutes),
    });
    if (error) throw error;
    if (!data?.ok) throw new Error(data?.reason || "ذخیره مهلت ارسال فیش ناموفق بود");
    return Number(data.receiptDeadlineMinutes ?? minutes);
  },

  async updateSystemSettings(patch) {
  const current = (await adminState()).settings;

  const b = {
    ...current.bank,
    ...(patch.bank || {}),
  };

  const s = {
    ...current.support,
    ...(patch.support || {}),
  };

  const { data, error } = await supabase.rpc("update_system_settings", {
    p_price_lock_minutes: Number(
      patch.priceLockMinutes ?? current.priceLockMinutes
    ),
    p_sell_validity_days: Number(
      patch.sellValidityDays ?? current.sellValidityDays
    ),
    p_sell_address: patch.sellAddress ?? current.sellAddress ?? "",
    p_bank_card_number: b.cardNumber || "",
    p_bank_account_number: b.accountNumber || "",
    p_bank_sheba: b.sheba || "",
    p_bank_owner_name: b.ownerName || "",

    p_support_landline: s.landline || "",
    p_support_mobile: s.mobile || "",
    p_support_whatsapp: s.whatsapp || "",
    p_support_telegram: s.telegram || "",
    p_support_instagram: s.instagram || "",
    p_live_metals_enabled: patch.liveMetalsEnabled ?? current.liveMetalsEnabled ?? true,
    p_live_crypto_enabled: patch.liveCryptoEnabled ?? current.liveCryptoEnabled ?? true,
    p_live_iran_enabled: patch.liveIranEnabled ?? current.liveIranEnabled ?? true,
    p_live_chart_enabled: patch.liveChartEnabled ?? current.liveChartEnabled ?? true,
  });

  if (error) throw error;

  if (!data?.ok) {
    throw new Error(
      data?.reason || "ذخیره تنظیمات ناموفق بود"
    );
  }

  return (await adminState()).settings;
},
  async updateSupportSettings(support) {
    const { data, error } = await supabase.rpc("update_support_settings", {
      p_support_landline: support.landline || "",
      p_support_mobile: support.mobile || "",
      p_support_whatsapp: support.whatsapp || "",
      p_support_telegram: support.telegram || "",
      p_support_instagram: support.instagram || "",
      p_support_address: support.address || "",
    });
    if (error) throw error;
    if (!data?.ok) throw new Error(data?.reason || "ذخیره اطلاعات پشتیبانی ناموفق بود");
    return (await adminState()).settings;
  },
  async updateAnalysisVisibility(enabled) {
    const { data, error } = await supabase.rpc("update_analysis_visibility", { p_enabled: !!enabled });
    if (error) throw error;
    if (!data?.ok) throw new Error(data?.reason || "ذخیره وضعیت تحلیل ناموفق بود");
    return !!data.liveAnalysisEnabled;
  },
  async resolveOrderId(orderOrId) {
    if (orderOrId && typeof orderOrId === "object" && orderOrId.dbId) return Number(orderOrId.dbId);
    const st = await adminState();
    const found = st.orders.find(o => String(o.id) === String(orderOrId));
    if (!found) throw new Error("سفارش پیدا نشد");
    return Number(found.dbId);
  },
  async updateOrderStatus(order, status) {
    const dbId = await this.resolveOrderId(order);
    const {data,error}=await supabase.rpc("update_order_status", {p_order_id:dbId,p_status:status});
    if(error || !data?.ok) throw error || new Error(data?.reason || "خطا"); return (await adminState()).orders;
  },
  async approveHighWeightOrder(order, payment) {
    const dbId = await this.resolveOrderId(order);
    const { data, error } = await supabase.rpc("approve_high_weight_order", {
      p_order_id: dbId,
      p_payment: {
        destinations: payment.destinations.map(v => ({ cardNumber: String(v.cardNumber || "").replace(/\D/g, "").slice(0, 16), shebaNumber: String(v.shebaNumber || "").replace(/^IR/i, "").replace(/\D/g, "").trim(), accountNumber: String(v.accountNumber || "").trim(), amount: Number(String(v.amount || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[^0-9]/g, "")) || 0, ownerFirstName: String(v.ownerFirstName || "").trim(), ownerLastName: String(v.ownerLastName || "").trim() })).filter(v => v.cardNumber || v.shebaNumber || v.accountNumber),
        cards: [],
        shebas: [],
        account: {},
        accountNumber: "",
        ownerName: "",
        description: String(payment.description || "").trim(),
      },
    });
    if (error || !data?.ok) throw error || new Error(data?.reason || "تأیید سفارش ناموفق بود");
    return (await adminState()).orders;
  },
  async saveHighWeightPayment(order, payment) {
    const dbId = await this.resolveOrderId(order);
    const { data, error } = await supabase.rpc("set_high_weight_payment_info", {
      p_order_id: dbId,
      p_payment: {
        destinations: payment.destinations.map(v => ({ cardNumber: String(v.cardNumber || "").replace(/\D/g, "").slice(0, 16), shebaNumber: String(v.shebaNumber || "").replace(/^IR/i, "").replace(/\D/g, "").trim(), accountNumber: String(v.accountNumber || "").trim(), amount: Number(String(v.amount || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[^0-9]/g, "")) || 0, ownerFirstName: String(v.ownerFirstName || "").trim(), ownerLastName: String(v.ownerLastName || "").trim() })).filter(v => v.cardNumber || v.shebaNumber || v.accountNumber),
        cards: [],
        shebas: [],
        account: {},
        accountNumber: "",
        ownerName: "",
        description: String(payment.description || "").trim(),
      },
    });
    if (error || !data?.ok) throw error || new Error(data?.reason || "ثبت اطلاعات پرداخت ناموفق بود");
    return (await adminState()).orders;
  },
  async deleteOrder(order) {
    const dbId = await this.resolveOrderId(order);

    const { data, error } = await supabase.rpc("delete_order", {
      p_order_id: dbId,
    });

    if (error || !data?.ok) {
      throw error || new Error(data?.reason || "حذف سفارش ناموفق بود");
    }

    return (await adminState()).orders;
  },
  async recordFinalWeight(order, finalWeight) {
    const dbId = await this.resolveOrderId(order);
    const {data,error}=await supabase.rpc("record_final_weight", {p_order_id:dbId,p_final_weight:Number(finalWeight)});
    if(error || !data?.ok) throw error || new Error(data?.reason || "خطا"); return (await adminState()).orders;
  },
  async finalizeSellAmount(order, price) {
    const dbId = await this.resolveOrderId(order);
    const {data,error}=await supabase.rpc("finalize_sell_amount", {p_order_id:dbId,p_final_price_per_gram:Number(price)});
    if(error || !data?.ok) throw error || new Error(data?.reason || "خطا"); return (await adminState()).orders;
  },
  async setOrderNote(order, note) {
    const dbId = await this.resolveOrderId(order);
    const {error}=await supabase.from("orders").update({admin_note:note}).eq("id",dbId);
    if(error) throw error; return (await adminState()).orders;
  },
  async exportBackup() {
    return {...await adminState(), exportedAt:new Date().toISOString()};
  },
  async restoreBackup(data) {
    if (!data?.settings || !data?.orders) throw new Error("نسخه پشتیبان نامعتبر است");
    throw new Error("بازیابی مستقیم نسخه قدیمی در نسخه سروری غیرفعال است؛ برای جلوگیری از خراب شدن دیتابیس باید مهاجرت کنترل‌شده انجام شود.");
  },
};

/* --------------------------------- Icons --------------------------------- */

function TrendArrow({ up, size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ transform: up ? "none" : "scaleY(-1)" }}>
      <path d="M4 17L10 11L14 15L20 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 7H20V13" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrandMark({ size = 60 }) {
  return (
    <svg width={size} height={size * 0.95} viewBox="0 0 100 96" fill="none" aria-label="MEEAD ACCESSORIES">
      <defs>
        <linearGradient id="ma-gold" x1="0" y1="0" x2="100" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F3E2B0" />
          <stop offset="0.5" stopColor="#D8B76A" />
          <stop offset="1" stopColor="#9C7A34" />
        </linearGradient>
      </defs>
      <path d="M50 4 L68 22 L50 33 L32 22 Z" fill="url(#ma-gold)" />
      <path d="M32 22 L50 33 L43 47 Z" fill="url(#ma-gold)" opacity="0.85" />
      <path d="M68 22 L50 33 L57 47 Z" fill="url(#ma-gold)" opacity="0.85" />
      <text x="50" y="76" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontWeight="700" fontSize="30" fill="url(#ma-gold)" letterSpacing="-1">MA</text>
      <line x1="16" y1="86" x2="84" y2="86" stroke="url(#ma-gold)" strokeWidth="1.4" />
    </svg>
  );
}

function BarIcon({ tone }) {
  const isGold = tone === "gold";
  const id = isGold ? "bar-gold" : "bar-silver";
  return (
    <svg width={38} height={30} viewBox="0 0 60 46" fill="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="60" y2="46" gradientUnits="userSpaceOnUse">
          {isGold ? (
            <>
              <stop offset="0" stopColor="#F5E3AE" />
              <stop offset="0.5" stopColor="#D8B76A" />
              <stop offset="1" stopColor="#9C7A34" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#EEF1F3" />
              <stop offset="0.5" stopColor="#C3CAD1" />
              <stop offset="1" stopColor="#8A939D" />
            </>
          )}
        </linearGradient>
      </defs>
      <path d="M10 36 L4 14 H50 L56 36 Z" fill={`url(#${id})`} stroke={isGold ? "#9C7A34" : "#8A939D"} strokeWidth="1" />
      <path d="M4 14 H50 L44 8 H10 Z" fill={`url(#${id})`} opacity="0.7" />
      <path d="M50 14 L56 36 L60 30 L54 10 Z" fill={`url(#${id})`} opacity="0.55" />
    </svg>
  );
}
function Support({ onBack, settings }) {
  const support = settings.support || {};

  const itemStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#000",
    textDecoration: "none",
  };

  const textStyle = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "8px",
    color: "#000",
  };

  const labelStyle = {
    color: "#000",
    fontWeight: 600,
  };

  const valueStyle = {
    color: "#000",
  };

  return (
    <div className="panel">
      <button className="back-link" onClick={onBack}>
        <ChevronRight size={16} /> بازگشت
      </button>

      <h2 className="panel-title" style={{ color: "#000" }}>
        پشتیبانی
      </h2>

      <div
        className="support-list"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >

        <a
          className="support-item"
          style={itemStyle}
          href={`tel:${support.landline}`}
        >
          <Phone size={20} />
          <div style={textStyle}>
            <strong style={labelStyle}>تلفن ثابت</strong>
            <span style={valueStyle}>
              {support.landline || "ثبت نشده"}
            </span>
          </div>
        </a>

        <a
          className="support-item"
          style={itemStyle}
          href={`tel:${support.mobile}`}
        >
          <PhoneCall size={20} />
          <div style={textStyle}>
            <strong style={labelStyle}>تلفن همراه</strong>
            <span style={valueStyle}>
              {support.mobile || "ثبت نشده"}
            </span>
          </div>
        </a>

        <a
          className="support-item"
          style={itemStyle}
          href={`https://wa.me/${support.whatsapp}`}
        >
          <div className="social-icon whatsapp">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M20.52 3.48A11.8 11.8 0 0 0 12.08 0C5.55 0 .23 5.32.23 11.85c0 2.09.55 4.13 1.59 5.93L.13 24l6.36-1.67a11.8 11.8 0 0 0 5.58 1.42h.01c6.53 0 11.85-5.32 11.85-11.85 0-3.17-1.23-6.15-3.41-8.42ZM12.08 21.7h-.01a9.8 9.8 0 0 1-4.99-1.36l-.36-.21-3.77.99 1.01-3.67-.23-.38a9.8 9.8 0 1 1 8.35 4.63Zm5.37-7.35c-.29-.15-1.72-.85-1.99-.95-.27-.1-.46-.15-.65.15-.19.29-.75.95-.92 1.14-.17.19-.34.22-.63.07-.29-.15-1.23-.45-2.35-1.43-.87-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.43-.51.15-.17.19-.29.29-.49.1-.19.05-.37-.02-.52-.07-.15-.65-1.57-.89-2.15-.23-.56-.47-.48-.65-.49h-.56c-.19 0-.5.07-.76.37-.26.29-1 1-1 2.43s1.03 2.82 1.17 3.01c.15.19 2.03 3.1 4.92 4.35.69.3 1.23.49 1.65.63.69.22 1.32.19 1.82.12.55-.08 1.72-.7 1.96-1.37.24-.67.24-1.24.17-1.37-.07-.12-.26-.19-.55-.34Z" />
            </svg>
          </div>

          <div style={textStyle}>
            <strong style={labelStyle}>واتساپ</strong>
            <span style={valueStyle}>
              {support.whatsapp || "ثبت نشده"}
            </span>
          </div>
        </a>

        <a
          className="support-item"
          style={itemStyle}
          href={`https://t.me/${support.telegram}`}
        >
          <div className="social-icon telegram">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M21.6 3.2 2.9 10.4c-1.28.5-1.27 1.2-.23 1.51l4.8 1.5 1.84 5.64c.23.64.12.9.79.9.52 0 .75-.24 1.02-.53l2.34-2.27 4.86 3.58c.89.49 1.53.24 1.75-.83l3.13-14.76c.33-1.32-.5-1.92-1.6-1.39ZM8.2 13.1l9.46-5.97c.47-.28.9-.13.55.17l-7.66 6.92-.3 3.23-1.02-3.15-1.03-.32Z" />
            </svg>
          </div>

          <div style={textStyle}>
            <strong style={labelStyle}>تلگرام</strong>
            <span style={valueStyle}>
              {support.telegram || "ثبت نشده"}
            </span>
          </div>
        </a>

        <a
          className="support-item"
          style={itemStyle}
          href={`https://instagram.com/${support.instagram}`}
        >
          <div className="social-icon instagram">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle
                cx="17.5"
                cy="6.5"
                r="1"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </div>

          <div style={textStyle}>
            <strong style={labelStyle}>اینستاگرام</strong>
            <span style={valueStyle}>
              {support.instagram || "ثبت نشده"}
            </span>
          </div>
        </a>

        <div
          className="support-item"
          style={{
            ...itemStyle,
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            gap: "10px",
            padding: "14px 16px",
            border: "1px solid var(--border-color, rgba(127,127,127,0.22))",
            borderRadius: "12px",
            background: "var(--surface-secondary, rgba(127,127,127,0.07))",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <MapPin size={20} />
            <strong style={labelStyle}>آدرس</strong>
          </div>
          <div style={{ ...textStyle, width: "100%" }}>
            <span style={{ ...valueStyle, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {support.address || "ثبت نشده"}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
/* ---------------------------------- App ----------------------------------- */

export default function App() {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [orders, setOrders] = useState([]);
  const [log, setLog] = useState([]);
  const [view, setView] = useState("home");
  const [quote, setQuote] = useState(null); // {purityKey, mode, pricePerGram, expiresAt}
  const [weight, setWeight] = useState("");
  const [customer, setCustomer] = useState({
  firstName: "",
  lastName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
});
  const [lastOrder, setLastOrder] = useState(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPw, setAdminPw] = useState("");
  const [adminError, setAdminError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(Date.now());
  const [showPwaPrompt, setShowPwaPrompt] = useState(false);

  // Analytics is deliberately fire-and-forget: a failure here must never
  // block storefront loading or affect orders, prices, market state or auth.
  useEffect(() => {
    trackSiteVisit(supabase);
  }, []);

  useEffect(() => {
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone) return;

  const dismissed =
    localStorage.getItem("meead-pwa-install-dismissed") === "1";

  if (dismissed) return;

  const timer = setTimeout(() => {
    setShowPwaPrompt(true);
  }, 900);

  return () => clearTimeout(timer);
}, []);
const [uploadingReceiptId, setUploadingReceiptId] = useState(null);
const [receiptUploadStatus, setReceiptUploadStatus] = useState("idle");
  const [receiptUploadProgress, setReceiptUploadProgress] = useState(0);
  const load = useCallback(async () => {
    const state = await api.getState();
    setSettings(state.settings);
    if (isAdmin) {
      const admin = await api.getAdminState();
      setSettings(admin.settings); setOrders(admin.orders); setLog(admin.log);
    } else { setOrders([]); setLog([]); }
  }, [isAdmin]);

  const retryLoad = useCallback(async () => {
    setLoadError("");
    setReady(false);
    try {
      await load();
      setReady(true);
    } catch (error) {
      console.error("Initial app load failed:", error);
      setLoadError("ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.");
      setReady(true);
    }
  }, [load]);

  useEffect(() => {
    retryLoad();
  }, [retryLoad]);

  // Lightweight polling to approximate live price/order updates without a real backend push.
  // Swap this for a websocket/SSE subscription once a real backend exists.
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        await load();
        if (loadError) setLoadError("");
      } catch (error) {
        console.error("Background refresh failed:", error);
      }
    }, 20000);
    return () => clearInterval(t);
  }, [load, loadError]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const closedByHours = isWithinClosedWindow(settings.market.closeStart, settings.market.closeEnd, new Date(now));
  const marketBuyOpen = api.isMarketOpen(settings, "buy");
  const marketSellOpen = api.isMarketOpen(settings, "sell");

  const startQuote = async (purityKey, mode) => {
  if (!api.isMarketOpen(settings, mode)) {
    if (settings.market.emergencyStop) {
      setToast("معاملات به‌طور موقت متوقف شده است.");
    } else if (
      isWithinClosedWindow(
        settings.market.closeStart,
        settings.market.closeEnd,
        new Date(now)
      )
    ) {
      setToast(
        `بازار بسته است. ${mode === "buy" ? "خرید" : "فروش"} در ساعات فعالیت بازار امکان‌پذیر است.`
      );
    } else {
      setToast(
        `${mode === "buy" ? "خرید" : "فروش"} در حال حاضر فعال نیست.`
      );
    }
    return;
  }

      const product = settings.products[purityKey];

  if (mode === "buy" && !product?.buyActive) {
    setToast("خرید در حال حاضر فعال نیست.");
    return;
  }

  if (mode === "sell" && !product?.sellActive) {
    setToast("فروش در حال حاضر فعال نیست.");
    return;
  }

  
    const res = await api.createQuote(purityKey, mode);

  if (!res.ok) {
  const message =
    res.reason === "buy disabled"
      ? "خرید در حال حاضر فعال نیست."
      : res.reason === "sell disabled"
      ? "فروش در حال حاضر فعال نیست."
      : res.reason;

  return setToast(message);
}

  setQuote(res.quote);
  setWeight("");
  setCustomer({
  firstName: "",
  lastName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
});
  setView("order");
};

  const refreshQuote = async () => {
    if (!quote) return;
    const res = await api.createQuote(quote.purityKey, quote.mode);
    if (!res.ok) return setToast(res.reason);
    setQuote(res.quote);
  };

  const quoteExpired = quote ? now >= quote.expiresAt : false;
  const total = quote ? Math.round((Number(weight) || 0) * quote.pricePerGram) : 0;
  const product = quote ? settings.products[quote.purityKey] : null;
  const productTitle = quote ? PRODUCTS.find((p) => p.key === quote.purityKey)?.title : "";
  const weightOutOfRange = quote && product && weight && (Number(weight) < product.minWeight || Number(weight) > product.maxWeight);
  const canContinue =
  quote &&
  !quoteExpired &&
  !weightOutOfRange &&
  Number(weight) > 0 &&
  customer.firstName.trim() &&
  customer.lastName.trim() &&
  customer.phone.trim() &&
  (
    quote.mode === "sell" ||
    (
      customer.province &&
      customer.city &&
      customer.address.trim() &&
      /^\d{10}$/.test(customer.postalCode)
    )
  );
  const goToSummary = () => {
  if (!customer.firstName.trim()) {
    setToast("لطفاً نام را وارد کنید.");
    return;
  }

  if (!customer.lastName.trim()) {
    setToast("لطفاً نام خانوادگی را وارد کنید.");
    return;
  }

  if (!/^09\d{9}$/.test(customer.phone.trim())) {
    setToast("لطفاً شماره موبایل معتبر ۱۱ رقمی وارد کنید.");
    return;
  }

  if (quote.mode === "buy") {
  if (!customer.province) {
    setToast("لطفاً استان را انتخاب کنید.");
    return;
  }

  if (!customer.city) {
    setToast("لطفاً شهر را انتخاب کنید.");
    return;
  }

  if (!customer.address.trim()) {
    setToast("لطفاً آدرس کامل را وارد کنید.");
    return;
  }

  if (!/^\d{10}$/.test(customer.postalCode)) {
    setToast("لطفاً کد پستی ۱۰ رقمی را وارد کنید.");
    return;
  }
}

  if (!canContinue) return;

  setView("order-summary");
};

  const submitOrder = async () => {
  const expiresAtMs = quote ? new Date(quote.expiresAt).getTime() : 0;

  if (!quote || !Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) {
    setNow(Date.now());
    setToast("اعتبار قیمت تمام شده است. لطفاً قیمت جدید دریافت کنید.");
    return;
  }

  const res = await api.submitOrder(quote, weight, customer);

  if (!res.ok) {
    if (res.code === "quote_expired" || res.reason === "quote_expired") {
      setNow(Date.now());
      setToast("اعتبار قیمت تمام شده است. لطفاً قیمت جدید دریافت کنید.");
      return;
    }

    return setToast(res.reason);
  }

  setLastOrder(res.order);
  const pub = await api.getState();
  setSettings(pub.settings);
  if (res.order.type === "buy" && res.order.weight > settings.highWeightThreshold) {
    setView("buy-awaiting-approval");
  } else {
    setView(res.order.type === "buy" ? "buy-payment" : "sell-submitted");
  }
};


    
  const attachReceipt = async (order, file) => {
  if (!file) return null;

  if (file.size > 5 * 1024 * 1024) {
    setUploadingReceiptId(order.id);
    setReceiptUploadStatus("error");
    setReceiptUploadProgress(0);
    setToast("حجم فایل نباید بیشتر از ۵ مگابایت باشد");

    setTimeout(() => {
      setUploadingReceiptId((id) =>
        id === order.id ? null : id
      );
      setReceiptUploadStatus("idle");
      setReceiptUploadProgress(0);
    }, 2500);

    return null;
  }

  // اول وضعیت آپلود را نمایش می‌دهیم
  setUploadingReceiptId(order.id);
  setReceiptUploadStatus("uploading");
  setReceiptUploadProgress(5);
  setToast("در حال ارسال رسید… لطفاً صفحه را نبندید.");

  // فرصت می‌دهیم React صفحه را رندر کند
  await new Promise((resolve) =>
    requestAnimationFrame(() => resolve())
  );

  let progressTimer = null;

  try {
    // پیشرفت نمایشی تا 90٪
    progressTimer = setInterval(() => {
      setReceiptUploadProgress((current) => {
        if (current >= 90) return current;

        const next =
          current + Math.floor(Math.random() * 3) + 1;

        return Math.min(next, 90);
      });
    }, 250);

    // شروع آپلود واقعی
    const res = await api.attachReceipt(order, file);

    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }

    if (!res.ok) {
      setReceiptUploadStatus("error");
      setToast(res.reason);
      setReceiptUploadProgress(0);

      setTimeout(() => {
        setUploadingReceiptId((id) =>
          id === order.id ? null : id
        );
        setReceiptUploadStatus("idle");
        setReceiptUploadProgress(0);
      }, 2500);

      return null;
    }

    // نمایش 100٪
    setReceiptUploadProgress(100);

    // حتماً 100٪ را قابل مشاهده می‌کنیم
    await new Promise((resolve) =>
      setTimeout(resolve, 1200)
    );

    setLastOrder(res.order);
    setReceiptUploadStatus("success");
    setToast("رسید با موفقیت ارسال شد");

    setTimeout(() => {
      setUploadingReceiptId((id) =>
        id === order.id ? null : id
      );
      setReceiptUploadStatus("idle");
      setReceiptUploadProgress(0);
    }, 2500);

    return res.order;

  } catch (e) {
    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }

    setReceiptUploadStatus("error");
    setReceiptUploadProgress(0);
    setToast("آپلود رسید ناموفق بود");

    setTimeout(() => {
      setUploadingReceiptId((id) =>
        id === order.id ? null : id
      );
      setReceiptUploadStatus("idle");
      setReceiptUploadProgress(0);
    }, 2500);

    return null;
  }
};

  const tryAdminLogin = async () => {
  setAdminError("");

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: adminEmail.trim(),
      password: adminPw,
    });

    if (error || !data?.session) {
      setAdminError(
        error?.message || "ورود ناموفق بود"
      );
      return;
    }

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !sessionData?.session) {
      setAdminError(
        sessionError?.message || "نشست کاربری ایجاد نشد"
      );
      return;
    }

    const { data: admin, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError) {
      console.error("Admin check failed:", adminError);
      setAdminError(
        adminError.message || "خطا در بررسی دسترسی مدیر"
      );
      return;
    }

    if (admin !== true) {
      await supabase.auth.signOut();
      setAdminError("این حساب دسترسی مدیریت ندارد");
      return;
    }

    setAdminPw("");
    setIsAdmin(true);
    setView("admin");
  } catch (error) {
    console.error("Admin login failed:", error);
    setAdminError(
      error?.message || "خطا در ورود به پنل مدیریت"
    );
  }
};
  if (!ready) {
    return (
      <div className="app-root" dir="rtl">
        <GlobalStyles />
        <div className="loading-screen">در حال بارگذاری…</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="app-root" dir="rtl">
        <GlobalStyles />
        <div className="loading-screen">
          <div>{loadError}</div>
          <button onClick={retryLoad} style={{ marginTop: 16, padding: "10px 18px", cursor: "pointer" }}>تلاش دوباره</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-root" dir="rtl">
      <GlobalStyles />

      <header className="app-header">
  <button
  className="icon-btn"
  onClick={() => setView("support")}
  aria-label="پشتیبانی"
>
  <Headphones size={16} />
</button>
  <div className="brand">
    <BrandMark size={54} />
    <div className="brand-text">
      <span className="brand-name">MEEAD ACCESSORIES</span>
      <span className="brand-sub">خرید و فروش تخصصی ساچمه نقره</span>
      <span style={{ display: "block", marginTop: 4, fontSize: 12, fontWeight: 800, letterSpacing: ".8px", color: "#A9803A", textShadow: "0 1px 8px rgba(169,128,58,.18)" }}>نوری فرد</span>
    </div>
  </div>
  <button
    className="icon-btn"
    onClick={async () => { if (isAdmin) { await api.logout(); setIsAdmin(false); setOrders([]); setLog([]); setView("home"); } else setView("admin-login"); }}
    aria-label="پنل مدیریت"
  >
    <Lock size={16} />
  </button>
</header>

      <HeaderDateStrip />

      <main className="app-main">
        {view === "home" && (
          <Home
            settings={settings} orders={orders}
            closedByHours={closedByHours} marketBuyOpen={marketBuyOpen} marketSellOpen={marketSellOpen}
            startQuote={startQuote} setView={setView}
          />
        )}

        {view === "track" && (
          <TrackOrder
            onAttachReceipt={attachReceipt}
            onBack={() => setView("home")}
            uploadingReceiptId={uploadingReceiptId}
            receiptUploadStatus={receiptUploadStatus}
            receiptUploadProgress={receiptUploadProgress}
          />
        )}

        {view === "order" && quote && (
          <OrderForm
            quote={quote} product={product} productTitle={productTitle}
            weight={weight} setWeight={setWeight}
            customer={customer} setCustomer={setCustomer}
            total={total} now={now} expired={quoteExpired}
            onRefresh={refreshQuote} onBack={() => setView("home")}
            onContinue={goToSummary} canContinue={canContinue}
            sellValidityDays={settings.sellValidityDays}
          />
        )}

        {view === "order-summary" && quote && (
          <OrderSummary
            quote={quote} product={product} productTitle={productTitle}
            weight={weight} customer={customer} total={total} now={now} expired={quoteExpired}
            onRefresh={refreshQuote} onEdit={() => setView("order")} onConfirm={submitOrder}
            sellValidityDays={settings.sellValidityDays}
          />
        )}

        {view === "buy-awaiting-approval" && lastOrder && (
          <BuyAwaitingApproval order={lastOrder} onDone={() => setView("home")} />
        )}

        {view === "buy-payment" && lastOrder && (
          lastOrder.type === "buy" && Number(lastOrder.weight) > Number(settings.highWeightThreshold)
            ? <BuyAwaitingApproval order={lastOrder} onDone={() => setView("home")} />
            : <BuyPayment order={lastOrder} onAttachReceipt={(f) => attachReceipt(lastOrder, f)} onDone={() => setView("home")} setToast={setToast} />
        )}

        {view === "sell-submitted" && lastOrder && (
          <SellSubmitted order={lastOrder} sellAddress={settings.sellAddress} onDone={() => setView("home")} />
        )}

        {view === "admin-login" && (
          <AdminLogin email={adminEmail} setEmail={setAdminEmail} pw={adminPw} setPw={setAdminPw} error={adminError} onSubmit={tryAdminLogin} onCancel={() => setView("home")} />
        )}

        {view === "admin" && isAdmin && (
          <Admin
            settings={settings} setSettings={setSettings}
            orders={orders} setOrders={setOrders}
            log={log}
            onExit={() => { setIsAdmin(false); setView("home"); }}
            setToast={setToast}
          />
        )}

        {view === "support" && (
  <Support
    settings={settings}
    onBack={() => setView("home")}
  />
)}
      
      </main>

      {toast && <div className="toast">{toast}</div>}
            {showPwaPrompt && (
        <PwaInstallPrompt
          onClose={() => {
            localStorage.setItem("meead-pwa-install-dismissed", "1");
            setShowPwaPrompt(false);
          }}
        />
      )}
    </div>
  );
}

/* ---------------------------------- Home ---------------------------------- */

function MarketBanner({ closedByHours, market }) {
  if (market.emergencyStop) {
    return (
      <div className="market-banner banner-danger">
        <ShieldAlert size={16} />
        <span>معاملات به‌طور موقت متوقف شده است</span>
      </div>
    );
  }
  if (closedByHours) {
    return (
      <div className="market-banner banner-closed">
        <Lock size={15} />
        <span>بازار در حال حاضر بسته است — ساعت فعالیت: {market.closeEnd} تا {market.closeStart}</span>
      </div>
    );
  }
  return (
    <div className="market-banner banner-open">
      <Unlock size={15} />
      <span>بازار باز است</span>
    </div>
  );
}

function PriceHalf({ side, price, active, onClick, disabledReason }) {
  const isBuy = side === "buy";
  const hasPrice = price > 0;
  const enabled = active && hasPrice;
  return (
    <button className={`price-half ${isBuy ? "half-buy" : "half-sell"} ${!enabled ? "half-off" : ""}`} onClick={onClick}>
      <span className="half-label"><TrendArrow up={isBuy} />{isBuy ? "خرید از فروشگاه" : "فروش به فروشگاه"}</span>
      <span className="half-price mono">{hasPrice ? toman(price) : "—"}</span>
      <span className="half-unit">{!active ? (disabledReason || "غیرفعال") : hasPrice ? "به ازای هر گرم" : "تماس با فروشگاه"}</span>
    </button>
  );
}


function TwentyFourHourChartCard() {
  const charts = [
    {
      key: "gold",
      title: "طلا",
      subtitle: "انس جهانی طلا",
      badge: "XAU/USD",
      endpoint: "/api/xau-24h",
      ariaLabel: "نمودار ۲۴ ساعت گذشته انس جهانی طلا",
      lineColor: "#A9803A",
      emptyText: "در حال دریافت داده طلا…",
      errorText: "اتصال به منبع داده XAU/USD برقرار نشد",
      unavailableText: "منبع داده طلا فعلاً داده واقعی ندارد",
    },
    {
      key: "silver",
      title: "نقره",
      subtitle: "انس جهانی نقره",
      badge: "XAG/USD",
      endpoint: "/api/xag-24h",
      ariaLabel: "نمودار ۲۴ ساعت گذشته انس جهانی نقره",
      lineColor: "#7D8792",
      emptyText: "در حال دریافت داده نقره…",
      errorText: "اتصال به منبع داده XAG/USD برقرار نشد",
      unavailableText: "منبع داده نقره فعلاً داده واقعی ندارد",
    },
    {
      key: "btc",
      title: "بیت کوین",
      subtitle: "بیت کوین به دلار",
      badge: "BTC/USD",
      endpoint: "/api/btc-24h",
      ariaLabel: "نمودار ۲۴ ساعت گذشته بیت کوین",
      lineColor: "#D88A2D",
      emptyText: "در حال دریافت داده بیت کوین…",
      errorText: "اتصال به منبع داده BTC/USD برقرار نشد",
      unavailableText: "منبع داده بیت کوین فعلاً داده واقعی ندارد",
    },
    {
      key: "usdt",
      title: "تتر",
      subtitle: "تتر به تومان",
      badge: "USDT/IRT",
      endpoint: "/api/usdt-24h",
      ariaLabel: "نمودار ۲۴ ساعت گذشته تتر",
      lineColor: "#2E9B72",
      emptyText: "در حال دریافت داده تتر…",
      errorText: "اتصال به منبع داده تتر برقرار نشد",
      unavailableText: "منبع داده تتر فعلاً داده واقعی ندارد",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [chartState, setChartState] = useState(() =>
    Object.fromEntries(charts.map((chart) => [
      chart.key,
      { points: [], status: "loading", lastDataAt: null, dataState: null, errorText: "" },
    ]))
  );
  const touchStartX = useRef(null);

  const parsePoints = (data) => {
    const source = Array.isArray(data?.points)
      ? data.points
      : Array.isArray(data?.data?.points)
        ? data.data.points
        : Array.isArray(data?.series)
          ? data.series
          : [];

    return source
      .map((point) => ({
        time: new Date(point?.t ?? point?.time ?? point?.timestamp ?? point?.d),
        price: Number(point?.p ?? point?.price ?? point?.close ?? point?.c),
      }))
      .filter((point) => Number.isFinite(point.price) && Number.isFinite(point.time.getTime()))
      .sort((a, b) => a.time - b.time);
  };

  const resampleTo15Minutes = (points) => {
    const bucketMs = 15 * 60 * 1000;
    const buckets = new Map();

    points.forEach((point) => {
      const bucket = Math.floor(point.time.getTime() / bucketMs) * bucketMs;
      const existing = buckets.get(bucket);
      if (!existing || point.time.getTime() > existing.time.getTime()) {
        buckets.set(bucket, point);
      }
    });

    return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
  };

  const requestIntraday = async (chart, cacheBust = false) => {
    const url = cacheBust
      ? `${chart.endpoint}?fresh=${Date.now()}`
      : chart.endpoint;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });

      const text = await response.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch { data = {}; }
      return { response, data };
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const loadChart = useCallback(async (chart) => {
    setChartState((current) => ({
      ...current,
      [chart.key]: { ...current[chart.key], status: "loading", errorText: "" },
    }));

    try {
      let result = await requestIntraday(chart, false);
      let normalized = parsePoints(result.data);

      if (normalized.length < 2) {
        result = await requestIntraday(chart, true);
        normalized = parsePoints(result.data);
      }

      const data = result.data;
      if (chart.key === "gold" || chart.key === "silver") {
        normalized = resampleTo15Minutes(normalized);
      }

      if (normalized.length < 2) {
        setChartState((current) => ({
          ...current,
          [chart.key]: {
            points: [],
            lastDataAt: null,
            dataState: data?.data_state || null,
            errorText: data?.error || (
              data?.data_state?.status === "unavailable"
                ? chart.unavailableText
                : "داده کافی برای رسم نمودار دریافت نشد"
            ),
            status: "unavailable",
          },
        }));
        return;
      }

      setChartState((current) => ({
        ...current,
        [chart.key]: {
          points: normalized,
          lastDataAt: normalized[normalized.length - 1].time,
          dataState: data?.data_state || null,
          errorText: "",
          status: "ready",
        },
      }));
    } catch (error) {
      console.error(`Intraday ${chart.badge} chart error:`, error);
      setChartState((current) => ({
        ...current,
        [chart.key]: {
          points: [],
          lastDataAt: null,
          dataState: null,
          errorText: error?.name === "AbortError"
            ? "اتصال به منبع داده بیش از ۱۲ ثانیه طول کشید"
            : chart.errorText,
          status: "error",
        },
      }));
    }
  }, []);

  useEffect(() => {
    charts.forEach((chart) => loadChart(chart));
    const dataTimer = window.setInterval(() => {
      charts.forEach((chart) => loadChart(chart));
    }, 120000);

    const slideTimer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % charts.length);
    }, 10000);

    return () => {
      window.clearInterval(dataTimer);
      window.clearInterval(slideTimer);
    };
  }, [loadChart]);

  const moveChart = (direction) => {
    setActiveIndex((current) => (current + direction + charts.length) % charts.length);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current == null) return;
    const endX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < 45) return;
    moveChart(deltaX < 0 ? 1 : -1);
  };

  const activeChart = charts[activeIndex];
  const state = chartState[activeChart.key];
  const points = state.points;
  const latestPrice = points.length ? points[points.length - 1].price : null;
  const isStale = state.dataState?.status === "stale";

  const formatPrice = (value) =>
    Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const formatDataTime = (value) =>
    value ? value.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) : "—";

  const chart = (() => {
    if (points.length < 2) return null;

    const width = 640;
    const height = 150;
    const padX = 10;
    const padY = 12;
    const rightPadX = (activeChart.key === "gold" || activeChart.key === "silver" || activeChart.key === "usdt" || activeChart.key === "btc") ? 100 : padX;
    const min = Math.min(...points.map((p) => p.price));
    const max = Math.max(...points.map((p) => p.price));
    const span = max - min || Math.max(Math.abs(max) * 0.0001, 0.01);
    const firstTime = points[0].time.getTime();
    const lastTime = points[points.length - 1].time.getTime();
    const timeSpan = lastTime - firstTime || 1;

    const coords = points.map((point) => {
      const x = padX + ((point.time.getTime() - firstTime) / timeSpan) * ((width - rightPadX) - padX);
      const y = padY + ((max - point.price) / span) * (height - padY * 2);
      return { x, y };
    });

    const minIndex = points.reduce((best, point, index, arr) =>
      point.price < arr[best].price ? index : best, 0);
    const maxIndex = points.reduce((best, point, index, arr) =>
      point.price > arr[best].price ? index : best, 0);

    return {
      line: coords.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" "),
      last: { ...coords[coords.length - 1], price: points[points.length - 1].price },
      min: { ...coords[minIndex], price: points[minIndex].price },
      max: { ...coords[maxIndex], price: points[maxIndex].price },
    };
  })();

  return (
    <section
      className="twenty-four-chart-card"
      dir="rtl"
      aria-label="نمودارهای ۲۴ ساعت گذشته طلا، نقره، تتر و بیت کوین"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="twenty-four-chart-head">
        <div>
          <div className="twenty-four-chart-title">نمودار ۲۴ ساعت گذشته · {activeChart.title}</div>
          <div className="twenty-four-chart-subtitle">
            {latestPrice != null
              ? `آخرین قیمت: ${formatPrice(latestPrice)} دلار / اونس`
              : activeChart.subtitle}
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:"6px", flexShrink:0 }}>
          <div className="twenty-four-chart-online">
            <span className={`twenty-four-chart-online-dot ${state.status === "ready" && !isStale ? "is-online" : ""}`}></span>
            <span>{state.status === "ready" && !isStale ? "آنلاین" : state.status === "loading" ? "در حال اتصال" : "آفلاین"}</span>
          </div>
          <div className="twenty-four-chart-badge">{isStale ? "داده قدیمی" : activeChart.badge}</div>
        </div>
      </div>

      <div className="twenty-four-chart-swipe-hint">برای مشاهده نمودار بعدی، به چپ یا راست بکشید</div>

      <div className="twenty-four-chart-area">
        <div className="twenty-four-chart-grid"><span></span><span></span><span></span><span></span></div>

        {chart ? (
          <svg viewBox="0 0 640 150" preserveAspectRatio="none" style={{ position:"absolute", inset:"12px 12px 30px", width:"calc(100% - 24px)", height:"calc(100% - 42px)", overflow:"visible" }} role="img" aria-label={`روند ۲۴ ساعت گذشته قیمت ${activeChart.badge}`}>
            <polyline points={chart.line} fill="none" stroke={activeChart.lineColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={chart.last.x} cy={chart.last.y} r="4" fill={activeChart.lineColor} />
            {(activeChart.key === "gold" || activeChart.key === "silver" || activeChart.key === "btc" || activeChart.key === "usdt") && (
              <g fontFamily="Vazirmatn, sans-serif" fontSize="12.5" fontWeight="700" fill={activeChart.lineColor} stroke="#F8F9FA" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">
                <text
                  x={(activeChart.key === "gold" || activeChart.key === "silver" || activeChart.key === "usdt" || activeChart.key === "btc") && chart.last.x > 520 ? chart.last.x - 8 : chart.last.x > 520 ? 620 : chart.last.x + 10}
                  y={Math.max(chart.last.y - 12, 12)}
                  textAnchor={(activeChart.key === "gold" || activeChart.key === "silver" || activeChart.key === "usdt" || activeChart.key === "btc") && chart.last.x > 520 ? "end" : chart.last.x > 520 ? "end" : "start"}
                >
                  {"فعلی: " + formatPrice(chart.last.price)}
                </text>
              </g>
            )}
            <g fontFamily="Vazirmatn, sans-serif" fontSize="12.5" fontWeight="700" fill="#667085" stroke="#F8F9FA" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">
              <circle cx={chart.min.x} cy={chart.min.y} r="3" fill="#667085" />
              <text x={chart.min.x < 100 ? 100 : chart.min.x > 540 ? 540 : chart.min.x} y={Math.min(chart.min.y + 18, 148)} textAnchor={chart.min.x < 100 ? "start" : chart.min.x > 540 ? "end" : "middle"}>
                {`کمترین: ${formatPrice(chart.min.price)}`}
              </text>
              <circle cx={chart.max.x} cy={chart.max.y} r="3" fill="#667085" />
              <text x={chart.max.x < 100 ? 100 : chart.max.x > 540 ? 540 : chart.max.x} y={Math.max(chart.max.y - 10, 10)} textAnchor={chart.max.x < 100 ? "start" : chart.max.x > 540 ? "end" : "middle"}>
                {`بیشترین: ${formatPrice(chart.max.price)}`}
              </text>
            </g>
          </svg>
        ) : (
          <div className="twenty-four-chart-empty">
            <span className="twenty-four-chart-empty-icon">⌁</span>
            <span>
              {state.status === "loading" ? activeChart.emptyText : state.errorText || "در حال حاضر داده‌ای برای نمودار موجود نیست"}
            </span>
          </div>
        )}

        <div className="twenty-four-chart-axis"><span>۲۴ ساعت قبل</span><span>۱۲ ساعت قبل</span><span>اکنون</span></div>
      </div>

      <div className="twenty-four-chart-nav" aria-label="انتخاب نمودار">
        {charts.map((chartItem, index) => (
          <button
            key={chartItem.key}
            type="button"
            className={`twenty-four-chart-dot ${index === activeIndex ? "is-active" : ""}`}
            onClick={() => setActiveIndex(index)}
            aria-label={`نمایش نمودار ${chartItem.title}`}
          />
        ))}
      </div>

      <div style={{ display:"flex", justifyContent:"space-between", gap:"10px", marginTop:"9px", fontSize:"10px", color:"#93A0AF" }}>
        <span>آخرین داده: {formatDataTime(state.lastDataAt)}</span>
        <span>{points.length ? `${points.length} نقطه` : "—"}</span>
      </div>
    </section>
  );
}
function Home({ settings, orders, closedByHours, marketBuyOpen, marketSellOpen, startQuote, setView }) {
  return (
    <div className="home">
      <MarketBanner closedByHours={closedByHours} market={settings.market} />

      <div className="update-row">
        <span>آخرین به‌روزرسانی قیمت</span>
        <span className="mono">{settings.lastPriceUpdate ? new Date(settings.lastPriceUpdate).toLocaleDateString("fa-IR") + " — " + new Date(settings.lastPriceUpdate).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) : "—"}</span>
      </div>
      <div className="section-head">
        <span className="section-title">خرید و فروش ساچمه نقره</span>
        <span className="section-hint">برای خرید یا فروش، روی دکمه مربوطه کلیک کنید</span>
        
      </div>

      <div className="purity-list">
        {PRODUCTS.map((p) => {
          const cfg = settings.products[p.key];
          return (
            <div className="purity-card" key={p.key}>
              <div className="purity-card-head">
                <div className="stamp-badge">
                  <span>{p.purityLabel}</span>
                </div>
                <div className="purity-card-body">
                  <span className="purity-name">{p.title}</span>
                  <span className="purity-chip">عیار {p.purityLabel} · وزن {cfg.minWeight} تا {cfg.maxWeight} گرم</span>
                </div>
              </div>
              <div className="price-split">
                <PriceHalf
                  side="buy" price={cfg.buyPrice} active={marketBuyOpen && cfg.buyActive}
                  disabledReason={!cfg.buyActive ? "غیرفعال" : "بسته"}
                  onClick={() => startQuote(p.key, "buy")}
                />
                <PriceHalf
                  side="sell" price={cfg.sellPrice} active={marketSellOpen && cfg.sellActive}
                  disabledReason={!cfg.sellActive ? "غیرفعال" : "بسته"}
                  onClick={() => startQuote(p.key, "sell")}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="section-head bars-head">
        <span className="section-title">شمش نقره و طلا</span>
        <span className="soon-ribbon">به‌زودی</span>
      </div>
      <div className="bars-row">
        <div className="bar-card"><BarIcon tone="silver" /><span>شمش نقره</span></div>
        <div className="bar-card"><BarIcon tone="gold" /><span>شمش طلا</span></div>
      </div>

      <button className="track-link" onClick={() => setView("track")}>
        <Search size={14} /> پیگیری سفارش با کد رهگیری
      </button>
      <TwentyFourHourChartCard />
      {settings.liveAnalysisEnabled !== false && <MarketAnalysisCard supabase={supabase} />}
    </div>
  );
}

/* ------------------------------- Track order ------------------------------ */
function TrackOrder({
  onAttachReceipt,
  onBack,
  uploadingReceiptId,
  receiptUploadStatus,
  receiptUploadProgress,
}) {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [receiptNow, setReceiptNow] = useState(Date.now());

  useEffect(() => {
    if (!result?.receiptDeadlineAt) return undefined;
    const updateNow = () => setReceiptNow(Date.now());
    updateNow();
    const timer = setInterval(updateNow, 1000);
    return () => clearInterval(timer);
  }, [result?.receiptDeadlineAt]);

  const receiptExpired =
    !result?.receiptDeadlineAt ||
    !Number.isFinite(new Date(result.receiptDeadlineAt).getTime()) ||
    new Date(result.receiptDeadlineAt).getTime() <= receiptNow;

  const search = async () => {
    setSearched(false);
    setResult(null);

    const normalizeTrackDigits = (value) =>
      String(value || "")
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
        .trim();

    const normalizedCode = normalizeTrackDigits(code);
    const normalizedPhone = normalizeTrackDigits(phone);

    if (!normalizedCode || !normalizedPhone) {
      setSearched(true);
      return;
    }

    try {
      const found = await api.findOrder(normalizedCode, normalizedPhone);
      setResult(found);
    } catch (error) {
      console.error("Find order failed:", error);
      const errorMessage = String(error?.message || error || "");
      if (!errorMessage.includes("order_not_found")) {
        alert("خطای پیگیری سفارش:\n" + (error?.message || error));
      }
    } finally {
      setSearched(true);
    }
  };



  return (
    <div className="panel">
      <button className="back-link" onClick={onBack}>
        <ChevronRight size={16} /> بازگشت
      </button>

      <h2 className="panel-title">پیگیری سفارش</h2>

      <label className="field">
        <span>کد رهگیری</span>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="SP-1058"
        />
      </label>

      <label className="field">
        <span>شماره تماس</span>
        <input
          inputMode="numeric"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="09xxxxxxxxx"
        />
      </label>

      <button className="primary-btn" onClick={search}>
        جستجو
      </button>

      {searched && !result && (
        <p className="pay-note">
          سفارشی با این مشخصات پیدا نشد.
        </p>
      )}

      {result && (
        <div className="confirm-summary" style={{ marginTop: 10 }}>
          <div className="calc-row">
            <span>وضعیت</span>
            <span className="status-pill">{result.status}</span>
          </div>

          <div className="calc-row">
            <span>محصول</span>
            <span>
              {PRODUCTS.find((p) => p.key === result.purity)?.title}
            </span>
          </div>

          <div className="calc-row">
            <span>وزن</span>
            <span className="mono">{result.weight} گرم</span>
          </div>

          <div className="calc-row total">
            <span>مبلغ</span>
            <span className="mono">
              {toman(result.total ?? result.approxTotal)}
            </span>
          </div>

          <div className="timeline">
            {(Array.isArray(result.history) ? result.history : []).map(
              (h, i) => (
                <div className="timeline-row" key={i}>
                  <span className="mono">{fmtTime(h.time)}</span>
                  <span>{h.status}</span>
                </div>
              )
            )}
          </div>

          {result.type === "buy" &&
            result.status === "در انتظار پرداخت" &&
            <ReceiptDeadlineNotice deadline={result.receiptDeadlineAt} />}

          {result.status === "لغو شد" &&
            /پایان مهلت .*دقیقه‌ای|پایان مهلت ارسال فیش|تغییر نرخ خرید/.test(String(result.adminNote || "")) && (
              <div
                style={{
                  marginTop: 10,
                  padding: "11px 12px",
                  borderRadius: 11,
                  background: "rgba(214,72,63,.08)",
                  border: "1px solid rgba(214,72,63,.25)",
                  color: "#B23A31",
                  fontSize: 12,
                  lineHeight: 1.9,
                  textAlign: "right",
                }}
              >
                <strong style={{ display: "block", marginBottom: 3 }}>
                  ⚠️ دلیل لغو سفارش
                </strong>
                <span>{result.adminNote}</span>
              </div>
            )}

          {result.type === "buy" &&
            result.status === "در انتظار پرداخت" &&
            result.bankSnapshot &&
            (Array.isArray(result.bankSnapshot.cards) || Array.isArray(result.bankSnapshot.shebas)) && (
              <PaymentAccounts bank={result.bankSnapshot} />
            )}

          {result.type === "buy" &&
            ["در انتظار پرداخت", "در انتظار تأیید پرداخت"].includes(result.status) &&
            !receiptExpired &&
            uploadingReceiptId !== result.id && (
              <label
                className="upload-btn"
                style={{ marginTop: 10 }}
              >
                <Upload size={14} />
                آپلود رسید پرداخت

                <input
                  type="file"
                  accept="image/*,.pdf"
                  hidden
                  disabled={uploadingReceiptId === result.id}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];

                    if (file) {
                      const updatedOrder = await onAttachReceipt(result, file);
                      if (updatedOrder?.id) {
                        setResult(updatedOrder);
                      }
                    }

                    e.target.value = "";
                  }}
                />
              </label>
            )}

          {result.type === "buy" &&
            uploadingReceiptId === result.id &&
            receiptUploadStatus === "uploading" && (
              <div className="receipt-upload-progress">
                <div className="receipt-upload-progress-top">
                  <span>در حال ارسال رسید…</span>
                  <span>{receiptUploadProgress}٪</span>
                </div>

                <div className="receipt-upload-progress-track">
                  <div
                    className="receipt-upload-progress-fill"
                    style={{ width: `${receiptUploadProgress}%` }}
                  />
                </div>

                <p className="pay-note">
                  لطفاً تا پایان ارسال، صفحه را نبندید.
                </p>
              </div>
            )}

          {result.type === "buy" &&
            uploadingReceiptId === result.id &&
            receiptUploadStatus === "success" && (
              <p
                className="pay-note"
                style={{ color: "#12915B", marginTop: 10 }}
              >
                ✅ رسید با موفقیت ارسال شد.
              </p>
            )}
        </div>
      )}
    </div>
  );
}
        
/* -------------------------------- Order form ------------------------------- */

function Countdown({ expiresAt, now }) {
  const remain = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000));
  const mm = String(Math.floor(remain / 60)).padStart(2, "0");
  const ss = String(remain % 60).padStart(2, "0");
  return (
    <div className={`countdown ${remain <= 30 ? "countdown-warn" : ""}`}>
      <Clock size={13} /> اعتبار قیمت: <span className="mono">{mm}:{ss}</span>
    </div>
  );
}

function OrderForm({ quote, product, productTitle, weight, setWeight, customer, setCustomer, total, now, expired, onRefresh, onBack, onContinue, canContinue, sellValidityDays }) {
  const outOfRange = weight && product && (Number(weight) < product.minWeight || Number(weight) > product.maxWeight);
  return (
    <div className="panel">
      <button className="back-link" onClick={onBack}><ChevronRight size={16} /> بازگشت</button>
      <h2 className="panel-title">{productTitle}</h2>
      <span className={`panel-sub ${quote.mode === "buy" ? "tone-buy" : "tone-sell"}`}>
        {quote.mode === "buy" ? "خرید از فروشگاه" : "فروش به فروشگاه"}
      </span>

      {expired ? (
        <div className="expired-box">
          <span>زمان اعتبار این قیمت به پایان رسید.</span>
          <button className="ghost-btn" onClick={onRefresh}>دریافت قیمت جدید</button>
        </div>
      ) : (
        <Countdown expiresAt={quote.expiresAt} now={now} />
      )}

      <label className="field">
        <span>وزن (گرم) — بین {product?.minWeight} تا {product?.maxWeight} گرم</span>
        <input type="number" inputMode="decimal" min={product?.minWeight} max={product?.maxWeight} step="0.01"
          value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="مثلاً 50" disabled={expired} />
      </label>
      {outOfRange && <span className="error-text">وزن باید بین {product.minWeight} تا {product.maxWeight} گرم باشد</span>}

      <div className="calc-row"><span>قیمت هر گرم</span><span className="mono">{toman(quote.pricePerGram)}</span></div>
      <div className="calc-row total">
        <span>{quote.mode === "buy" ? "مبلغ قابل پرداخت" : "مبلغ تقریبی قابل دریافت"}</span>
        <span className="mono">{toman(total)}</span>
      </div>

      {quote.mode === "sell" && (
        <div className="sell-warning">
          ⚠️ توجه: قیمت تعیین‌شده برای فروش حداکثر تا {sellValidityDays} روز معتبر است. لطفاً ساچمه را در این مدت به دست ما برسانید. پس از پایان این مدت، قیمت بر اساس شرایط و قیمت روز محاسبه خواهد شد.
        </div>
      )}

      <div className="field-pair">
  <label className="field">
    <span>نام</span>
    <input
      type="text"
      value={customer.firstName}
      onChange={(e) =>
        setCustomer({ ...customer, firstName: e.target.value })
      }
      placeholder="نام"
      disabled={expired}
    />
  </label>

  <label className="field">
    <span>نام خانوادگی</span>
    <input
      type="text"
      value={customer.lastName}
      onChange={(e) =>
        setCustomer({ ...customer, lastName: e.target.value })
      }
      placeholder="نام خانوادگی"
      disabled={expired}
    />
  </label>

  <label className="field">
    <span>شماره تلفن</span>
    <input
      type="tel"
      inputMode="numeric"
      value={customer.phone}
      onChange={(e) =>
        setCustomer({ ...customer, phone: e.target.value })
      }
      placeholder="09xxxxxxxxx"
      disabled={expired}
    />
  </label>

{quote.mode === "buy" && (
  <>
    <label className="field">
      <span>استان</span>
      <select
        value={customer.province}
        onChange={(e) =>
          setCustomer({
            ...customer,
            province: e.target.value,
            city: "",
          })
        }
        disabled={expired}
      >
        <option value="">انتخاب استان</option>
        {Object.keys(iranLocations).map((province) => (
          <option key={province} value={province}>
            {province}
          </option>
        ))}
      </select>
    </label>

    <label className="field">
      <span>شهر</span>
      <select
        value={customer.city}
        onChange={(e) =>
          setCustomer({ ...customer, city: e.target.value })
        }
        disabled={expired || !customer.province}
      >
        <option value="">
          {customer.province ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"}
        </option>

        {customer.province &&
          iranLocations[customer.province]?.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
      </select>
    </label>
  </>
)}

      {quote.mode === "buy" && (
  <>
    <label className="field">
      <span>آدرس کامل</span>
      <input
        type="text"
        value={customer.address}
        onChange={(e) =>
          setCustomer({ ...customer, address: e.target.value })
        }
        placeholder="خیابان، کوچه، پلاک، واحد"
        disabled={expired}
      />
    </label>

    <label className="field">
      <span>کد پستی</span>
      <input
        type="tel"
        inputMode="numeric"
        maxLength={10}
        value={customer.postalCode}
        onChange={(e) =>
          setCustomer({
            ...customer,
            postalCode: e.target.value.replace(/\D/g, ""),
          })
        }
        placeholder="کد پستی ۱۰ رقمی"
        disabled={expired}
      />
    </label>
  </>
)}
</div>
      <button className="primary-btn" onClick={onContinue} disabled={!canContinue}>ادامه و مشاهده خلاصه سفارش</button>
    </div>
  );
}

function OrderSummary({ quote, product, productTitle, weight, customer, total, now, expired, onRefresh, onEdit, onConfirm, sellValidityDays }) {
  return (
    <div className="panel">
      <button className="back-link" onClick={onEdit}><ChevronRight size={16} /> ویرایش سفارش</button>
      <h2 className="panel-title">خلاصه سفارش</h2>
      <span className={`panel-sub ${quote.mode === "buy" ? "tone-buy" : "tone-sell"}`}>
        {quote.mode === "buy" ? "خرید از فروشگاه" : "فروش به فروشگاه"}
      </span>

      {expired ? (
        <div className="expired-box">
          <span>زمان اعتبار این قیمت به پایان رسید.</span>
          <button className="ghost-btn" onClick={onRefresh}>دریافت قیمت جدید</button>
        </div>
      ) : (
        <Countdown expiresAt={quote.expiresAt} now={now} />
      )}

      <div className="confirm-summary">
        <div className="calc-row"><span>محصول</span><span>{productTitle}</span></div>
        <div className="calc-row"><span>عیار</span><span className="mono">{product ? toPersianDigits(PRODUCTS.find((p) => p.key === quote.purityKey)?.purityLabel || "") : ""}</span></div>
        <div className="calc-row"><span>وزن</span><span className="mono">{toPersianDigits(weight)} گرم</span></div>
        <div className="calc-row"><span>قیمت هر گرم</span><span className="mono">{toman(quote.pricePerGram)}</span></div>
        <div className="calc-row total">
          <span>{quote.mode === "buy" ? "مبلغ قابل پرداخت" : "مبلغ تقریبی قابل دریافت"}</span>
          <span className="mono">{toman(total)}</span>
        </div>
        <div className="calc-row"><span>زمان درخواست</span><span className="mono">{fmtClock(now)}</span></div>
        <div className="calc-row"><span>اعتبار قیمت تا</span><span className="mono">{fmtClock(quote.expiresAt)}</span></div>
        <div className="calc-row">
  <span>نام</span>
  <span>{customer.firstName}</span>
</div>

<div className="calc-row">
  <span>نام خانوادگی</span>
  <span>{customer.lastName}</span>
</div>

<div className="calc-row">
  <span>شماره تلفن</span>
  <span className="mono">{customer.phone}</span>
</div>

  {quote.mode === "buy" && (
  <>
    <div className="calc-row">
      <span>استان</span>
      <span>{customer.province}</span>
    </div>

    <div className="calc-row">
      <span>شهر</span>
      <span>{customer.city}</span>
    </div>

    <div className="calc-row">
      <span>آدرس کامل</span>
      <span>{customer.address}</span>
    </div>

    <div className="calc-row">
      <span>کد پستی</span>
      <span className="mono">{customer.postalCode}</span>
    </div>
  </>
)}
</div>
      {quote.mode === "sell" && (
        <div className="sell-warning">
          ⚠️ توجه: قیمت تعیین‌شده برای فروش حداکثر تا {sellValidityDays} روز معتبر است. لطفاً ساچمه را در این مدت به دست ما برسانید. پس از پایان این مدت، قیمت بر اساس شرایط و قیمت روز محاسبه خواهد شد.
        </div>
      )}

      {quote.mode === "buy" && (
        <div
          style={{
            marginTop: "12px",
            marginBottom: "12px",
            padding: "10px 12px",
            borderRadius: "10px",
            background: "#f5f1e8",
            border: "1px solid #d8cdb8",
            color: "#5f5545",
            fontSize: "13px",
            lineHeight: "1.8",
            display: "flex",
            alignItems: "flex-start",
            gap: "7px",
          }}
        >
          <span>💡</span>
          <span>
            <strong>نکته:</strong> در سفارش‌های کمتر از{" "}
            <strong>۱۰۰ گرم</strong>، هزینه ارسال بر عهده مشتری است.
          </span>
        </div>
      )}

      <button className="primary-btn" onClick={onConfirm} disabled={expired}>تأیید و ثبت نهایی سفارش</button>
    </div>
  );
}

/* ------------------------------- Buy payment ------------------------------- */

function PaymentAccounts({ bank }) {
  const { cards, shebas, account, destinations: savedDestinations, description } = getPaymentAccounts(bank || {});
  const [copied, setCopied] = useState("");
  const copy = async (value, key) => { try { await navigator.clipboard.writeText(String(value)); setCopied(key); setTimeout(() => setCopied(""), 1500); } catch {} };

  // سفارش‌های مبلغ بالا مقصدهای پرداخت اختصاصی دارند و باید همان ساختار چندمقصدی نمایش داده شود.
  if (savedDestinations.length) {
    return (
      <div className="pay-box" style={{ marginTop: 10 }}>
        <span className="pay-label">اطلاعات حساب برای پرداخت وجه توسط مشتری</span>
        {savedDestinations.map((item, i) => (
          <div className="customer-payment-destination" key={"payment-destination-" + i}>
            <div className="customer-payment-destination-head"><strong>مقصد پرداخت {i + 1}</strong></div>
            {item.cardNumber && <div className="customer-payment-line"><span>شماره کارت:</span><span className="mono">{toPersianDigits(item.cardNumber)}</span><button className="icon-btn" type="button" onClick={() => copy(item.cardNumber, "card-" + i)}>{copied === "card-" + i ? <Check size={16} /> : <Copy size={16} />}</button></div>}
            {item.shebaNumber && <div className="customer-payment-line"><span>شماره شبا:</span><span className="mono">IR{toPersianDigits(item.shebaNumber)}</span><button className="icon-btn" type="button" onClick={() => copy("IR" + item.shebaNumber, "sheba-" + i)}>{copied === "sheba-" + i ? <Check size={16} /> : <Copy size={16} />}</button></div>}
            {item.accountNumber && <div className="customer-payment-line"><span>شماره حساب:</span><span className="mono">{toPersianDigits(item.accountNumber)}</span><button className="icon-btn" type="button" onClick={() => copy(item.accountNumber, "account-" + i)}>{copied === "account-" + i ? <Check size={16} /> : <Copy size={16} />}</button></div>}
            <div className="customer-payment-line"><span>مبلغ:</span><strong>{toPersianDigits(toman(item.amount))}</strong></div>
            {tomanInWords(item.amount) && <div className="payment-amount-words customer-payment-amount-words">{toPersianDigits(tomanInWords(item.amount))}</div>}
            <div className="customer-payment-line"><span>نام:</span><span>{item.ownerFirstName}</span></div>
            <div className="customer-payment-line"><span>نام خانوادگی:</span><span>{item.ownerLastName}</span></div>
          </div>
        ))}
        {description && <p className="pay-note" style={{ marginBottom: 0 }}>{description}</p>}
      </div>
    );
  }

  // سفارش‌های عادی: شماره کارت و شبا/حساب پیش‌فرض را در یک کادر واحد نمایش می‌دهیم.
  const defaultCard = cards[0];
  const defaultSheba = shebas[0];
  const defaultAccount = account?.number ? account : null;
  if (!defaultCard?.number && !defaultSheba?.number && !defaultAccount?.number) return null;

  const ownerFirstName = defaultCard?.ownerFirstName || defaultSheba?.ownerFirstName || defaultAccount?.ownerFirstName || "";
  const ownerLastName = defaultCard?.ownerLastName || defaultSheba?.ownerLastName || defaultAccount?.ownerLastName || "";

  return (
    <div className="pay-box" style={{ marginTop: 10 }}>
      <span className="pay-label">اطلاعات حساب برای پرداخت وجه توسط مشتری</span>
      <div className="customer-payment-destination">
        {defaultCard?.number && <div className="customer-payment-line"><span>شماره کارت:</span><span className="mono">{toPersianDigits(defaultCard.number)}</span><button className="icon-btn" type="button" onClick={() => copy(defaultCard.number, "default-card")}>{copied === "default-card" ? <Check size={16} /> : <Copy size={16} />}</button></div>}
        {defaultSheba?.number && <div className="customer-payment-line"><span>شماره شبا:</span><span className="mono">IR{toPersianDigits(defaultSheba.number)}</span><button className="icon-btn" type="button" onClick={() => copy("IR" + defaultSheba.number, "default-sheba")}>{copied === "default-sheba" ? <Check size={16} /> : <Copy size={16} />}</button></div>}
        {defaultAccount?.number && <div className="customer-payment-line"><span>شماره حساب:</span><span className="mono">{toPersianDigits(defaultAccount.number)}</span><button className="icon-btn" type="button" onClick={() => copy(defaultAccount.number, "default-account")}>{copied === "default-account" ? <Check size={16} /> : <Copy size={16} />}</button></div>}
        <div className="customer-payment-line"><span>نام:</span><span>{ownerFirstName}</span></div>
        <div className="customer-payment-line"><span>نام خانوادگی:</span><span>{ownerLastName}</span></div>
      </div>
      {description && <p className="pay-note" style={{ marginBottom: 0 }}>{description}</p>}
    </div>
  );
}

function BuyAwaitingApproval({ order, onDone }) {
  return (
    <div className="panel confirm">
      <div className="confirm-icon">
        <CheckCircle2 size={38} />
      </div>
      <h2 className="panel-title">درخواست خرید شما با موفقیت ثبت شد</h2>
      <span className="order-code mono">کد پیگیری: {order.id}</span>
      <div className="confirm-summary">
        <div className="calc-row">
          <span>وزن سفارش</span>
          <span className="mono">{order.weight} گرم</span>
        </div>
        <div className="calc-row total">
          <span>مبلغ سفارش</span>
          <span className="mono">{toman(order.total)}</span>
        </div>
      </div>
      <div className="pay-box" style={{ marginTop: 12, textAlign: "center" }}>
        <div className="confirm-icon" style={{ width: 54, height: 54, margin: "0 auto 10px" }}>
          <Clock size={28} />
        </div>
        <strong style={{ display: "block", marginBottom: 8 }}>مرحله بعدی سفارش شما</strong>
        <p className="pay-note" style={{ margin: 0 }}>
          پس از تأیید سفارش شما توسط کارشناس مربوطه، می‌توانید از طریق «پیگیری سفارش» داخل سایت، اطلاعات حساب مقصد را دریافت و وجه سفارش را واریز کنید.
        </p>
      </div>
      <button className="primary-btn" onClick={onDone}>
        بازگشت به صفحه اصلی
      </button>
    </div>
  );
}

/* ------------------------------- Buy payment ------------------------------- */

function ReceiptDeadlineNotice({ deadline }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!deadline) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  if (!deadline) return null;

  const remain = Math.max(0, Math.floor((new Date(deadline).getTime() - now) / 1000));
  const mm = String(Math.floor(remain / 60)).padStart(2, "0");
  const ss = String(remain % 60).padStart(2, "0");
  const expired = remain <= 0;

  return (
    <div
      className="receipt-deadline-warning"
      style={{
        marginTop: 10,
        padding: "11px 12px",
        borderRadius: 11,
        background: expired ? "rgba(214,72,63,.08)" : "rgba(169,128,58,.10)",
        border: expired ? "1px solid rgba(214,72,63,.25)" : "1px solid rgba(169,128,58,.24)",
        color: expired ? "#B23A31" : "#665532",
        fontSize: 12,
        lineHeight: 1.9,
        textAlign: "right",
      }}
    >
      <strong style={{ display: "block", marginBottom: 3 }}>
        ⚠️ توجه: سفارش شما تا زمان ارسال عکس فیش قطعی نیست.
      </strong>
      {expired ? (
        <span>مهلت ارسال فیش به پایان رسیده و سفارش شما منقضی شده است.</span>
      ) : (
        <span>
          لطفاً پیش از پایان زمان باقی‌مانده، تصویر فیش پرداخت را ارسال کنید.
          <br />
          زمان باقی‌مانده: <span className="mono" style={{ fontWeight: 900 }}>{mm}:{ss}</span>
        </span>
      )}
    </div>
  );
}

function BuyPayment({ order, onAttachReceipt, onDone, setToast }) {
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [receiptNow, setReceiptNow] = useState(Date.now());
  const [receiptDeadlineClosed, setReceiptDeadlineClosed] = useState(false);

  const bank = order.bankSnapshot || {};

  useEffect(() => {
    if (!order.receiptDeadlineAt) {
      setReceiptDeadlineClosed(true);
      return undefined;
    }

    const deadlineMs = new Date(order.receiptDeadlineAt).getTime();
    const updateNow = () => {
      const current = Date.now();
      setReceiptNow(current);
      setReceiptDeadlineClosed(!Number.isFinite(deadlineMs) || current >= deadlineMs);
    };

    updateNow();
    const timer = setInterval(updateNow, 1000);
    return () => clearInterval(timer);
  }, [order.receiptDeadlineAt]);

  const receiptExpired = receiptDeadlineClosed;

  const copy = async (val) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      setToast("کپی خودکار ممکن نشد");
    }
  };

  const handleReceiptUpload = async (file) => {
    if (!file || uploading) return;

    if (receiptExpired) {
      setReceiptDeadlineClosed(true);
      setUploadError("مهلت ارسال فیش به پایان رسیده و سفارش منقضی شده است.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("حجم فایل نباید بیشتر از ۵ مگابایت باشد");
      return;
    }

    setUploading(true);
    setUploadSuccess(false);
    setUploadError("");
    setUploadProgress(5);

    let timer = null;

    try {
      timer = setInterval(() => {
        setUploadProgress((current) => {
          if (current >= 90) return current;

          const next =
            current + Math.floor(Math.random() * 4) + 1;

          return Math.min(next, 90);
        });
      }, 250);

      // آپلود واقعی
      const result = await onAttachReceipt(file);

      if (timer) {
        clearInterval(timer);
        timer = null;
      }

      if (!result) {
        setUploadError("آپلود رسید ناموفق بود");
        setUploadProgress(0);
        setUploading(false);
        return;
      }

      setUploadProgress(100);

      // اجازه می‌دهیم 100٪ دیده شود
      await new Promise((resolve) =>
        setTimeout(resolve, 1000)
      );

      setUploadSuccess(true);
      setUploading(false);

    } catch (e) {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }

      setUploadError("آپلود رسید ناموفق بود");
      setUploadProgress(0);
      setUploading(false);
    }
  };

  return (
    <div className="panel confirm">
      <div className="confirm-icon">
        <CheckCircle2 size={38} />
      </div>

      <h2 className="panel-title">سفارش ثبت شد</h2>

      <span className="order-code mono">
        کد پیگیری: {order.id}
      </span>

      <div className="confirm-summary">
        <div className="calc-row">
          <span>محصول</span>
          <span>
            {PRODUCTS.find((p) => p.key === order.purity)?.title}
          </span>
        </div>

        <div className="calc-row">
          <span>وزن</span>
          <span className="mono">
            {order.weight} گرم
          </span>
        </div>

        <div className="calc-row total">
          <span>مبلغ قابل پرداخت</span>
          <span className="mono">
            {toman(order.total)}
          </span>
        </div>
      </div>

      <div className="pay-box">
        <span className="pay-label">
          اطلاعات واریز:
        </span>

        <PaymentAccounts bank={bank} />

        <ReceiptDeadlineNotice deadline={order.receiptDeadlineAt} />

        {!getPaymentAccounts(bank).cards.length && !getPaymentAccounts(bank).shebas.length && !getPaymentAccounts(bank).accountNumber && (
          <p className="pay-note">اطلاعات واریز هنوز برای این سفارش ثبت نشده است.</p>
        )}

        {!uploading && !uploadSuccess && !receiptExpired && (
          <p className="pay-note">
            پس از واریز، تصویر رسید را آپلود کنید تا سفارش شما بررسی شود.
          </p>
        )}

        {!uploading && !uploadSuccess &&
          order.status === "در انتظار پرداخت" &&
          !receiptExpired && (
          <label
            className="upload-btn"
            style={{ marginTop: 10 }}
          >
            <Upload size={14} />
            آپلود رسید پرداخت

            <input
              type="file"
              accept="image/*,.pdf"
              hidden
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];

                if (file) {
                  handleReceiptUpload(file);
                }

                e.target.value = "";
              }}
            />
          </label>
        )}

        {uploading && (
          <div className="receipt-upload-progress">
            <div className="receipt-upload-progress-top">
              <span>
                در حال ارسال رسید…
              </span>

              <span>
                {uploadProgress}٪
              </span>
            </div>

            <div className="receipt-upload-progress-track">
              <div
                className="receipt-upload-progress-fill"
                style={{
                  width: `${uploadProgress}%`,
                }}
              />
            </div>

            <p className="pay-note">
              لطفاً تا پایان ارسال، صفحه را نبندید.
            </p>
          </div>
        )}

        {uploadSuccess && (
          <p
            className="pay-note"
            style={{ color: "#12915B" }}
          >
            ✅ رسید با موفقیت ارسال شد.
          </p>
        )}

        {uploadError && (
          <p className="error-text">
            {uploadError}
          </p>
        )}
      </div>

      <button
        className="primary-btn"
        onClick={onDone}
        disabled={uploading}
      >
        بازگشت به صفحه اصلی
      </button>
    </div>
  );
}

/* ------------------------------ Sell submitted ----------------------------- */

function SellSubmitted({ order, sellAddress, onDone }) {
  return (
    <div className="panel confirm">
      <div className="confirm-icon"><CheckCircle2 size={38} /></div>
      <h2 className="panel-title">درخواست فروش ثبت شد</h2>
      <span className="order-code mono">کد پیگیری: {order.id}</span>

      <div className="confirm-summary">
        <div className="calc-row"><span>محصول</span><span>{PRODUCTS.find((p) => p.key === order.purity)?.title}</span></div>
        <div className="calc-row"><span>وزن اعلامی</span><span className="mono">{order.weight} گرم</span></div>
        <div className="calc-row total"><span>مبلغ تقریبی</span><span className="mono">{toman(order.approxTotal)}</span></div>
      </div>

      <div className="sell-warning">
        ⚠️ این مبلغ تا زمان دریافت و بررسی ساچمه، قطعی نیست. اعتبار قیمت تا {fmtTime(order.sellValidUntil)} است.
      </div>

      <div className="pay-box">
        <span className="pay-label">مرحله بعدی:</span>
        <p className="pay-note">ساچمه خود را بسته‌بندی کرده و طبق آدرس زیر ارسال کنید. پس از دریافت و بررسی وزن، مبلغ نهایی به شما اعلام و واریز می‌شود.</p>
        {sellAddress ? <div className="address-box">{sellAddress}</div> : <p className="pay-note">آدرس ارسال هنوز ثبت نشده — با فروشگاه تماس بگیرید.</p>}
      </div>

      <button className="primary-btn" onClick={onDone}>بازگشت به صفحه اصلی</button>
    </div>
  );
}

/* --------------------------------- Admin ----------------------------------- */

function AdminLogin({ email, setEmail, pw, setPw, error, onSubmit, onCancel }) {
  return (
    <div className="panel admin-login">
      <Lock size={26} />
      <h2 className="panel-title">ورود به پنل مدیریت</h2>
      <label className="field"><span>ایمیل مدیر</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onSubmit()} placeholder="admin@example.com" />
      </label>
      <label className="field"><span>رمز عبور</span>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onSubmit()} />
      </label>
      {error && <span className="error-text">{error}</span>}
      <div className="btn-row">
        <button className="primary-btn" onClick={onSubmit}>ورود</button>
        <button className="ghost-btn" onClick={onCancel}>انصراف</button>
      </div>
    </div>
  );
}

const TABS = [
  { key: "dashboard", label: "داشبورد", icon: LayoutDashboard },
  { key: "analytics", label: "آمار بازدید", icon: TrendingUp },
  { key: "prices", label: "قیمت‌ها", icon: TrendingUp },
  { key: "orders", label: "سفارش‌ها", icon: Package },
  { key: "customers", label: "مشتریان", icon: Users },
  { key: "market", label: "بازار", icon: Clock },
  { key: "settings", label: "تنظیمات", icon: SettingsIcon },
  { key: "support", label: "پشتیبانی", icon: Headphones },
  { key: "log", label: "لاگ", icon: History },
  { key: "backup", label: "پشتیبان", icon: Database },
];

function Admin({ settings, setSettings, orders, setOrders, log, onExit, setToast }) {
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="panel admin">
      <div className="admin-header">
        <div className="admin-header-title"><SettingsIcon size={18} /><h2 className="panel-title">پنل مدیریت</h2></div>
        <button className="icon-btn" onClick={onExit}><X size={16} /></button>
      </div>

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? "admin-tab active" : "admin-tab"} onClick={() => setTab(t.key)}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && <TabDashboard settings={settings} orders={orders} />}
      {tab === "analytics" && <TabAnalytics supabase={supabase} setToast={setToast} />}
      {tab === "prices" && <TabPrices settings={settings} setSettings={setSettings} setToast={setToast} />}
      {tab === "orders" && <TabOrders orders={orders} setOrders={setOrders} setToast={setToast} />}
      {tab === "customers" && <TabCustomers orders={orders} />}
      {tab === "market" && <TabMarket settings={settings} setSettings={setSettings} setToast={setToast} />}
      {tab === "settings" && <TabSettings settings={settings} setSettings={setSettings} setToast={setToast} />}
      {tab === "support" && <TabSupport settings={settings} setSettings={setSettings} setToast={setToast} />}
      {tab === "log" && <TabLog log={log} />}
      {tab === "backup" && <TabBackup setSettings={setSettings} setOrders={setOrders} setToast={setToast} />}
    </div>
  );
}

function TabDashboard({ settings, orders }) {
  const today = new Date().toDateString();
  const todays = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const buySum = todays.filter((o) => o.type === "buy" && !["لغو شد", "پرداخت رد شد"].includes(o.status)).reduce((s, o) => s + (o.total || 0), 0);
  const sellSum = todays.filter((o) => o.type === "sell").reduce((s, o) => s + (o.approxTotal || 0), 0);
  const pending = orders.filter((o) => !["تکمیل شد", "لغو شد", "پرداخت رد شد"].includes(o.status)).length;

  return (
    <div className="admin-section" style={{ borderTop: "none", paddingTop: 0 }}>
      <div className="stat-grid">
        <div className="stat-card"><span className="stat-label">سفارش امروز</span><span className="stat-value mono">{todays.length}</span></div>
        <div className="stat-card"><span className="stat-label">مبلغ خرید امروز</span><span className="stat-value mono">{toman(buySum)}</span></div>
        <div className="stat-card"><span className="stat-label">مبلغ فروش امروز</span><span className="stat-value mono">{toman(sellSum)}</span></div>
        <div className="stat-card"><span className="stat-label">سفارش‌های در جریان</span><span className="stat-value mono">{pending}</span></div>
      </div>
      <p className="pay-note">
        {settings.market.emergencyStop ? "⛔ معاملات به‌طور اضطراری متوقف شده‌اند." :
          isWithinClosedWindow(settings.market.closeStart, settings.market.closeEnd) ? "🔒 بازار در حال حاضر بسته است." : "🟢 بازار باز است."}
      </p>
    </div>
  );
}

function TabPrices({ settings, setSettings, setToast }) {
  const [form, setForm] = useState(() =>
    Object.fromEntries(
      PRODUCTS.map((p) => [
        p.key,
        { ...(settings.products?.[p.key] || {}) },
      ])
    )
  );
  const [openHistory, setOpenHistory] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (key, field, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const save = async () => {
    if (saving) return;

    setSaving(true);
    try {
      const savedState = await api.updatePrices(form);

      setSettings(savedState.settings);
      setForm(
        Object.fromEntries(
          PRODUCTS.map((p) => [
            p.key,
            { ...(savedState.settings.products?.[p.key] || {}) },
          ])
        )
      );
      setToast("تنظیمات قیمت با موفقیت ذخیره شد");
    } catch (error) {
      console.error("Price settings save failed:", error);
      setToast(error?.message || "ذخیره تنظیمات قیمت ناموفق بود");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-section" style={{ borderTop: "none", paddingTop: 0 }}>
      {PRODUCTS.map((p) => {
        const product = form[p.key] || {};

        return (
          <div key={p.key} className="price-edit-card">
            <div className="price-edit-head">
              <span className="purity-name">{p.title}</span>

              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={product.buyActive === true}
                  onChange={(e) =>
                    update(p.key, "buyActive", e.target.checked)
                  }
                  disabled={saving}
                />
                خرید فعال
              </label>

              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={product.sellActive === true}
                  onChange={(e) =>
                    update(p.key, "sellActive", e.target.checked)
                  }
                  disabled={saving}
                />
                فروش فعال
              </label>
            </div>

            <div className="admin-grid">
              <label className="field">
                <span>قیمت خرید (تومان/گرم)</span>
                <input
                  type="number"
                  value={product.buyPrice ?? ""}
                  onChange={(e) => update(p.key, "buyPrice", e.target.value)}
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span>قیمت فروش (تومان/گرم)</span>
                <input
                  type="number"
                  value={product.sellPrice ?? ""}
                  onChange={(e) => update(p.key, "sellPrice", e.target.value)}
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span>حداقل وزن (گرم)</span>
                <input
                  type="number"
                  value={product.minWeight ?? ""}
                  onChange={(e) => update(p.key, "minWeight", e.target.value)}
                  disabled={saving}
                />
              </label>

              <label className="field">
                <span>حداکثر وزن (گرم)</span>
                <input
                  type="number"
                  value={product.maxWeight ?? ""}
                  onChange={(e) => update(p.key, "maxWeight", e.target.value)}
                  disabled={saving}
                />
              </label>
            </div>

            <button
              className="ghost-btn small-btn"
              onClick={() =>
                setOpenHistory(openHistory === p.key ? null : p.key)
              }
              disabled={saving}
            >
              <History size={13} /> تاریخچه قیمت (
              {(settings.products?.[p.key]?.priceHistory || []).length}
              )
            </button>

            {openHistory === p.key && (
              <div className="history-list">
                {(settings.products?.[p.key]?.priceHistory || []).length === 0 && (
                  <span className="pay-note">تاریخچه‌ای ثبت نشده.</span>
                )}

                {(settings.products?.[p.key]?.priceHistory || []).map((h, i) => (
                  <div key={i} className="history-row mono">
                    {fmtTime(h.time)} — خرید {h.buyPrice.toLocaleString("fa-IR")} — فروش{" "}
                    {h.sellPrice.toLocaleString("fa-IR")}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <button className="primary-btn" onClick={save} disabled={saving}>
        {saving ? "در حال ذخیره..." : "ذخیره تنظیمات قیمت"}
      </button>
    </div>
  );
}

  function OrderRow({ order, onStatusChange, onRecordWeight, onFinalizeAmount, onNoteChange, onDelete, onApproveHighWeight, onSaveHighWeightPayment }) {
  const [open, setOpen] = useState(false);
  const [receiptZoomOpen, setReceiptZoomOpen] = useState(false);
  const [finalWeight, setFinalWeight] = useState(order.finalWeight ?? "");
  const [finalPrice, setFinalPrice] = useState(order.finalPricePerGram ?? order.pricePerGram);
  const [note, setNote] = useState(order.adminNote ?? "");
  const initialPayment = getPaymentAccounts(order.bankSnapshot || {});
  const initialDestinations = (() => {
    const count = Math.max(initialPayment.cards.length, initialPayment.shebas.length, initialPayment.account?.number ? 1 : 0, 1);
    return Array.from({ length: count }, (_, i) => ({
      cardNumber: initialPayment.cards[i]?.number || "",
      shebaNumber: initialPayment.shebas[i]?.number || "",
      accountNumber: i === 0 ? (initialPayment.account?.number || "") : "",
      amount: initialPayment.cards[i]?.amount || initialPayment.shebas[i]?.amount || initialPayment.account?.amount || "",
      ownerFirstName: initialPayment.cards[i]?.ownerFirstName || initialPayment.shebas[i]?.ownerFirstName || initialPayment.account?.ownerFirstName || "",
      ownerLastName: initialPayment.cards[i]?.ownerLastName || initialPayment.shebas[i]?.ownerLastName || initialPayment.account?.ownerLastName || "",
    }));
  })();
  const [payment, setPayment] = useState({ destinations: initialDestinations, description: initialPayment.description });
  const [approving, setApproving] = useState(false);
  const statuses = order.type === "buy" ? BUY_STATUSES : SELL_STATUSES;

  const saveWeight = () => { if (Number(finalWeight) > 0) onRecordWeight(order.id, finalWeight); };
  const saveAmount = () => { if (Number(finalPrice) > 0) onFinalizeAmount(order.id, finalPrice); };
  const paymentRows = payment.destinations.filter(v => String(v.cardNumber || v.shebaNumber || v.accountNumber || "").trim());
  const hasPaymentDestination = paymentRows.length > 0;
  const amountValue = (value) => Number(String(value || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/,/g, "")) || 0;
  const paymentTotal = paymentRows.reduce((sum, item) => sum + amountValue(item.amount), 0);
  const hasMissingPaymentAmount = paymentRows.some(item => !(amountValue(item.amount) > 0));
  const hasMissingPaymentOwner = paymentRows.some(item => !String(item.ownerFirstName || "").trim() || !String(item.ownerLastName || "").trim());
  const hasInvalidSheba = paymentRows.some(item => {
    const sheba = String(item.shebaNumber || "").replace(/^IR/i, "").replace(/\D/g, "");
    return sheba.length > 0 && sheba.length !== 24;
  });
  const paymentTotalMatchesOrder = Math.round(paymentTotal) === Math.round(Number(order.total ?? order.approxTotal ?? 0));
  const paymentValidationMessage = hasInvalidSheba
    ? "شماره شبا باید دقیقاً ۲۴ رقم باشد."
    : hasMissingPaymentOwner
    ? "برای هر مقصد پرداخت، نام و نام خانوادگی صاحب حساب را وارد کنید."
    : hasMissingPaymentAmount
      ? "برای هر مقصد پرداخت، مبلغ واریز را وارد کنید."
      : !paymentTotalMatchesOrder
        ? `مجموع مبالغ باید دقیقاً برابر مبلغ سفارش یعنی ${toman(order.total ?? order.approxTotal)} باشد. مجموع فعلی: ${toman(paymentTotal)}`
        : "";

  const approvePayment = async () => {
    if (approving || !hasPaymentDestination || paymentValidationMessage) return;
    setApproving(true);
    try { await onApproveHighWeight(order, payment); } finally { setApproving(false); }
  };
  const savePayment = async () => {
    if (approving || !hasPaymentDestination || paymentValidationMessage) return;
    setApproving(true);
    try { await onSaveHighWeightPayment(order, payment); } finally { setApproving(false); }
  };
  const updateCard = (index, key, value) => setPayment(prev => ({ ...prev, cards: prev.cards.map((v, i) => i === index ? { ...v, [key]: value } : v) }));
  const updateSheba = (index, key, value) => setPayment(prev => ({ ...prev, shebas: prev.shebas.map((v, i) => i === index ? { ...v, [key]: value } : v) }));
  const addCard = () => setPayment(prev => ({ ...prev, cards: [...prev.cards, { number: "", amount: "", ownerFirstName: "", ownerLastName: "" }] }));
  const addSheba = () => setPayment(prev => ({ ...prev, shebas: [...prev.shebas, { number: "", amount: "", ownerFirstName: "", ownerLastName: "" }] }));
  const removeCard = (index) => setPayment(prev => ({ ...prev, cards: prev.cards.length > 1 ? prev.cards.filter((_, i) => i !== index) : [{ number: "", amount: "", ownerFirstName: "", ownerLastName: "" }] }));
  const removeSheba = (index) => setPayment(prev => ({ ...prev, shebas: prev.shebas.length > 1 ? prev.shebas.filter((_, i) => i !== index) : [{ number: "", amount: "", ownerFirstName: "", ownerLastName: "" }] }));

  return (
    <div className="order-row">
      <div className="order-row-top" onClick={() => setOpen(!open)} style={{ cursor: "pointer" }}>
        <span className="mono">{order.id}</span>
        <span className={order.type === "buy" ? "tag tag-buy" : "tag tag-sell"}>{order.type === "buy" ? "خرید" : "فروش"}</span>
        <span className="status-pill">{order.status}</span>
      </div>
      <div className="order-row-mid">
        <span>{PRODUCTS.find((p) => p.key === order.purity)?.title} — {order.weight} گرم</span>
        <span className="mono">{toman(order.total ?? order.approxTotal)}</span>
      </div>
      <div className="order-row-mid">
        <span>{order.name}</span>
        <span className="mono">{order.phone}</span>
      </div>
      <div className="order-row-bottom">
        <span className="date">{fmtTime(order.createdAt)}</span>
        <select value={order.status} onChange={(e) => onStatusChange(order.id, e.target.value)}>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button
  type="button"
  className="ghost-btn small-btn"
  onClick={(e) => {
    e.stopPropagation();
    onDelete(order);
  }}
>
  حذف
</button>
      </div>

      {open && (
        <div className="order-detail">
          <div className="calc-row">
  <span>نام</span>
  <span>{order.firstName || order.name || "-"}</span>
</div>

<div className="calc-row">
  <span>نام خانوادگی</span>
  <span>{order.lastName || "-"}</span>
</div>

<div className="calc-row">
  <span>شماره موبایل</span>
  <span className="mono">{order.phone || "-"}</span>
</div>

<div className="calc-row">
  <span>استان</span>
  <span>{order.province || "-"}</span>
</div>

<div className="calc-row">
  <span>شهر</span>
  <span>{order.city || "-"}</span>
</div>

<div className="calc-row">
  <span>آدرس کامل</span>
  <span>{order.address || "-"}</span>
</div>

<div className="calc-row">
  <span>کد پستی</span>
  <span className="mono">{order.postalCode || "-"}</span>
</div>
          <div className="calc-row"><span>قیمت هر گرم</span><span className="mono">{toman(order.pricePerGram)}</span></div>

          {order.type === "buy" && order.lockExpiresAt && (
            <div className="calc-row">
              <span>اعتبار قیمت تا</span>
              <span className="mono">{fmtTime(order.lockExpiresAt)}</span>
            </div>
          )}

          {order.type === "sell" && order.sellValidUntil && (
            <div className="calc-row">
              <span>اعتبار فروش تا</span>
              <span className="mono">{fmtTime(order.sellValidUntil)}</span>
            </div>
          )}

          {order.receiptImage && (
            <div className="receipt-preview">
              <button
                type="button"
                className="receipt-preview-btn"
                onClick={() => setReceiptZoomOpen(true)}
              >
                <img
                  src={order.receiptImage}
                  alt="رسید"
                  className="receipt-img"
                />
                <span className="receipt-preview-hint">برای مشاهده بزرگ‌تر کلیک کنید</span>
              </button>
              <a
                className="receipt-download-btn"
                href={order.receiptImage}
                download={`receipt-${order.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                دانلود رسید
              </a>
            </div>
          )}

          {receiptZoomOpen && order.receiptImage && (
            <div className="receipt-lightbox" role="dialog" aria-modal="true" aria-label="نمایش بزرگ رسید" onClick={() => setReceiptZoomOpen(false)}>
              <div className="receipt-lightbox-card" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="receipt-lightbox-close"
                  onClick={() => setReceiptZoomOpen(false)}
                  aria-label="بستن"
                >
                  <X size={18} />
                </button>
                <img
                  src={order.receiptImage}
                  alt="رسید بزرگ"
                  className="receipt-lightbox-img"
                />
                <div className="receipt-download-actions">
                  <a
                    className="receipt-download-btn"
                    href={order.receiptImage}
                    download={`receipt-${order.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    دانلود رسید
                  </a>
                  <button
                    type="button"
                    className="receipt-save-photo-btn"
                    onClick={async () => {
                      try {
                        if (navigator.share) {
                          const response = await fetch(order.receiptImage);
                          const blob = await response.blob();
                          const file = new File([blob], `receipt-${order.id}.jpg`, { type: blob.type || "image/jpeg" });
                          if (navigator.canShare?.({ files: [file] })) {
                            await navigator.share({ files: [file], title: "رسید سفارش" });
                            return;
                          }
                        }
                        window.open(order.receiptImage, "_blank", "noopener,noreferrer");
                      } catch (error) {
                        console.error("Receipt photo save/share error:", error);
                      }
                    }}
                  >
                    ذخیره در گالری
                  </button>
                </div>
              </div>
            </div>
          )}

          {order.type === "sell" && (
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="admin-grid">
                <label className="field">
                  <span>وزن نهایی واقعی (گرم)</span>
                  <input
                    type="number"
                    value={finalWeight}
                    onChange={(e) => setFinalWeight(e.target.value)}
                  />
                </label>

                <button className="ghost-btn small-btn" onClick={saveWeight}>
                  ثبت وزن نهایی
                </button>
              </div>

              {order.finalWeight != null && (
                <div className="admin-grid">
                  <label className="field">
                    <span>قیمت نهایی هر گرم</span>
                    <input
                      type="number"
                      value={finalPrice}
                      onChange={(e) => setFinalPrice(e.target.value)}
                    />
                  </label>

                  <button className="ghost-btn small-btn" onClick={saveAmount}>
                    تعیین مبلغ نهایی
                  </button>
                </div>
              )}

              {order.finalTotal != null && (
                <span className="pay-note">
                  مبلغ نهایی: {toman(order.finalTotal)}
                </span>
              )}
            </div>
          )}

          {order.requiresPaymentApproval === true && ["در انتظار تأیید کارشناس", "در انتظار پرداخت"].includes(order.status) && (
            <div className="pay-box" style={{ marginTop: 8 }}>
              <strong>اطلاعات پرداخت این سفارش</strong>
              <p className="pay-note">این اطلاعات فقط برای همین سفارش ذخیره می‌شود و جایگزین حساب پیش‌فرض سایت نمی‌شود.</p>
              {payment.destinations.map((value, index) => (
                <div className="payment-destination-card" key={"destination-" + index}>
                  <div className="payment-destination-title">
                    <strong>اطلاعات حساب برای پرداخت وجه توسط مشتری {index + 1}</strong>
                    {index > 0 && <button type="button" className="ghost-btn small-btn" onClick={() => setPayment(prev => ({ ...prev, destinations: prev.destinations.filter((_, i) => i !== index) }))}>حذف</button>}
                  </div>
                  <div className="admin-grid">
                    <label className="field"><span>شماره کارت</span><input inputMode="numeric" maxLength={19} placeholder="0000-0000-0000-0000" value={value.cardNumber} onChange={(e) => setPayment(prev => ({ ...prev, destinations: prev.destinations.map((v, i) => i === index ? { ...v, cardNumber: formatCardNumber(e.target.value) } : v) }))} /></label>
                    <label className="field"><span>شماره شبا</span><input inputMode="numeric" maxLength={26} value={value.shebaNumber ? `IR${String(value.shebaNumber).replace(/^IR/i, "")}` : "IR"} onChange={(e) => setPayment(prev => ({ ...prev, destinations: prev.destinations.map((v, i) => i === index ? { ...v, shebaNumber: normalizeDigits(e.target.value).replace(/^IR/i, "").replace(/\D/g, "").slice(0, 24) } : v) }))} /></label>
                    <label className="field"><span>شماره حساب</span><input inputMode="numeric" value={value.accountNumber} onChange={(e) => setPayment(prev => ({ ...prev, destinations: prev.destinations.map((v, i) => i === index ? { ...v, accountNumber: e.target.value } : v) }))} /></label>
                    <label className="field"><span>مبلغ (تومان)</span><input inputMode="numeric" type="text" placeholder="مثلاً 60,000,000" value={value.amount} onChange={(e) => setPayment(prev => ({ ...prev, destinations: prev.destinations.map((v, i) => i === index ? { ...v, amount: e.target.value.replace(/[^0-9۰-۹,]/g, "") } : v) }))} />{tomanInWords(value.amount) && <small className="payment-amount-words">{tomanInWords(value.amount)}</small>}</label>
                    <label className="field"><span>نام</span><input value={value.ownerFirstName} onChange={(e) => setPayment(prev => ({ ...prev, destinations: prev.destinations.map((v, i) => i === index ? { ...v, ownerFirstName: e.target.value } : v) }))} /></label>
                    <label className="field"><span>نام خانوادگی</span><input value={value.ownerLastName} onChange={(e) => setPayment(prev => ({ ...prev, destinations: prev.destinations.map((v, i) => i === index ? { ...v, ownerLastName: e.target.value } : v) }))} /></label>
                  </div>
                </div>
              ))}
              <button type="button" className="ghost-btn small-btn" onClick={() => setPayment(prev => ({ ...prev, destinations: [...prev.destinations, { cardNumber: "", shebaNumber: "", accountNumber: "", amount: "", ownerFirstName: "", ownerLastName: "" }] }))}>+ افزودن مقصد پرداخت</button>

              <label className="field"><span>توضیحات پرداخت (اختیاری)</span><textarea className="textarea" rows={2} value={payment.description} onChange={(e) => setPayment({ ...payment, description: e.target.value })} /></label>
              {paymentValidationMessage && (
                <p className="pay-note" style={{ color: "#B42318", margin: 0 }}>{paymentValidationMessage}</p>
              )}
              <button className="primary-btn" onClick={order.status === "در انتظار پرداخت" ? savePayment : approvePayment} disabled={approving || !!paymentValidationMessage || !hasPaymentDestination}>
                {approving ? "در حال ثبت..." : order.status === "در انتظار پرداخت" ? "ثبت اطلاعات پرداخت" : "تأیید سفارش و ثبت اطلاعات پرداخت"}
              </button>
            </div>
          )}

          <label className="field" style={{ marginTop: 8 }}>
            <span>اطلاعات تکمیلی / یادداشت ادمین</span>
            <textarea
              className="textarea"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => onNoteChange(order.id, note)}
            />
          </label>

          <div className="timeline" style={{ marginTop: 8 }}>
            {order.history.map((h, i) => (
              <div className="timeline-row" key={i}>
                <span className="mono">{fmtTime(h.time)}</span>
                <span>{h.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TabOrders({ orders, setOrders, setToast }) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [customDate, setCustomDate] = useState("");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [openDays, setOpenDays] = useState(new Set());
  const pageSize = 50;

  const allStatuses = [...new Set([...BUY_STATUSES, ...SELL_STATUSES])];

  const dayKey = (value) => {
    const d = new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const todayKey = dayKey(new Date());

  const startOfWeek = () => {
    const d = new Date();
    const day = d.getDay();
    const daysFromSaturday = (day + 1) % 7;

    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - daysFromSaturday);

    return d;
  };

  const startOfMonth = () => {
    const d = new Date();

    d.setHours(0, 0, 0, 0);
    d.setDate(1);

    return d;
  };

  const matchesDate = (order) => {
    const d = new Date(order.createdAt);

    if (dateFilter === "all") return true;

    if (dateFilter === "today") {
      return dayKey(d) === todayKey;
    }

    if (dateFilter === "week") {
      return d >= startOfWeek();
    }

    if (dateFilter === "month") {
      return d >= startOfMonth();
    }

    if (dateFilter === "custom") {
      return !customDate || dayKey(d) === customDate;
    }

    return true;
  };

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = orders
    .filter((o) =>
      (typeFilter === "all" || o.type === typeFilter) &&
      (statusFilter === "all" || o.status === statusFilter) &&
      matchesDate(o) &&
      (
        !normalizedQuery ||
        [
          o.id,
          o.name,
          o.firstName,
          o.lastName,
          o.phone,
          o.address
        ]
          .filter(Boolean)
          .some((v) =>
            String(v).toLowerCase().includes(normalizedQuery)
          )
      )
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  );

  const safePage = Math.min(page, totalPages);

  const pageOrders = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [
    typeFilter,
    statusFilter,
    dateFilter,
    customDate,
    query
  ]);

  const grouped = pageOrders.reduce((acc, order) => {
    const key = dayKey(order.createdAt);

    if (!acc[key]) {
      acc[key] = [];
    }

    acc[key].push(order);

    return acc;
  }, {});

  const toggleDay = (key) => {
  setOpenDays((prev) => {
    if (prev.has(key)) {
      return new Set();
    }

    return new Set([key]);
  });
};

  const handleStatusChange = async (id, status) => {
    setOrders(
      await api.updateOrderStatus(id, status)
    );
  };

  const handleApproveHighWeight = async (order, payment) => {
    try {
      const nextOrders = await api.approveHighWeightOrder(order, payment);
      setOrders(nextOrders);
      setToast("سفارش تأیید شد و اطلاعات پرداخت ثبت شد");
    } catch (e) {
      setToast(e.message || "تأیید سفارش ناموفق بود");
    }
  };
  const handleSaveHighWeightPayment = async (order, payment) => {
    try {
      const nextOrders = await api.saveHighWeightPayment(order, payment);
      setOrders(nextOrders);
      setToast("اطلاعات پرداخت سفارش ثبت شد");
    } catch (e) {
      setToast(e.message || "ثبت اطلاعات پرداخت ناموفق بود");
    }
  };
   const handleDeleteOrder = async (order) => {
  if (!window.confirm(`آیا از حذف سفارش ${order.id} مطمئن هستید؟`)) {
    return;
  }

  try {
    const nextOrders = await api.deleteOrder(order);
    setOrders(nextOrders);
    setToast("سفارش با موفقیت حذف شد");
  } catch (e) {
    setToast(e.message || "حذف سفارش ناموفق بود");
  }
};
  const handleRecordWeight = async (id, weight) => {
    setOrders(
      await api.recordFinalWeight(id, weight)
    );
  };

  const handleFinalizeAmount = async (id, price) => {
    setOrders(
      await api.finalizeSellAmount(id, price)
    );
  };

  const handleNoteChange = async (id, note) => {
    setOrders(
      await api.setOrderNote(id, note)
    );
  };

  const labelForDay = (key) => {
    const [y, m, d] = key
      .split("-")
      .map(Number);

    const date = new Date(
      y,
      m - 1,
      d
    );

    const label = date.toLocaleDateString(
      "fa-IR",
      {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }
    );

    if (key === todayKey) {
      return `امروز — ${label}`;
    }

    const yesterday = new Date();
    yesterday.setDate(
      yesterday.getDate() - 1
    );

    if (key === dayKey(yesterday)) {
      return `دیروز — ${label}`;
    }

    return label;
  };

  return (
    <div
      className="admin-section"
      style={{
        borderTop: "none",
        paddingTop: 0
      }}
    >

      {/* Order search/filter card */}
      <div
        style={{
          marginBottom: 10,
          border: "1px solid rgba(25,32,40,.08)",
          borderRadius: 13,
          background: "#FFFFFF",
          boxShadow: "0 3px 12px rgba(25,32,40,.04)",
          overflow: "hidden"
        }}
      >
        <button
          type="button"
          className="ghost-btn small-btn"
          onClick={() => setSearchOpen((prev) => !prev)}
          style={{
            width: "100%",
            minHeight: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            border: 0,
            borderRadius: 0,
            background: "transparent"
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
            <Search size={15} />
            جستجوی سفارش
          </span>
          <span>{searchOpen ? "−" : "+"}</span>
        </button>

        {searchOpen && (
          <div
            style={{
              padding: "0 12px 12px",
              borderTop: "1px solid rgba(25,32,40,.07)"
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 8,
                paddingTop: 12
              }}
            >
              <label className="field" style={{ margin: 0 }}>
                <span>کد، نام یا تلفن</span>
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="کد، نام یا تلفن"
                />
              </label>

              <label className="field" style={{ margin: 0 }}>
                <span>نوع</span>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">همه</option>
                  <option value="buy">خرید</option>
                  <option value="sell">فروش</option>
                </select>
              </label>

              <label className="field" style={{ margin: 0 }}>
                <span>وضعیت</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">همه</option>
                  {allStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field" style={{ margin: 0 }}>
                <span>بازه زمانی</span>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option value="all">همه سفارش‌ها</option>
                  <option value="today">امروز</option>
                  <option value="week">این هفته</option>
                  <option value="month">این ماه</option>
                  <option value="custom">انتخاب تاریخ</option>
                </select>
              </label>

              {dateFilter === "custom" && (
                <label className="field" style={{ margin: 0 }}>
                  <span>تاریخ موردنظر</span>
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                  />
                </label>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Result count */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          marginBottom: 10
        }}
      >
        <span className="pay-note">
          {filtered.length.toLocaleString("fa-IR")}
          {" "}سفارش
        </span>

        <span className="pay-note">
          نمایش{" "}
          {filtered.length
            ? (
                (safePage - 1) *
                  pageSize +
                1
              ).toLocaleString("fa-IR")
            : "۰"}
          {"–"}
          {Math.min(
            safePage * pageSize,
            filtered.length
          ).toLocaleString("fa-IR")}
          {" "}از{" "}
          {filtered.length.toLocaleString("fa-IR")}
        </span>
      </div>

      {/* Orders */}
      <div className="orders-list">

        {filtered.length === 0 && (
          <p className="pay-note">
            سفارشی با این فیلترها یافت نشد.
          </p>
        )}

        {Object.entries(grouped).map(
          ([key, dayOrders]) => {

            const isOpen =
              key === todayKey ||
              openDays.has(key) ||
              !!query.trim() ||
              dateFilter === "custom";

            return (
              <div
                key={key}
                style={{ marginBottom: 10 }}
              >

                {/* Date header */}
                <button
                  type="button"
                  onClick={() =>
                    toggleDay(key)
                  }
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent:
                      "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    border:
                      "1px solid rgba(127,127,127,.2)",
                    borderRadius: 10,
                    background:
                      "transparent",
                    color: "inherit",
                    cursor: "pointer",
                    font: "inherit"
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700
                    }}
                  >
                    {isOpen
                      ? "⌄"
                      : "›"}{" "}
                    {labelForDay(key)}
                  </span>

                  <span className="pay-note">
                    {dayOrders.length.toLocaleString(
                      "fa-IR"
                    )}
                    {" "}سفارش
                  </span>
                </button>

                {/* Orders of this date */}
                {isOpen &&
                  dayOrders.map((o) => (
                    <OrderRow
                      key={o.id}
                      order={o}
                      onStatusChange={
                        handleStatusChange
                      }
                      onRecordWeight={
                        handleRecordWeight
                      }
                      onFinalizeAmount={
                        handleFinalizeAmount
                      }
                      onNoteChange={
                        handleNoteChange
                      }
                      onDelete={
  handleDeleteOrder
}
                      onApproveHighWeight={
                        handleApproveHighWeight
                      }
                      onSaveHighWeightPayment={
                        handleSaveHighWeightPayment
                      }
                    />
                  ))}

              </div>
            );
          }
        )}

      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 6,
            marginTop: 12,
            flexWrap: "wrap"
          }}
        >

          <button
            className="ghost-btn small-btn"
            disabled={safePage === 1}
            onClick={() =>
              setPage(
                Math.max(
                  1,
                  safePage - 1
                )
              )
            }
          >
            قبلی
          </button>

          {Array.from(
            {
              length: totalPages
            },
            (_, i) => i + 1
          )
            .slice(
              Math.max(
                0,
                safePage - 3
              ),
              safePage + 2
            )
            .map((p) => (
              <button
                key={p}
                className={
                  p === safePage
                    ? "primary-btn small-btn"
                    : "ghost-btn small-btn"
                }
                onClick={() =>
                  setPage(p)
                }
              >
                {p}
              </button>
            ))}

          <button
            className="ghost-btn small-btn"
            disabled={
              safePage === totalPages
            }
            onClick={() =>
              setPage(
                Math.min(
                  totalPages,
                  safePage + 1
                )
              )
            }
          >
            بعدی
          </button>

        </div>
      )}

    </div>
  );
}
function TabCustomers({ orders }) {
  const map = {};
  orders.forEach((o) => {
    const k = o.phone;
    if (!map[k]) map[k] = { name: o.name, phone: o.phone, count: 0, buyTotal: 0, sellTotal: 0 };
    map[k].name = o.name;
    map[k].count += 1;
    if (o.type === "buy") map[k].buyTotal += o.total || 0;
    else map[k].sellTotal += o.finalTotal ?? o.approxTotal ?? 0;
  });
  const customers = Object.values(map).sort((a, b) => b.count - a.count);
  return (
    <div className="admin-section" style={{ borderTop: "none", paddingTop: 0 }}>
      {customers.length === 0 && <p className="pay-note">هنوز مشتری‌ای ثبت نشده.</p>}
      <div className="orders-list">
        {customers.map((c) => (
          <div className="order-row" key={c.phone}>
            <div className="order-row-top"><span>{c.name}</span><span className="mono">{c.phone}</span></div>
            <div className="order-row-mid"><span>تعداد سفارش: {c.count}</span></div>
            <div className="order-row-mid"><span className="mono">خرید: {toman(c.buyTotal)}</span><span className="mono">فروش: {toman(c.sellTotal)}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TabMarket({ settings, setSettings, setToast }) {
  const [form, setForm] = useState(settings.market);
const [dirty, setDirty] = useState(false);

useEffect(() => {
  if (!dirty) {
    setForm(settings.market);
  }
}, [settings.market, dirty]);

  const save = async () => {
  try {
    const next = await api.updateMarket({
      closeStart: form.closeStart,
      closeEnd: form.closeEnd,
      buyEnabled: form.buyEnabled,
      sellEnabled: form.sellEnabled,
      emergencyStop: form.emergencyStop,
    });

    setSettings(next);
    setForm(next.market);
    setDirty(false);
    setToast("تنظیمات بازار ذخیره شد");
  } catch (error) {
    console.error("Update market failed:", error);
    setToast(error?.message || "ذخیره تنظیمات بازار ناموفق بود");
  }
};
  const toggleEmergency = async () => {
    const next = await api.setEmergencyStop(!form.emergencyStop);
    setSettings(next);
    setForm(next.market);
    setToast(
      next.market.emergencyStop
        ? "معاملات متوقف شد"
        : "معاملات دوباره فعال شد"
    );
  };

  return (
    <div
      className="admin-section"
      style={{ borderTop: "none", paddingTop: 0 }}
    >
      <div className="admin-grid">
        <label className="field">
          <span>ساعت شروع بسته بودن</span>
          <input
            type="time"
            value={form.closeStart}
            onChange={(e) => {
  setDirty(true);
  setForm({ ...form, closeStart: e.target.value });
}}
          />
        </label>

        <label className="field">
          <span>ساعت پایان بسته بودن</span>
          <input
            type="time"
            value={form.closeEnd}
            onChange={(e) => {
  setDirty(true);
  setForm({ ...form, closeEnd: e.target.value });
}}
          />
        </label>
      </div>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={form.buyEnabled}
          onChange={(e) => {
  setDirty(true);
  setForm({ ...form, buyEnabled: e.target.checked });
}}
        />
        خرید فعال باشد
      </label>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={form.sellEnabled}
          
          onChange={(e) => {
  setDirty(true);
  setForm({ ...form, sellEnabled: e.target.checked });
}}
        />
        فروش فعال باشد
      </label>

      <button className="primary-btn" onClick={save}>
        ذخیره تنظیمات بازار
      </button>

      <div className="danger-zone">
        <span className="pay-label">توقف اضطراری معاملات</span>

        <p className="pay-note">
          با فعال کردن این گزینه، خرید و فروش فوراً و مستقل از ساعات بازار
          متوقف می‌شود.
        </p>

        <button
          className={
            form.emergencyStop
              ? "primary-btn danger-btn-active"
              : "danger-btn"
          }
          onClick={toggleEmergency}
        >
          <AlertTriangle size={14} />
          {form.emergencyStop
            ? "لغو توقف اضطراری"
            : "توقف اضطراری معاملات"}
        </button>
      </div>
    </div>
  );
}

function TabSettings({ settings, setSettings, setToast }) {
  const [lockMinutes, setLockMinutes] = useState(settings.priceLockMinutes);
  const [sellDays, setSellDays] = useState(settings.sellValidityDays);
  const [receiptDeadlineMinutes, setReceiptDeadlineMinutes] = useState(settings.receiptDeadlineMinutes ?? 30);
  const [highWeightThreshold, setHighWeightThreshold] = useState(settings.highWeightThreshold ?? 10);
  const [sellAddress, setSellAddress] = useState(settings.sellAddress);
  const [bank, setBank] = useState(settings.bank);
  const [analysisEnabled, setAnalysisEnabled] = useState(settings.liveAnalysisEnabled !== false);

  useEffect(() => {
    setAnalysisEnabled(settings.liveAnalysisEnabled !== false);
  }, [settings.liveAnalysisEnabled]);

  const toggleAnalysis = async (enabled) => {
    setAnalysisEnabled(enabled);
    try {
      const saved = await api.updateAnalysisVisibility(enabled);
      setSettings((prev) => ({ ...prev, liveAnalysisEnabled: saved }));
      setToast(saved ? "کارت تحلیل فعال شد" : "کارت تحلیل خاموش شد");
    } catch (error) {
      setAnalysisEnabled(!enabled);
      setToast(error?.message || "ذخیره وضعیت کارت تحلیل ناموفق بود");
    }
  };

  const save = async () => {
    const patch = {
      priceLockMinutes: Number(lockMinutes) || 5,
      sellValidityDays: Number(sellDays) || 3,
      sellAddress, bank,
    };
    await api.updateHighWeightThreshold(Number(highWeightThreshold) || 10);
    await api.updateReceiptDeadlineMinutes(Number(receiptDeadlineMinutes) || 30);
    const next = await api.updateSystemSettings(patch);
    setSettings(next);
    setToast("تنظیمات ذخیره شد");
  };

  return (
    <div className="admin-section" style={{ borderTop: "none", paddingTop: 0 }}>
      <h3>قفل قیمت و اعتبار فروش</h3>
      <div className="admin-grid">
        <label className="field"><span>مدت اعتبار قیمت پس از ثبت سفارش (دقیقه)</span>
          <select value={lockMinutes} onChange={(e) => setLockMinutes(e.target.value)}>
            {[2, 3, 5, 10].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label className="field"><span>مهلت تحویل ساچمه پس از ثبت فروش (روز)</span><input type="number" value={sellDays} onChange={(e) => setSellDays(e.target.value)} /></label>
        <label className="field"><span>سفارش‌های خرید بالاتر از این وزن، نیازمند تأیید دستی هستند (گرم)</span><input type="number" min="0.001" step="0.001" value={highWeightThreshold} onChange={(e) => setHighWeightThreshold(e.target.value)} /></label>
        <label className="field"><span>مهلت ارسال فیش پرداخت (دقیقه)</span><input type="number" min="5" max="120" step="1" value={receiptDeadlineMinutes} onChange={(e) => setReceiptDeadlineMinutes(e.target.value)} /><small style={{ color: "#87929D", lineHeight: 1.7 }}>بین ۵ تا ۱۲۰ دقیقه</small></label>
      </div>

      <h3>نمایش بخش‌های سایت</h3>
      <label className="toggle-row">
        <input type="checkbox" checked={analysisEnabled} onChange={(e) => toggleAnalysis(e.target.checked)} />
        نمایش کارت تحلیل روزانه
      </label>

      <h3>آدرس دریافت ساچمه</h3>
      <textarea className="textarea" rows={2} value={sellAddress} onChange={(e) => setSellAddress(e.target.value)} />

      <h3>اطلاعات حساب بانکی</h3>
      <div className="admin-grid">
        <label className="field"><span>شماره کارت</span><input inputMode="numeric" value={bank.cardNumber} onChange={(e) => setBank({ ...bank, cardNumber: e.target.value })} /></label>
        <label className="field"><span>شماره حساب</span><input inputMode="numeric" value={bank.accountNumber} onChange={(e) => setBank({ ...bank, accountNumber: e.target.value })} /></label>
        <label className="field"><span>شماره شبا (بدون IR)</span><input inputMode="numeric" value={bank.sheba} onChange={(e) => setBank({ ...bank, sheba: e.target.value })} /></label>
        <label className="field"><span>نام صاحب حساب</span><input value={bank.ownerName} onChange={(e) => setBank({ ...bank, ownerName: e.target.value })} /></label>
      </div>

      <button className="primary-btn" onClick={save}>ذخیره تنظیمات</button>
      <p className="admin-footnote"><Package size={14} /> ورود پنل مدیریت با Supabase Authentication و سطح دسترسی مدیر انجام می‌شود.</p>
    </div>
  );
}
function TabSupport({ settings, setSettings, setToast }) {
  const [support, setSupport] = useState({
    landline: settings.support?.landline || "",
    mobile: settings.support?.mobile || "",
    whatsapp: settings.support?.whatsapp || "",
    telegram: settings.support?.telegram || "",
    instagram: settings.support?.instagram || "",
    address: settings.support?.address || "",
  });

  const save = async () => {
    try {
      const patch = {
        support: {
          landline: support.landline.trim(),
          mobile: support.mobile.trim(),
          whatsapp: support.whatsapp.trim(),
          telegram: support.telegram.trim(),
          instagram: support.instagram.trim(),
          address: support.address.trim(),
        },
      };

      const next = await api.updateSupportSettings(patch.support);
      setSettings(next);
      setToast("اطلاعات پشتیبانی ذخیره شد");
    } catch (e) {
      console.error(e);
      setToast("ذخیره اطلاعات پشتیبانی ناموفق بود");
    }
  };

  return (
    <div
  className="admin-section support-admin-section"
  style={{ borderTop: "none", paddingTop: 0, color: "#000" }}
>
      <h3>اطلاعات پشتیبانی</h3>

      <div className="admin-grid">

        <label className="field">
          <span>تلفن ثابت</span>
          <input
            value={support.landline}
            onChange={(e) =>
              setSupport({ ...support, landline: e.target.value })
            }
            placeholder="مثلاً ۰۲۸..."
            inputMode="numeric"
          />
        </label>

        <label className="field">
          <span>شماره موبایل</span>
          <input
            value={support.mobile}
            onChange={(e) =>
              setSupport({ ...support, mobile: e.target.value })
            }
            placeholder="مثلاً ۰۹..."
            inputMode="numeric"
          />
        </label>

        <label className="field">
          <span>واتساپ</span>
          <input
            value={support.whatsapp}
            onChange={(e) =>
              setSupport({ ...support, whatsapp: e.target.value })
            }
            placeholder="شماره واتساپ"
            inputMode="numeric"
          />
        </label>

        <label className="field">
          <span>تلگرام</span>
          <input
            value={support.telegram}
            onChange={(e) =>
              setSupport({ ...support, telegram: e.target.value })
            }
            placeholder="@username"
          />
        </label>

        <label className="field">
          <span>اینستاگرام</span>
          <input
            value={support.instagram}
            onChange={(e) =>
              setSupport({ ...support, instagram: e.target.value })
            }
            placeholder="@username"
          />
        </label>

        <label className="field">
          <span>آدرس</span>
          <input
            value={support.address}
            onChange={(e) => setSupport({ ...support, address: e.target.value })}
            placeholder="نشانی کامل محل فعالیت"
          />
        </label>

      </div>

      <button className="primary-btn" onClick={save}>
        ذخیره اطلاعات پشتیبانی
      </button>
    </div>
  );
}
function TabLog({ log }) {
  return (
    <div className="admin-section" style={{ borderTop: "none", paddingTop: 0 }}>
      {log.length === 0 && <p className="pay-note">هنوز فعالیتی ثبت نشده.</p>}
      <div className="orders-list">
        {log.map((l, i) => (
          <div className="order-row" key={i}>
            <div className="order-row-top"><span className="mono">{fmtTime(l.time)}</span><span className="tag tag-buy">{l.action}</span></div>
            <div className="order-row-mid"><span>{l.detail}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TabBackup({ setSettings, setOrders, setToast }) {
  const download = async () => {
    try {
      const data = JSON.stringify(await api.exportBackup(), null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `meead-backup-${Date.now()}.json`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToast("فایل پشتیبان دانلود شد");
    } catch (e) {
      setToast("دانلود پشتیبان ناموفق بود");
    }
  };

  
const restore = async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      const state = await api.restoreBackup(data);

      setSettings(state.settings);
      setOrders(state.orders);
      setToast("بازیابی با موفقیت انجام شد");
    } catch (e) {
      console.error("Backup restore failed:", e);

      const message =
        e?.message ||
        e?.error_description ||
        e?.details ||
        "بازیابی نسخه پشتیبان ناموفق بود";

      setToast(message);
    }
  };
  return (
    <div className="admin-section" style={{ borderTop: "none", paddingTop: 0 }}>
      <p className="pay-note">
        این یک پشتیبان‌گیری دستی و ساده (خروجی/ورودی فایل JSON) است — برای بکاپ خودکار و امن در محلی جدا از سرور، به زیرساخت بک‌اند واقعی نیاز است.
      </p>
      <button className="primary-btn" onClick={download}>دانلود نسخه پشتیبان</button>
      <label className="upload-btn"><Upload size={14} /> بازیابی از فایل
        <input type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && restore(e.target.files[0])} />
      </label>
    </div>
  );
}

/* --------------------------------- Styles ---------------------------------- */

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;700;900&family=JetBrains+Mono:wght@400;600;700&display=swap');

      * { box-sizing: border-box; }
      .app-root { min-height: 100vh; background: linear-gradient(175deg, #F6F7F8 0%, #EDEFF1 100%); color: #1E242B; font-family: 'Vazirmatn', sans-serif; padding-bottom: 40px; }
      .mono { font-family: 'JetBrains Mono', monospace; direction: ltr; unicode-bidi: plaintext; }
      .loading-screen { display:flex; align-items:center; justify-content:center; height:100vh; color:#7A8494; }

      .app-header { display:grid; grid-template-columns: 36px 1fr 36px; align-items:center; gap: 8px; padding: 14px 18px; border-bottom: 1px solid rgba(30,40,50,0.07); position: sticky; top:0; backdrop-filter: blur(10px); background: rgba(246,247,248,0.88); z-index: 10; }
      .header-date-strip { max-width:480px; margin:0 auto; padding:7px 16px 8px; border-bottom:1px solid rgba(30,40,50,.055); background:rgba(255,255,255,.42); color:#596572; text-align:center; font-variant-numeric:tabular-nums; }
      .header-date-primary { display:flex; align-items:center; justify-content:center; gap:12px; flex-wrap:wrap; font-size:11px; font-weight:600; line-height:1.8; }
      .header-date-clock { display:inline-flex; align-items:center; gap:4px; color:#A9803A; font-size:11px; font-weight:700; direction:ltr; }
      .header-date-secondary { margin-top:1px; color:#929AA3; font-size:9px; line-height:1.5; letter-spacing:.1px; }
      .header-spacer { width: 36px; height: 36px; }
      .brand { display:flex; flex-direction:column; align-items:center; justify-self:center; gap: 4px; text-align:center; }
      .brand-text { display:flex; flex-direction:column; align-items:center; }
      .brand-name { font-size: 11.5px; letter-spacing: 1.6px; color:#A9803A; font-weight:800; }
      .brand-sub { font-size: 12.5px; color:#1E242B; font-weight:600; margin-top: 2px; }

      .icon-btn { width: 34px; height: 34px; border-radius: 999px; border: 1px solid rgba(30,40,50,0.1); background:#FFFFFF; color:#667085; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:0.15s; }
      .icon-btn:hover { border-color:#A9803A; color:#A9803A; }

      .app-main { max-width: 480px; margin: 0 auto; padding: 18px 15px 0; }

      .market-analysis-isolated { margin-top:16px; padding:15px; border:1px solid rgba(169,128,58,.20); border-radius:14px; background:linear-gradient(180deg,#fff 0%,#faf9f6 100%); box-shadow:0 4px 16px rgba(25,32,40,.05); }
      .market-analysis-isolated-head { display:flex; align-items:center; justify-content:space-between; gap:12px; padding-bottom:11px; border-bottom:1px solid rgba(25,32,40,.07); color:#A9803A; }
      .market-analysis-isolated-head h2 { margin:3px 0 2px; color:#252B33; font-size:15px; }
      .market-analysis-isolated-head p { margin:0; color:#8A949E; font-size:10.5px; }
      .market-analysis-isolated-kicker-row { display:flex; align-items:center; justify-content:space-between; gap:10px; }\n      .market-analysis-isolated-kicker { color:#A9803A; font-size:10px; font-weight:800; }\n      .market-analysis-isolated-date { color:#8A949E; font-size:9.5px; font-weight:700; white-space:nowrap; }\n      .market-analysis-isolated-brand { color:#A9803A; font-weight:800; }
      .market-analysis-isolated-list { display:flex; flex-direction:column; gap:9px; margin-top:11px; }
      .market-analysis-isolated-item { padding:11px; border:1px solid rgba(25,32,40,.07); border-radius:11px; background:#fff; }
      .market-analysis-isolated-item-head { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; }
      .market-analysis-isolated-item-head div { display:flex; flex-direction:column; gap:3px; }
      .market-analysis-isolated-item-head strong { color:#303840; font-size:12px; }
      .market-analysis-isolated-item-head span:not(.market-analysis-isolated-bias) { color:#89939D; font-size:10px; }
      .market-analysis-isolated-bias { padding:4px 7px; border-radius:999px; font-size:9px; font-weight:800; }
      .market-analysis-isolated-bias.bullish { background:rgba(18,145,91,.10); color:#12915B; }
      .market-analysis-isolated-bias.bearish { background:rgba(214,72,63,.10); color:#D6483F; }
      .market-analysis-isolated-bias.neutral { background:rgba(169,128,58,.10); color:#A9803A; }
      .market-analysis-isolated-item p { margin:8px 0; color:#596572; font-size:10.5px; line-height:1.9; }
      .market-analysis-isolated-levels { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
      .market-analysis-isolated-levels span { padding:7px 8px; border-radius:8px; background:#F7F8F9; color:#87919B; font-size:9.5px; }
      .market-analysis-isolated-levels b { display:block; margin-top:2px; color:#303840; font-size:10.5px; }
      .market-analysis-isolated-driver,.market-analysis-isolated-risk { margin-top:7px; color:#69737D; font-size:9.5px; line-height:1.8; }
      .market-analysis-isolated-driver b { color:#A9803A; }
      .market-analysis-isolated-risk b { color:#D6483F; }

      .market-banner { display:flex; align-items:center; gap:8px; padding: 10px 14px; border-radius: 12px; font-size: 12.5px; font-weight:600; margin-bottom: 12px; }
      .banner-closed { background: rgba(214,72,63,0.1); color:#B23A31; }
      .banner-open { background: rgba(18,145,91,0.1); color:#0F7A4C; }
      .banner-danger { background: rgba(214,72,63,0.15); color:#B23A31; }

      .update-row { display:flex; justify-content:space-between; font-size:11.5px; color:#93A0AF; padding: 0 2px 14px; }

      .section-hint { font-size:10px; font-weight:500; color:#98A2B3; margin-inline-start:8px; }
      @media (max-width:420px) { .section-hint { font-size:9px; margin-inline-start:5px; } }
      .section-head { display:flex; align-items:center; justify-content:space-between; padding: 4px 2px 10px; }
      .section-title { font-size:14px; font-weight:800; color:#1E242B; }
      .section-caption { font-size: 11px; color:#93A0AF; }
      .twenty-four-chart-card {
        background:#FFFFFF;
        border:1px solid rgba(30,40,50,0.06);
        border-radius:16px;
        padding:14px;
        margin-bottom:18px;
        box-shadow:0 1px 3px rgba(20,30,45,0.04);
      }

      .twenty-four-chart-head {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:12px;
      }

      .twenty-four-chart-title {
        font-size:13px;
        font-weight:800;
        color:#1E242B;
      }

      .twenty-four-chart-subtitle {
        margin-top:3px;
        font-size:10.5px;
        color:#93A0AF;
      }

      .twenty-four-chart-badge {
        flex-shrink:0;
        font-size:10px;
        font-weight:700;
        color:#A9803A;
        background:rgba(169,128,58,0.10);
        border:1px solid rgba(169,128,58,0.16);
        border-radius:999px;
        padding:4px 9px;
      }

      .twenty-four-chart-online {
        display:flex;
        align-items:center;
        gap:5px;
        padding:4px 8px;
        border-radius:999px;
        background:#F6F7F8;
        border:1px solid rgba(30,40,50,0.08);
        color:#667085;
        font-size:10px;
        font-weight:700;
        white-space:nowrap;
      }

      .twenty-four-chart-online-dot {
        width:6px;
        height:6px;
        border-radius:50%;
        background:#A0A9B5;
        flex:0 0 auto;
      }

      .twenty-four-chart-online-dot.is-online {
        background:#12915B;
        box-shadow:0 0 0 2px rgba(18,145,91,0.10);
      }

      .twenty-four-chart-swipe-hint {
        margin:-5px 0 8px;
        text-align:center;
        font-size:9px;
        color:#A0A9B5;
        user-select:none;
        touch-action:none;
      }

      .twenty-four-chart-nav {
        display:flex;
        justify-content:center;
        align-items:center;
        gap:7px;
        margin-top:8px;
      }

      .twenty-four-chart-dot {
        width:7px;
        height:7px;
        padding:0;
        border:0;
        border-radius:50%;
        background:#CBD1D7;
        cursor:pointer;
        transition:transform .18s ease, background .18s ease;
      }

      .twenty-four-chart-dot.is-active {
        background:#7D8792;
        transform:scale(1.35);
      }

      .twenty-four-chart-area {
        position:relative;
        height:178px;
        overflow:hidden;
        border-radius:12px;
        background:#F8F9FA;
        border:1px solid rgba(30,40,50,0.055);
      }

      .twenty-four-chart-grid {
        position:absolute;
        inset:12px 12px 30px;
        display:flex;
        flex-direction:column;
        justify-content:space-between;
        pointer-events:none;
      }

      .twenty-four-chart-grid span {
        display:block;
        width:100%;
        border-top:1px dashed rgba(30,40,50,0.09);
      }

      .twenty-four-chart-empty {
        position:absolute;
        inset:30px 0 38px;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        gap:7px;
        color:#93A0AF;
        font-size:11px;
      }

      .twenty-four-chart-empty-icon {
        width:30px;
        height:30px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:9px;
        background:#FFFFFF;
        border:1px solid rgba(30,40,50,0.08);
        color:#A9803A;
        font-size:18px;
      }

      .twenty-four-chart-axis {
        position:absolute;
        left:12px;
        right:12px;
        bottom:9px;
        display:flex;
        justify-content:space-between;
        direction:ltr;
        color:#A0A9B5;
        font-size:9px;
      }

      .bars-head { margin-top: 24px; }

      .purity-list { display:flex; flex-direction:column; gap: 12px; }
      .purity-card { background:#FFFFFF; border:1px solid rgba(30,40,50,0.06); border-radius:16px; padding: 14px; box-shadow: 0 1px 3px rgba(20,30,45,0.04); }
      .purity-card-head { display:flex; align-items:center; gap:10px; margin-bottom: 12px; }
      .purity-card-body { display:flex; flex-direction:column; gap:4px; }
      .purity-name { font-size: 13px; font-weight:700; color:#1E242B; }
      .purity-chip { font-size: 10.5px; color:#93A0AF; }

      .stamp-badge { width: 40px; height: 40px; border-radius: 50%; flex-shrink:0; display:flex; align-items:center; justify-content:center; background: radial-gradient(circle at 35% 30%, #3A424C, #1B1F25); border: 2px solid #A9803A; color:#EADFC3; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:9.5px; }

      .price-split { display:flex; gap: 10px; }
      .price-half { flex:1; display:flex; flex-direction:column; align-items:center; gap:5px; border-radius:12px; padding: 11px 6px; cursor:pointer; font-family:inherit; border:1px solid transparent; box-shadow: 0 3px 0 rgba(25,35,45,0.09), 0 5px 12px rgba(25,35,45,0.05); transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease; -webkit-tap-highlight-color: transparent; }
      .price-half:hover { transform: translateY(-2px); box-shadow: 0 5px 0 rgba(25,35,45,0.08), 0 8px 16px rgba(25,35,45,0.08); }
      .price-half:active { transform: translateY(1px); box-shadow: 0 1px 0 rgba(25,35,45,0.08), 0 2px 5px rgba(25,35,45,0.04); }
      .half-buy { background: rgba(18,145,91,0.12); border-color: rgba(18,145,91,0.25); }
      .half-buy:hover { border-color:#12915B; }
      .half-buy .half-label { color:#12915B; }
      .half-sell { background: rgba(214,72,63,0.12); border-color: rgba(214,72,63,0.25); }
      .half-sell:hover { border-color:#D6483F; }
      .half-sell .half-label { color:#D6483F; }
      .half-off { opacity: 0.5; }
      .half-label { font-size:10.5px; font-weight:700; display:flex; align-items:center; gap:4px; }
      .half-price { font-size:14.5px; font-weight:800; color:#1E242B; }
      .half-unit { font-size:9px; color:#93A0AF; }

      .bars-row { display:flex; gap: 12px; }
      .bar-card { flex:1; display:flex; flex-direction:column; align-items:center; gap:8px; background:#FFFFFF; border:1px dashed rgba(30,40,50,0.14); border-radius:14px; padding: 14px 10px; font-size:12px; color:#93A0AF; }
      .soon-ribbon { font-size:10px; padding:3px 9px; border-radius:999px; background: rgba(169,128,58,0.12); color:#A9803A; }

      .track-link { display:flex; align-items:center; gap:6px; justify-content:center; width:100%; margin-top:20px; background:none; border:1px dashed rgba(30,40,50,0.15); color:#667085; padding: 12px; border-radius: 12px; font-family:inherit; font-size:12.5px; cursor:pointer; }

      .panel { background:#FFFFFF; border:1px solid rgba(30,40,50,0.06); border-radius:18px; padding: 20px 16px; display:flex; flex-direction:column; gap:12px; margin-bottom:24px; box-shadow: 0 1px 3px rgba(20,30,45,0.04); }
      .back-link { display:flex; align-items:center; gap:4px; background:none; border:none; color:#7A8494; font-family:inherit; font-size:13px; cursor:pointer; padding:0; align-self:flex-start; }
      .panel-title { font-size:16.5px; font-weight:800; margin:0; color:#1E242B; }
      .panel-sub { font-size:12px; font-weight:700; }
      .panel-sub.tone-buy { color:#12915B; }
      .panel-sub.tone-sell { color:#D6483F; }

      .countdown { display:flex; align-items:center; gap:6px; font-size:12px; color:#667085; background:#F6F7F8; padding:8px 10px; border-radius:10px; width:fit-content; }
      .countdown-warn { color:#D6483F; background: rgba(214,72,63,0.08); }
      .expired-box { display:flex; align-items:center; justify-content:space-between; gap:10px; background: rgba(214,72,63,0.08); color:#B23A31; padding:10px 12px; border-radius:10px; font-size:12.5px; }

      .field { display:flex; flex-direction:column; gap:6px; font-size:12px; color:#667085; }
      .field input, .textarea, select { background:#F6F7F8; border:1px solid rgba(30,40,50,0.1); border-radius:10px; padding:10px 12px; color:#1E242B; font-family:'JetBrains Mono', monospace; font-size:13.5px; direction:ltr; text-align:right; width:100%; box-sizing:border-box; max-width:100%; }
      .field input:focus, .textarea:focus { outline:none; border-color:#A9803A; }
      .textarea { font-family:'Vazirmatn', sans-serif; direction:rtl; text-align:right; width:100%; resize:vertical; }
      .field-pair { display:grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap:10px; }
      .error-text { color:#D6483F; font-size:11.5px; }

      .calc-row { display:flex; justify-content:space-between; align-items:center; font-size:13px; color:#667085; padding:3px 0; }
      .calc-row.total { border-top: 1px dashed rgba(30,40,50,0.12); margin-top:4px; padding-top:10px; font-weight:800; color:#1E242B; font-size:14.5px; }

      .sell-warning { background: rgba(214,72,63,0.08); color:#8A342C; font-size:11.5px; line-height:1.9; padding:10px 12px; border-radius:10px; }

      .primary-btn { background: linear-gradient(145deg,#232A33,#12161C); color:#F6F7F8; border:none; border-radius:12px; padding:13px; font-family:inherit; font-weight:700; font-size:13.5px; cursor:pointer; transition:0.15s; }
      .primary-btn:disabled { opacity:0.5; cursor:not-allowed; }
      .primary-btn:hover:not(:disabled) { filter:brightness(1.15); }
      .ghost-btn { background:transparent; border:1px solid rgba(30,40,50,0.15); color:#667085; border-radius:12px; padding:13px; font-family:inherit; cursor:pointer; font-size:13px; }
      .small-btn { padding: 8px 12px; font-size: 11.5px; display:flex; align-items:center; gap:6px; width: fit-content; }
      .btn-row { display:flex; gap:10px; }
      .btn-row .primary-btn, .btn-row .ghost-btn { flex:1; }

      .confirm { align-items:center; text-align:center; }
      .confirm-icon { color:#12915B; }
      .order-code { color:#7A8494; font-size:12.5px; }
      .confirm-summary { width:100%; background:#F6F7F8; border-radius:12px; padding:12px 14px; }
      .pay-box { width:100%; display:flex; flex-direction:column; gap:8px; align-items:flex-start; text-align:right; }
      .pay-label { font-size:12.5px; color:#667085; font-weight:700; }
      .card-number-row { display:flex; align-items:center; gap:8px; background:#F6F7F8; border:1px solid rgba(30,40,50,0.1); border-radius:10px; padding:10px 12px; width:100%; justify-content:space-between; }
      .card-number { font-size:14.5px; letter-spacing:1px; }
      .pay-note { font-size:11.5px; color:#7A8494; line-height:1.9; margin:0; }
      .address-box { background:#F6F7F8; border-radius:10px; padding:10px 12px; font-size:12.5px; width:100%; }

      .upload-btn { display:flex; align-items:center; justify-content:center; gap:6px; background:#F6F7F8; border:1px dashed rgba(30,40,50,0.2); border-radius:10px; padding: 11px; font-size:12.5px; color:#667085; cursor:pointer; width:100%; }

        .receipt-upload-progress {
  margin-top: 10px;
  padding: 12px;
  border: 1px solid rgba(30, 40, 50, 0.12);
  border-radius: 10px;
  background: #F6F7F8;
}

.receipt-upload-progress-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12.5px;
  color: #667085;
}

.receipt-upload-progress-track {
  width: 100%;
  height: 8px;
  background: rgba(30, 40, 50, 0.10);
  border-radius: 999px;
  overflow: hidden;
}

.receipt-upload-progress-fill {
  height: 100%;
  width: 0;
  border-radius: 999px;
  background: #667085;
  transition: width 0.15s ease;
}
.upload-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(30, 40, 50, 0.18);
  border-top-color: #667085;
  border-radius: 50%;
  animation: upload-spin 0.7s linear infinite;
  flex: 0 0 auto;
}

.upload-btn-active {
  cursor: not-allowed;
  opacity: 0.75;
}

@keyframes upload-spin {
  to {
    transform: rotate(360deg);
  }
}

      /* Admin panel design system: visual-only, no business logic changes */
      .admin { gap:16px; padding:18px; background:#FBFBFA; border-color:rgba(30,40,50,0.08); }
      .admin .admin-header { min-height:44px; padding-bottom:12px; border-bottom:1px solid rgba(30,40,50,0.08); }
      .admin .admin-header-title { gap:9px; }
      .admin .admin-header-title > svg { color:#A9803A; }
      .admin .admin-header-title .panel-title { font-size:17px; }
      .admin .icon-btn { width:36px; height:36px; background:#FFFFFF; border-color:rgba(30,40,50,0.10); }
      .admin-tabs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; padding:4px; border:1px solid rgba(30,40,50,0.08); border-radius:14px; background:#F1F3F4; }
      .admin-tab { min-height:38px; justify-content:center; gap:6px; padding:8px 7px; border:1px solid transparent; border-radius:10px; background:transparent; color:#667085; font-size:11px; font-weight:600; white-space:nowrap; transition:background .15s ease,color .15s ease,border-color .15s ease; }
      .admin-tab:hover { background:rgba(255,255,255,0.75); color:#232A33; }
      .admin-tab.active { background:#232A33; border-color:#232A33; color:#FFFFFF; box-shadow:0 2px 6px rgba(20,30,45,0.12); }
      .admin-section { gap:12px; border-top:0; padding-top:0; }
      .admin-grid,.stat-grid { gap:10px; }
      .admin .stat-card,.admin .price-edit-card,.admin .order-row { border:1px solid rgba(30,40,50,0.07); box-shadow:0 1px 3px rgba(20,30,45,0.035); }
      .admin .stat-card { min-height:82px; justify-content:center; background:#FFFFFF; }
      .admin .price-edit-card { gap:12px; padding:14px; background:#FFFFFF; border-radius:13px; }
      .admin .price-edit-head { padding-bottom:9px; border-bottom:1px solid rgba(30,40,50,0.07); }
      .admin .orders-list { gap:9px; }
      .admin .order-row { padding:12px; background:#FFFFFF; border-radius:12px; }
      .admin .field > span { font-size:11.5px; font-weight:600; color:#667085; }
      .admin .field input,.admin .field select,.admin .textarea,.admin select { min-height:40px; border-radius:9px; background:#F7F8F9; }
      .admin .primary-btn,.admin .ghost-btn,.admin .danger-btn { min-height:40px; display:inline-flex; align-items:center; justify-content:center; gap:6px; border-radius:9px; font-size:12px; font-weight:700; }
      .admin .primary-btn { padding:9px 14px; }
      .admin .ghost-btn { padding:9px 14px; background:#FFFFFF; }
      .admin .small-btn { min-height:34px; padding:7px 11px; font-size:11px; }
      .admin .btn-row { align-items:stretch; gap:8px; }
      .admin .toggle-row { min-height:34px; padding:6px 9px; border:1px solid rgba(30,40,50,0.07); border-radius:9px; background:#F7F8F9; white-space:nowrap; }
      .admin .toggle-row input { accent-color:#A9803A; }
      .admin .status-pill,.admin .tag { min-height:24px; display:inline-flex; align-items:center; }
      @media (max-width:430px) { .admin { padding:14px; } .admin-tabs { grid-template-columns:repeat(2,minmax(0,1fr)); } .admin-tab { min-height:40px; } }
      .admin-login { align-items:center; text-align:center; }

      .admin-header { display:flex; justify-content:space-between; align-items:center; }
      .admin-header-title { display:flex; align-items:center; gap:8px; }
      .admin-tabs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; padding:4px; border:1px solid rgba(30,40,50,0.08); border-radius:14px; background:#F1F3F4; }
      .admin-tab { min-height:38px; display:flex; align-items:center; justify-content:center; gap:6px; padding:8px 7px; border:1px solid transparent; border-radius:10px; background:transparent; color:#667085; font-size:11px; font-weight:600; font-family:inherit; cursor:pointer; white-space:nowrap; transition:background .15s ease,color .15s ease,border-color .15s ease; }
      .admin-tab:hover { background:rgba(255,255,255,0.75); color:#232A33; }
      .admin-tab.active { background:#232A33; border-color:#232A33; color:#FFFFFF; box-shadow:0 2px 6px rgba(20,30,45,0.12); }

      /* Legacy admin tab overrides neutralized: unified navigation styles are defined above. */
      .admin-section { display:flex; flex-direction:column; gap:10px; border-top:1px solid rgba(30,40,50,0.07); padding-top:14px; }
      .admin-section h3 { font-size:12.5px; color:#667085; margin: 6px 0 0; font-weight:700; }
      .admin-grid { display:grid; grid-template-columns: 1fr 1fr; gap:10px; }

      .stat-grid { display:grid; grid-template-columns: 1fr 1fr; gap:10px; }
      .stat-card { background:#F6F7F8; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:4px; }
      .stat-label { font-size:11px; color:#93A0AF; }
      .stat-value { font-size:16px; font-weight:800; color:#1E242B; }

      .price-edit-card { background:#F6F7F8; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:8px; }
      .price-edit-head { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; }
      .toggle-row { display:flex; align-items:center; gap:6px; font-size:11.5px; color:#667085; }
      .history-list { display:flex; flex-direction:column; gap:4px; background:#FFFFFF; border-radius:8px; padding:8px; }
      .history-row { font-size:11px; color:#667085; }

      .orders-list { display:flex; flex-direction:column; gap:10px; max-height: 460px; overflow-y:auto; }
      .order-row { background:#F6F7F8; border-radius:10px; padding:10px 12px; display:flex; flex-direction:column; gap:6px; font-size:12px; }
      .order-row-top, .order-row-mid, .order-row-bottom { display:flex; justify-content:space-between; align-items:center; }
      .tag { font-size:10px; padding:3px 9px; border-radius:999px; font-weight:700; }
      .tag-buy { background: rgba(18,145,91,0.12); color:#12915B; }
      .tag-sell { background: rgba(214,72,63,0.12); color:#D6483F; }
      .status-pill { font-size:10px; padding:3px 9px; border-radius:999px; background: rgba(169,128,58,0.12); color:#A9803A; font-weight:700; }
      .order-row select { padding:6px 8px; font-size:11px; font-family:'Vazirmatn',sans-serif; }
      .date { color:#93A0AF; font-size:10.5px; }
      .order-detail { border-top: 1px dashed rgba(30,40,50,0.12); margin-top:8px; padding-top:8px; }
      .receipt-preview { display:flex; flex-direction:column; gap:8px; margin-bottom:8px; }
      .receipt-preview-btn { position:relative; display:block; width:100%; padding:0; border:0; background:none; cursor:zoom-in; font:inherit; }
      .receipt-img { display:block; width:100%; max-width:100%; max-height:280px; object-fit:contain; border-radius:8px; margin:0; background:#FFFFFF; border:1px solid rgba(30,40,50,0.08); }
      .receipt-preview-hint { position:absolute; right:8px; bottom:8px; padding:4px 8px; border-radius:999px; background:rgba(35,42,51,0.78); color:#FFFFFF; font-size:10px; pointer-events:none; }
      .receipt-download-actions { display:flex; gap:8px; width:100%; }
      .receipt-download-btn, .receipt-save-photo-btn { display:flex; align-items:center; justify-content:center; flex:1; min-width:0; box-sizing:border-box; text-decoration:none; background:#F6F7F8; border:1px solid rgba(30,40,50,0.12); color:#667085; border-radius:10px; padding:9px 12px; font-family:inherit; font-size:11.5px; cursor:pointer; }
      .receipt-download-btn:hover, .receipt-save-photo-btn:hover { border-color:#A9803A; color:#A9803A; }
      .receipt-lightbox { position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center; padding:18px; background:rgba(15,18,22,0.82); box-sizing:border-box; }
      .receipt-lightbox-card { position:relative; width:min(920px, 100%); max-height:calc(100vh - 36px); display:flex; flex-direction:column; align-items:center; gap:12px; padding:14px; box-sizing:border-box; background:#FFFFFF; border-radius:16px; box-shadow:0 20px 60px rgba(0,0,0,0.35); overflow:auto; }
      .receipt-lightbox-img { display:block; width:auto; max-width:100%; max-height:calc(100vh - 130px); object-fit:contain; border-radius:10px; }
      .receipt-lightbox-close { position:absolute; top:10px; left:10px; width:34px; height:34px; display:flex; align-items:center; justify-content:center; border:0; border-radius:50%; background:rgba(35,42,51,0.78); color:#FFFFFF; cursor:pointer; z-index:2; }
      .timeline { display:flex; flex-direction:column; gap:3px; }
      .timeline-row { display:flex; justify-content:space-between; font-size:10.5px; color:#667085; }
      .payment-destination-card { display:flex; flex-direction:column; gap:10px; padding:13px; margin-top:10px; border:1px solid rgba(169,128,58,.20); border-radius:12px; background:linear-gradient(180deg,#fff 0%,#faf9f6 100%); box-shadow:0 3px 12px rgba(25,32,40,.05); }
      .payment-destination-title { display:flex; align-items:center; justify-content:space-between; gap:8px; padding-bottom:8px; border-bottom:1px solid rgba(25,32,40,.07); color:#303840; font-size:12px; }
      .customer-payment-destination { display:flex; flex-direction:column; gap:7px; margin-top:10px; padding:12px 13px; border:1px solid rgba(169,128,58,.22); border-radius:12px; background:linear-gradient(180deg,#fff 0%,#faf9f6 100%); box-shadow:0 3px 12px rgba(25,32,40,.05); }
      .customer-payment-destination-head { display:flex; align-items:center; justify-content:space-between; gap:8px; color:#303840; font-size:12px; }
      .customer-payment-number { font-size:15px; font-weight:800; letter-spacing:.3px; word-break:break-all; }
      .payment-amount-words { display:block; margin-top:5px; color:#69737d; font-size:11px; line-height:1.8; font-weight:600; }
      .customer-payment-amount-words { padding:2px 0 6px; }
      .customer-payment-line { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:8px; padding:5px 0; font-size:12px; }
      .customer-payment-line > span:first-child { color:#66717c; }
      .customer-payment-line .mono { text-align:left; font-weight:700; word-break:break-all; }
      .customer-payment-owner { font-size:12px; color:#596572; }
      .customer-payment-amount { font-size:12px; font-weight:800; color:#A9803A; }
      .admin-footnote { display:flex; align-items:center; gap:6px; font-size:11px; color:#93A0AF; line-height:1.8; }
      
      /* Meead admin visual system — visual-only */
      .admin {
        gap:18px !important;
        padding:20px !important;
        background:linear-gradient(180deg,#fbfbfa 0%,#f7f8f8 100%) !important;
        border:1px solid rgba(25,32,40,.08) !important;
        border-radius:18px !important;
        box-shadow:0 8px 30px rgba(25,32,40,.05) !important;
      }
      .admin .admin-header {
        min-height:50px !important;
        padding:0 0 15px !important;
        border-bottom:1px solid rgba(25,32,40,.09) !important;
      }
      .admin .admin-header-title {
        gap:10px !important;
      }
      .admin .admin-header-title > svg {
        width:34px;
        height:34px;
        padding:8px;
        box-sizing:border-box;
        color:#A9803A !important;
        background:#F3EDE2;
        border:1px solid rgba(169,128,58,.18);
        border-radius:10px;
      }
      .admin .admin-header-title .panel-title {
        font-size:18px !important;
        font-weight:800 !important;
        letter-spacing:-.2px;
        color:#20262D;
      }
      .admin .icon-btn {
        width:38px !important;
        height:38px !important;
        border-radius:10px !important;
        background:#fff !important;
        border:1px solid rgba(25,32,40,.10) !important;
        box-shadow:0 2px 8px rgba(25,32,40,.04);
      }
      .admin-tabs {
        display:grid !important;
        grid-template-columns:repeat(7,minmax(0,1fr)) !important;
        gap:6px !important;
        padding:5px !important;
        border:1px solid rgba(25,32,40,.09) !important;
        border-radius:14px !important;
        background:#ECEFF1 !important;
        box-shadow:inset 0 1px 1px rgba(255,255,255,.7);
      }
      .admin-tab {
        min-height:42px !important;
        display:flex !important;
        align-items:center !important;
        justify-content:center !important;
        gap:6px !important;
        padding:8px 6px !important;
        border:1px solid transparent !important;
        border-radius:10px !important;
        background:transparent !important;
        color:#66717D !important;
        font-size:11px !important;
        font-weight:700 !important;
        font-family:inherit !important;
        white-space:nowrap !important;
        transition:all .16s ease !important;
      }
      .admin-tab:hover {
        background:#fff !important;
        color:#252C34 !important;
        border-color:rgba(25,32,40,.07) !important;
      }
      .admin-tab.active {
        background:#252B33 !important;
        color:#fff !important;
        border-color:#252B33 !important;
        box-shadow:0 3px 10px rgba(25,32,40,.16) !important;
      }
      .admin-section {
        gap:14px !important;
        border-top:0 !important;
        padding-top:0 !important;
      }
      .admin-section h3 {
        margin:4px 0 0 !important;
        font-size:13px !important;
        font-weight:800 !important;
        color:#303840 !important;
      }
      .admin-grid,.stat-grid {
        gap:12px !important;
      }
      .admin .stat-card {
        min-height:88px !important;
        padding:14px !important;
        background:#fff !important;
        border:1px solid rgba(25,32,40,.07) !important;
        border-radius:13px !important;
        box-shadow:0 3px 12px rgba(25,32,40,.045) !important;
      }
      .admin .stat-card:hover,
      .admin .price-edit-card:hover,
      .admin .order-row:hover {
        border-color:rgba(169,128,58,.20) !important;
        box-shadow:0 6px 18px rgba(25,32,40,.07) !important;
      }
      .admin .price-edit-card {
        gap:13px !important;
        padding:15px !important;
        background:#fff !important;
        border:1px solid rgba(25,32,40,.07) !important;
        border-radius:14px !important;
        box-shadow:0 3px 12px rgba(25,32,40,.045) !important;
      }
      .admin .price-edit-head {
        padding-bottom:10px !important;
        border-bottom:1px solid rgba(25,32,40,.07) !important;
      }
      .admin .orders-list {
        gap:10px !important;
        padding:2px !important;
      }
      .admin .order-row {
        padding:13px !important;
        background:#fff !important;
        border:1px solid rgba(25,32,40,.07) !important;
        border-radius:13px !important;
        box-shadow:0 3px 12px rgba(25,32,40,.04) !important;
      }
      .admin .order-row-top {
        padding-bottom:8px;
        border-bottom:1px solid rgba(25,32,40,.06);
      }
      .admin .field {
        gap:7px !important;
        color:#5F6B77 !important;
        font-size:11.5px !important;
      }
      .admin .field > span {
        font-size:11px !important;
        font-weight:700 !important;
        color:#596572 !important;
      }
      .admin .field input,
      .admin .field select,
      .admin .textarea,
      .admin select {
        min-height:41px !important;
        border-radius:9px !important;
        background:#F8F9FA !important;
        border-color:rgba(25,32,40,.10) !important;
      }
      .admin .field input:focus,
      .admin .field select:focus,
      .admin .textarea:focus,
      .admin select:focus {
        border-color:#A9803A !important;
        box-shadow:0 0 0 3px rgba(169,128,58,.10) !important;
      }
      .admin .primary-btn,
      .admin .ghost-btn,
      .admin .danger-btn {
        min-height:40px !important;
        display:inline-flex !important;
        align-items:center !important;
        justify-content:center !important;
        gap:7px !important;
        border-radius:9px !important;
        font-size:12px !important;
        font-weight:800 !important;
        transition:all .15s ease !important;
      }
      .admin .primary-btn {
        padding:9px 15px !important;
        background:linear-gradient(135deg,#2A3038,#171B20) !important;
        box-shadow:0 3px 8px rgba(25,32,40,.12);
      }
      .admin .ghost-btn {
        padding:9px 15px !important;
        background:#fff !important;
        border-color:rgba(25,32,40,.11) !important;
        color:#4E5965 !important;
      }
      .admin .danger-btn {
        padding:9px 15px !important;
      }
      .admin .small-btn {
        min-height:34px !important;
        padding:7px 11px !important;
        border-radius:8px !important;
        font-size:11px !important;
        font-weight:700 !important;
      }
      .admin .btn-row {
        align-items:stretch !important;
        gap:8px !important;
      }
      .admin .toggle-row {
        min-height:36px !important;
        padding:6px 10px !important;
        border:1px solid rgba(25,32,40,.08) !important;
        border-radius:9px !important;
        background:#F7F8F9 !important;
      }
      .admin .toggle-row input {
        accent-color:#A9803A !important;
      }
      .admin .tag,
      .admin .status-pill {
        min-height:25px !important;
        display:inline-flex !important;
        align-items:center !important;
        padding:4px 9px !important;
        border-radius:7px !important;
        font-weight:800 !important;
      }
      .admin .admin-footnote {
        padding-top:2px;
        color:#87929D !important;
      }
      @media (max-width:900px) {
        .admin-tabs { grid-template-columns:repeat(4,minmax(0,1fr)) !important; }
      }
      @media (max-width:560px) {
        .admin {
          padding:14px !important;
          gap:14px !important;
          border-radius:14px !important;
        }
        .admin-tabs {
          grid-template-columns:repeat(2,minmax(0,1fr)) !important;
          gap:5px !important;
        }
        .admin-tab {
          min-height:42px !important;
        }
        .admin .admin-header-title .panel-title {
          font-size:16px !important;
        }
        .admin-grid {
          grid-template-columns:1fr !important;
        }
        .admin .btn-row {
          flex-wrap:wrap;
        }
      }

             .pwa-overlay {
        position: fixed;
        inset: 0;
        background: rgba(20, 25, 30, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 100;
      }

      .pwa-card {
        width: 100%;
        max-width: 380px;
        background: #FFFFFF;
        border-radius: 20px;
        padding: 24px 20px 18px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
        position: relative;
        text-align: center;
      }

      .pwa-close {
        position: absolute;
        top: 10px;
        left: 10px;
        width: 32px;
        height: 32px;
        border: 0;
        background: #F6F7F8;
        border-radius: 50%;
        font-size: 22px;
        color: #667085;
        cursor: pointer;
      }

      .pwa-icon {
        width: 58px;
        height: 58px;
        margin: 0 auto 12px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #232A33;
        color: #EADFC3;
        border: 2px solid #A9803A;
        font-size: 24px;
        font-weight: 800;
      }

      .pwa-card h2 {
        margin: 0 0 8px;
        font-size: 19px;
        color: #1E242B;
      }

      .pwa-card p {
        margin: 0 0 18px;
        color: #667085;
        font-size: 12.5px;
        line-height: 1.9;
      }

      .pwa-steps {
        display: flex;
        flex-direction: column;
        gap: 9px;
        text-align: right;
      }

      .pwa-step {
        background: #F6F7F8;
        border-radius: 11px;
        padding: 10px 12px;
        color: #475467;
        font-size: 11.5px;
        line-height: 1.8;
      }

      .pwa-step strong {
        color: #A9803A;
        margin-left: 6px;
      }

      .pwa-install-btn {
        width: 100%;
        border: 0;
        border-radius: 11px;
        padding: 12px;
        background: #232A33;
        color: #FFFFFF;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
      }

      .pwa-later {
        margin-top: 12px;
        border: 0;
        background: transparent;
        color: #93A0AF;
        font-family: inherit;
        font-size: 11.5px;
        cursor: pointer;
      }
      .danger-zone { background: rgba(214,72,63,0.06); border:1px dashed rgba(214,72,63,0.3); border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:6px; }
      .danger-btn { display:flex; align-items:center; justify-content:center; gap:6px; background:#FFFFFF; border:1px solid #D6483F; color:#D6483F; border-radius:10px; padding:11px; font-family:inherit; font-size:12.5px; cursor:pointer; }
      .danger-btn-active { background: linear-gradient(145deg,#D6483F,#B23A31) !important; display:flex; align-items:center; justify-content:center; gap:6px; }


      .toast { position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:#232A33; color:#F6F7F8; padding:10px 18px; border-radius:999px; font-size:12.5px; z-index:50; box-shadow: 0 8px 20px rgba(20,30,45,0.25); max-width: 90%; text-align:center; }

      @media (max-width: 380px) {
        .field-pair, .admin-grid, .stat-grid { grid-template-columns: 1fr; }
      }
    `}</style>
  );
}
