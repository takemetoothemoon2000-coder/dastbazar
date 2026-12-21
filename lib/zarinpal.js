const BASE =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com"
    : "https://payment.zarinpal.com";

async function call(action, body) {
  const res = await fetch(`${BASE}/pg/v4/payment/${action}.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ merchant_id: process.env.ZARINPAL_MERCHANT_ID, ...body }),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const json = await res.json();
  if (![100, 101].includes(json?.data?.code)) {
    console.error(`zarinpal ${action} failed:`, JSON.stringify(json?.errors ?? json));
  }
  return json?.data ?? {};
}

export const requestPayment = (body) => call("request", body);
export const verifyPayment = (body) => call("verify", body);
export const startPayUrl = (authority) => `${BASE}/pg/StartPay/${authority}`;
export const appUrl = () => (process.env.APP_URL || "").replace(/\/+$/, "");
