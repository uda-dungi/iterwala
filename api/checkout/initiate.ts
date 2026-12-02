import { generatePayuHash, generateTxnId, getPayuMode, isPayuConfigured, PAYU_ACTION_URL } from "../_lib/payu.js";
import { ensureCustomerAccount, getSupabaseAdmin, isSupabaseAdminConfigured } from "../_lib/supabaseAdmin.js";
import { priceForServerAsync, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, GIFT_WRAP_FEE } from "../_lib/priceSource.js";
import { computeOffers } from "../_lib/offers.js";
import { christmasGiftLine } from "../_lib/christmasGift.js";
import { extractRequestSignals } from "../_lib/metaCapi.js";
import { computeCoupon, hasPreviousPaidOrder } from "../_lib/coupons.js";

function parseRequestBody(rawBody: any) {
  if (!rawBody) return {};
  if (typeof rawBody === "string") {
    try {
      return JSON.parse(rawBody);
    } catch {
      return Object.fromEntries(new URLSearchParams(rawBody));
    }
  }
  if (rawBody instanceof URLSearchParams) {
    return Object.fromEntries(rawBody.entries());
  }
  return rawBody;
}

// Vercel Node.js serverless function — POST /api/checkout/initiate
// Body: { customer, address, items, amounts, gift }
// Returns: { action, fields } — the frontend auto-submits a form with `fields` to `action` (PayU hosted page).

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!isPayuConfigured()) {
    res.status(503).json({
      error:
        "Payments aren't live yet — add PAYU_MERCHANT_KEY and PAYU_SALT in the project's environment variables to enable checkout.",
    });
    return;
  }

  try {
    const body = parseRequestBody(req.body);
    const { customer, address, items, amounts } = body;

    if (!customer?.email || !customer?.firstName || !customer?.phone) {
      res.status(400).json({ error: "Missing required contact details." });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Cart is empty." });
      return;
    }

    // Security: never trust a client-supplied total for what actually gets charged.
    // Recompute every line from the server's own price table (api/_lib/prices.ts) so a
    // tampered request (e.g. a hand-edited fetch call) can't pay less than the real
    // cart value — the PayU hash below is generated from `subtotal`/`total`, not from
    // anything the browser sent.
    let subtotal = 0;
    const offerLines: { id: string; qty: number; unitPrice: number }[] = [];
    for (const line of items) {
      const qty = Number(line?.qty);
      if (!line?.id || !Number.isFinite(qty) || qty <= 0 || qty > 50) {
        res.status(400).json({ error: "Invalid item in cart. Please refresh and try again." });
        return;
      }
      const unitPrice = await priceForServerAsync(String(line.id), line.volume ? String(line.volume) : undefined);
      if (unitPrice == null) {
        res.status(400).json({ error: "One of the items in your cart is no longer available." });
        return;
      }
      subtotal += unitPrice * qty;
      offerLines.push({ id: String(line.id), qty, unitPrice });
    }

    // Friendship Sale discount — recomputed server-side from the same prices above, so
    // the amount charged (and signed into the PayU hash) matches what the cart showed
    // and can't be inflated/faked by a tampered request.
    const { discount } = computeOffers(offerLines);
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const gift = Boolean(amounts?.gift);
    // Christmas Offer — the shopper's ₹1 gift, re-qualified against the server's own
    // discounted subtotal and priced here. It counts as merchandise: it's added to the
    // stored subtotal and the charged total so the invoice and Shiprocket line sums agree.
    const giftLine = christmasGiftLine(body?.christmasGift, body?.christmasGift?.name, discountedSubtotal);
    const orderItems = giftLine ? [...items, giftLine] : items;
    const giftCharge = giftLine ? giftLine.price : 0;
    subtotal += giftCharge;

    // Promo code — recomputed and re-authorised here, never taken from the request. This
    // is the only place that can enforce "first order only": it needs a database lookup,
    // so the browser's figure is always just a display hint.
    const emailForCoupon = String(customer.email).trim().toLowerCase();
    let couponDiscount = 0;
    const couponCheck = computeCoupon(body?.coupon, discountedSubtotal, discount);
    if (couponCheck.valid) {
      const admin = isSupabaseAdminConfigured() ? getSupabaseAdmin() : null;
      const usedAlready = await hasPreviousPaidOrder(admin, emailForCoupon);
      if (!usedAlready) couponDiscount = couponCheck.discount;
    }

    const total = Math.max(0, discountedSubtotal - couponDiscount) + giftCharge + shipping + (gift ? GIFT_WRAP_FEE : 0);

    if (!total || total <= 0) {
      res.status(400).json({ error: "Invalid order total." });
      return;
    }

    const key = process.env.PAYU_MERCHANT_KEY as string;
    const salt = process.env.PAYU_SALT as string;
    const mode = getPayuMode();
    const txnid = generateTxnId();
    const amount = total.toFixed(2);
    // PayU recomputes the forward hash from the posted values and compares it to ours.
    // Anything non-ASCII (an em-dash, a curly quote, an accented name) gets re-encoded
    // somewhere in that round trip, so the two hashes stop matching and PayU shows
    // "Sorry, some error occurred" instead of the payment page. Keep every hashed field
    // to plain ASCII, and drop the pipe character since "|" is the hash separator.
    const sanitize = (value: string, max: number) =>
      value
        .normalize("NFKD")
        .replace(/[^\x20-\x7E]/g, "")
        .replace(/[|"'<>\\]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max);

    const productinfo = sanitize(`Itrawala order - ${items.length} item${items.length > 1 ? "s" : ""}`, 100);
    const firstname = sanitize(String(customer.firstName), 60) || "Customer";
    const email = String(customer.email).trim().toLowerCase();
    const phone = String(customer.phone).replace(/\D/g, "").slice(0, 15);

    const host = (req.headers["x-forwarded-host"] as string) || req.headers.host;
    // Local dev has no x-forwarded-proto, and hard-defaulting to https produced an
    // unreachable "https://127.0.0.1:8080" callback URL.
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(String(host || ""));
    const proto = (req.headers["x-forwarded-proto"] as string) || (isLocal ? "http" : "https");
    const origin = process.env.SITE_URL || `${proto}://${host}`;
    const callbackUrl = `${origin}/api/payu/callback`;

    // Best-effort: silently create/find an account for this email and persist the order.
    // Checkout still works even if Supabase isn't configured — it just won't have order history.
    let userId: string | null = null;
    if (isSupabaseAdminConfigured()) {
      const admin = getSupabaseAdmin();
      if (admin) {
        const fullName = `${customer.firstName} ${customer.lastName || ""}`.trim();
        userId = await ensureCustomerAccount(admin, email, fullName);
        // Meta match signals, captured here because this is the last point where the
        // shopper's own browser is the caller — PayU's callback is server-to-server and
        // carries PayU's IP/user-agent and none of these cookies. Stored so the Purchase
        // event reports the real buyer instead of the payment gateway.
        const signals = extractRequestSignals(req);
        const { error: insertError } = await admin.from("orders").insert({
          txnid,
          user_id: userId,
          email,
          phone,
          name: fullName,
          address,
          items: orderItems,
          subtotal,
          shipping,
          gift_wrap: gift,
          total,
          status: "pending",
          fbp: body.fbp || signals.fbp || null,
          fbc: body.fbc || signals.fbc || null,
          client_ip: signals.ip || null,
          client_ua: signals.userAgent || null,
          external_id: body.externalId || null,
        });
        if (insertError) console.error("checkout/initiate: order insert failed", insertError.message);
      }
    }

    const hash = generatePayuHash(
      { key, txnid, amount, productinfo, firstname, email, udf1: phone },
      salt
    );

    res.status(200).json({
      action: PAYU_ACTION_URL[mode],
      fields: {
        key,
        txnid,
        amount,
        productinfo,
        firstname,
        email,
        phone,
        surl: callbackUrl,
        furl: callbackUrl,
        udf1: phone,
        hash,
      },
    });
  } catch (err) {
    console.error("checkout/initiate: unexpected error", err);
    res.status(500).json({ error: "Something went wrong while starting payment. Please try again." });
  }
}
