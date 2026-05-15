// Central API client for the ads admin panel
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080';

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

// ---- Ad Definitions ----
export const listAds = (params?: { module?: string; location?: string; isActive?: boolean }) => {
  const q = new URLSearchParams();
  if (params?.module)   q.set('module', params.module);
  if (params?.location) q.set('location', params.location);
  if (params?.isActive !== undefined) q.set('isActive', String(params.isActive));
  return req<{ data: Ad[]; total: number }>(`/admin/ads?${q}`);
};
export const getAd        = (id: number)      => req<{ data: Ad }>(`/admin/ads/${id}`);
export const createAd     = (ad: Partial<Ad>) => req<{ data: Ad }>('/admin/ads', { method: 'POST', body: JSON.stringify(ad) });
export const updateAd     = (id: number, ad: Partial<Ad>) => req<{ data: Ad }>(`/admin/ads/${id}`, { method: 'PUT', body: JSON.stringify(ad) });
export const toggleAd     = (id: number)      => req<{ message: string; isActive: boolean }>(`/admin/ads/${id}/toggle`, { method: 'PATCH' });
export const deleteAd     = (id: number)      => req<{ message: string }>(`/admin/ads/${id}`, { method: 'DELETE' });
export const getModules   = ()                => req<{ data: string[] }>('/admin/ads/modules');
export const getLocations = (module: string)  => req<{ data: string[] }>(`/admin/ads/locations?module=${module}`);

// ---- Rules on an ad ----
export const addRule    = (adId: number, rule: Partial<TargetingRule>) =>
  req<{ data: TargetingRule }>(`/admin/ads/${adId}/rules`, { method: 'POST', body: JSON.stringify(rule) });
export const deleteRule = (adId: number, ruleId: number) =>
  req<{ message: string }>(`/admin/ads/${adId}/rules/${ruleId}`, { method: 'DELETE' });

// ---- Rule Types ----
export const listRuleTypes  = ()  => req<{ data: RuleType[] }>('/admin/ads/rule-types');
export const createRuleType = (r: Partial<RuleType>) =>
  req<{ data: RuleType }>('/admin/ads/rule-types', { method: 'POST', body: JSON.stringify(r) });
export const updateRuleType = (id: number, r: Partial<RuleType>) =>
  req<{ data: RuleType }>(`/admin/ads/rule-types/${id}`, { method: 'PUT', body: JSON.stringify(r) });
export const deleteRuleType = (id: number) =>
  req<{ message: string }>(`/admin/ads/rule-types/${id}`, { method: 'DELETE' });

// ---- Config Flags ----
export const listConfigFlags  = ()              => req<{ data: ConfigFlag[] }>('/admin/ads/config-flags');
export const getConfigFlag    = (key: string)   => req<{ data: ConfigFlag }>(`/admin/ads/config-flags/${key}`);
export const createConfigFlag = (f: Partial<ConfigFlag>) =>
  req<{ data: ConfigFlag }>('/admin/ads/config-flags', { method: 'POST', body: JSON.stringify(f) });
export const updateConfigFlag = (key: string, f: Partial<ConfigFlag>) =>
  req<{ data: ConfigFlag }>(`/admin/ads/config-flags/${key}`, { method: 'PUT', body: JSON.stringify(f) });

// ---- Preview ----
export const previewAds = (userContext: Partial<UserCtx>, module: string, location?: string) =>
  req<{ data: AdPreview[]; total: number }>('/admin/ads/preview', {
    method: 'POST',
    body: JSON.stringify({ userContext, module, location }),
  });

// ---- Types ----
export interface Ad {
  id: number; name: string; module: string; location: string; adType?: string;
  imageUrl?: string; action?: string; url?: string; text?: string; padding?: number;
  height?: number; dismissible?: boolean; refreshAd?: boolean; adSize?: string; unitId?: string;
  customWidgetData?: string; lottieLoopCount?: number; lottieInLoop?: boolean;
  priority?: number; isActive: boolean; platform?: string;
  startDate?: string; endDate?: string; notes?: string;
  targetingRules?: TargetingRule[]; assets?: AdAsset[];
}

export interface TargetingRule {
  id?: number; adId?: number; ruleType: string; operator: string;
  value: string; value2?: string; conditionGroup?: number; isActive?: boolean;
}

export interface RuleType {
  id?: number; ruleType: string; label: string; description?: string;
  evalStrategy: 'FIELD' | 'SQL'; fieldPath?: string; sqlTemplate?: string;
  allowedOperators: string; dataType: string; valueOptions?: string;
  isActive?: boolean; displayOrder?: number;
}

export interface ConfigFlag {
  id?: number; flagKey: string; iconUrl?: string; showCarousel?: boolean;
  autoscrollDuration?: number; expanded?: boolean; header?: string; subHeader?: string;
  backgroundColor?: string; param1?: string; param2?: string; param3?: string;
  param4?: string; param5?: string; isActive?: boolean; notes?: string;
}

export interface AdAsset {
  id?: number; assetKey: string; assetUrl: string; assetType?: string; description?: string;
}

export interface AdPreview {
  id: number; module: string; location: string; imageURL?: string;
  action?: string; url?: string; adType?: string;
}

export interface UserCtx {
  userId: number; subscriptionStatus: string; isPaidUser: boolean;
  isCashTrade: boolean; isFnoTrade: boolean; isKycDone: boolean;
  appVersion: number; platform: string; daysSinceJoin: number;
  daysSincePayment: number; isBrokerageCohortUser: boolean;
  isBrokeragePlanActive: boolean; isInCohort: boolean; isGuestUser: boolean;
  mfBasketId?: number; mfKycComplete: boolean; isMfTraded: boolean;
  isCommodityUser: boolean; isDematClosed: boolean; hasDematClientId: boolean;
  brokerKycStatus: string; panEverSubmitted: boolean;
}
