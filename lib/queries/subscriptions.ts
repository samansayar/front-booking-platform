// features/subscriptions/api/subscriptions.api.ts
import { fetchApi } from "@/lib/api";
import type {
  RawSubscription,
  Subscription,
  RawPlan,
  Plan,
  CreateSubscriptionPayload,
  UpdateSubscriptionPayload,
  SubscriptionsListResponse,
} from "@/lib/types";

// ─── Helper: پارس کردن خطا از Response ───────────────────────────────────────
async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return (
      body?.message ??
      body?.error ??
      `خطای سرور: ${response.status} ${response.statusText}`
    );
  } catch {
    return `خطای سرور: ${response.status} ${response.statusText}`;
  }
}

// ─── Helper: نگاشت RawPlan به Plan ────────────────────────────────────────────
function mapRawPlan(raw: RawPlan): Plan {
  return {
    id: raw.id,
    name: raw.name,
    price: raw.price,
    features: raw.features,
    maxStaff: raw.max_staff,
    maxServices: raw.max_services,
  };
}

// ─── Helper: نگاشت RawSubscription به Subscription ───────────────────────────
function mapRawSubscription(raw: RawSubscription): Subscription {
  return {
    id: raw.id,
    salonId: raw.salon_id,
    planId: raw.plan_id,
    status: raw.status,
    billingCycle: raw.billing_cycle,
    startsAt: new Date(raw.starts_at),
    endsAt: raw.ends_at ? new Date(raw.ends_at) : null,
    cancelledAt: raw.cancelled_at ? new Date(raw.cancelled_at) : null,
    plan: raw.plan ? mapRawPlan(raw.plan) : undefined,
  };
}

// ─── دریافت اشتراک‌های یک سالن ───────────────────────────────────────────────
export async function getSalonSubscriptions(
  salonId: string
): Promise<Subscription[]> {
  const response = await fetchApi(`/api/salons/${salonId}/subscriptions`);

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as SubscriptionsListResponse;
  return json.data.map(mapRawSubscription);
}

// ─── دریافت اشتراک فعال یک سالن ──────────────────────────────────────────────
export async function getActiveSubscription(
  salonId: number
): Promise<Subscription | null> {
  const response = await fetchApi(
    `/api/salons/${salonId}/subscriptions/active`
  );

  // اگر اشتراک فعالی وجود نداشت 404 برمی‌گردد
  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as { data: RawSubscription };
  return mapRawSubscription(json.data);
}

// ─── ایجاد اشتراک جدید ───────────────────────────────────────────────────────
export async function createSubscription(
  payload: CreateSubscriptionPayload
): Promise<Subscription> {
  const response = await fetchApi(`/api/subscriptions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as { data: RawSubscription };
  return mapRawSubscription(json.data);
}

// ─── به‌روزرسانی اشتراک ───────────────────────────────────────────────────────
export async function updateSubscription(
  subscriptionId: number,
  payload: UpdateSubscriptionPayload
): Promise<Subscription> {
  const response = await fetchApi(`/api/subscriptions/${subscriptionId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as { data: RawSubscription };
  return mapRawSubscription(json.data);
}

// ─── لغو اشتراک ──────────────────────────────────────────────────────────────
export async function cancelSubscription(
  subscriptionId: number
): Promise<Subscription> {
  const response = await fetchApi(
    `/api/subscriptions/${subscriptionId}/cancel`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as { data: RawSubscription };
  return mapRawSubscription(json.data);
}

// ─── تمدید اشتراک ────────────────────────────────────────────────────────────
export async function renewSubscription(
  subscriptionId: number
): Promise<Subscription> {
  const response = await fetchApi(
    `/api/subscriptions/${subscriptionId}/renew`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as { data: RawSubscription };
  return mapRawSubscription(json.data);
}

// ─── دریافت پلن‌های موجود ─────────────────────────────────────────────────────
export async function getAvailablePlans(): Promise<Plan[]> {
  const response = await fetchApi(`/api/plans`);

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  const json = (await response.json()) as { data: RawPlan[] };
  return json.data.map(mapRawPlan);
}
