const SUPABASE_URL = 'https://xfmsdckuaennotiwhlbn.supabase.co';
const SUPABASE_ANON_KEY = 'https://xfmsdckuaennotiwhlbn.supabase.co';

import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { Listing } from '../types/market';

export { SUPABASE_URL, SUPABASE_ANON_KEY };

let supabaseInstance: SupabaseClient | null = null;

try {
  supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
} catch {
  supabaseInstance = null;
}

export const supabase = supabaseInstance;

export interface UploadPhotoResult {
  publicUrl: string;
  storageMode: 'supabase' | 'fallback';
  message?: string;
}

export interface ListingsFetchResult {
  listings: Listing[];
  source: 'supabase' | 'fallback';
  warning?: string;
}

export interface InsertListingResult {
  listing: Listing;
  source: 'supabase' | 'fallback';
  warning?: string;
}

const LOCAL_LISTINGS_KEY = 'inhatc_market_listings_v1';

export function fileToCompressedDataUrl(file: File, maxWidth = 1080, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const rawResult = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawResult);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(rawResult);
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToMarketPhotos(
  file: File,
  folder: 'listings' | 'student-ids' | 'avatars' | 'chat' = 'listings'
): Promise<UploadPhotoResult> {
  const safeExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  if (supabase) {
    try {
      const { error: uploadError } = await supabase.storage
        .from('market-photos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type || 'image/jpeg',
        });

      if (!uploadError) {
        const { data } = supabase.storage.from('market-photos').getPublicUrl(filePath);
        if (data?.publicUrl) {
          return {
            publicUrl: data.publicUrl,
            storageMode: 'supabase',
          };
        }
      }
    } catch {
      // Fall through to DataURL fallback cleanly
    }
  }

  const dataUrl = await fileToCompressedDataUrl(file);
  return {
    publicUrl: dataUrl,
    storageMode: 'fallback',
    message: 'Supabase Storage(market-photos) 인증 또는 버킷 미설정으로 로컬 안전 이미지로 저장되었습니다.',
  };
}

export function getCachedLocalListings(seedListings: Listing[]): Listing[] {
  try {
    const raw = localStorage.getItem(LOCAL_LISTINGS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_LISTINGS_KEY, JSON.stringify(seedListings));
      return seedListings;
    }
    const parsed = JSON.parse(raw) as Listing[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(LOCAL_LISTINGS_KEY, JSON.stringify(seedListings));
      return seedListings;
    }
    return parsed;
  } catch {
    return seedListings;
  }
}

export function saveCachedLocalListings(listings: Listing[]): void {
  try {
    localStorage.setItem(LOCAL_LISTINGS_KEY, JSON.stringify(listings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function fetchListingsFromSupabase(seedListings: Listing[]): Promise<ListingsFetchResult> {
  const localListings = getCachedLocalListings(seedListings);

  if (!supabase) {
    return {
      listings: localListings,
      source: 'fallback',
      warning: 'Supabase 클라이언트 초기화 실패 — 기본 캠퍼스 데이터를 표시합니다.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('listings')
      .select(
        'id, title, description, price_krw, is_free_share, category, department_badge, condition_badge, seller_name, seller_dept_year, manner_grade, manner_score, campus_zone, preferred_zones, urgency_badge, image_url, image_urls, is_reserved, is_sold, favorites_count, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      return {
        listings: localListings,
        source: 'fallback',
        warning: `Supabase 연동 대기 중 (${error.message}) — 로컬 캠퍼스 피드로 실행됩니다.`,
      };
    }

    if (!data || data.length === 0) {
      return {
        listings: localListings,
        source: 'supabase',
      };
    }

    const normalized: Listing[] = data.map((row) => ({
      id: String(row.id),
      title: String(row.title ?? ''),
      description: String(row.description ?? ''),
      price_krw: Number(row.price_krw ?? 0),
      is_free_share: Boolean(row.is_free_share),
      category: String(row.category ?? '전공서적/필기'),
      department_badge: String(row.department_badge ?? '공과대학'),
      condition_badge: String(row.condition_badge ?? '거의 새것'),
      seller_name: String(row.seller_name ?? '인하학우'),
      seller_dept_year: String(row.seller_dept_year ?? '재학생'),
      manner_grade: String(row.manner_grade ?? 'A+'),
      manner_score: Number(row.manner_score ?? 4.45),
      campus_zone: String(row.campus_zone ?? '7호관 종합관 1층'),
      preferred_zones: Array.isArray(row.preferred_zones)
        ? row.preferred_zones.map(String)
        : [String(row.campus_zone ?? '7호관 종합관 1층')],
      urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
      image_url: String(row.image_url ?? ''),
      image_urls: Array.isArray(row.image_urls) && row.image_urls.length > 0
        ? row.image_urls.map(String)
        : row.image_url
          ? [String(row.image_url)]
          : [],
      is_reserved: Boolean(row.is_reserved),
      is_sold: Boolean(row.is_sold),
      favorites_count: Number(row.favorites_count ?? 0),
      created_at: String(row.created_at ?? new Date().toISOString()),
    }));

    saveCachedLocalListings(normalized);
    return {
      listings: normalized,
      source: 'supabase',
    };
  } catch {
    return {
      listings: localListings,
      source: 'fallback',
      warning: '네트워크 응답 지연으로 캠퍼스 로컬 피드로 전환되었습니다.',
    };
  }
}

export async function insertListingToSupabase(
  payload: Omit<Listing, 'id' | 'created_at'>,
  currentListings: Listing[]
): Promise<InsertListingResult> {
  const optimisticId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `listing-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const fallbackListing: Listing = {
    ...payload,
    id: optimisticId,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('listings')
        .insert([
          {
            title: payload.title,
            description: payload.description,
            price_krw: payload.price_krw,
            is_free_share: payload.is_free_share,
            category: payload.category,
            department_badge: payload.department_badge,
            condition_badge: payload.condition_badge,
            seller_name: payload.seller_name,
            seller_dept_year: payload.seller_dept_year,
            manner_grade: payload.manner_grade,
            manner_score: payload.manner_score,
            campus_zone: payload.campus_zone,
            preferred_zones: payload.preferred_zones,
            urgency_badge: payload.urgency_badge,
            image_url: payload.image_url,
            image_urls: payload.image_urls,
            is_reserved: payload.is_reserved,
            is_sold: payload.is_sold,
            favorites_count: payload.favorites_count,
          },
        ])
        .select(
          'id, title, description, price_krw, is_free_share, category, department_badge, condition_badge, seller_name, seller_dept_year, manner_grade, manner_score, campus_zone, preferred_zones, urgency_badge, image_url, image_urls, is_reserved, is_sold, favorites_count, created_at'
        )
        .single();

      if (!error && data) {
        const saved: Listing = {
          ...fallbackListing,
          id: String(data.id),
          created_at: String(data.created_at ?? fallbackListing.created_at),
        };
        saveCachedLocalListings([saved, ...currentListings]);
        return { listing: saved, source: 'supabase' };
      }

      saveCachedLocalListings([fallbackListing, ...currentListings]);
      return {
        listing: fallbackListing,
        source: 'fallback',
        warning: `물품이 등록되었습니다 (Supabase 키 권한 확인 전까지 로컬 동기화 모드 유지).`,
      };
    } catch {
      saveCachedLocalListings([fallbackListing, ...currentListings]);
      return {
        listing: fallbackListing,
        source: 'fallback',
        warning: '오프라인 안전 저장 모드로 물품이 즉시 등록되었습니다.',
      };
    }
  }

  saveCachedLocalListings([fallbackListing, ...currentListings]);
  return {
    listing: fallbackListing,
    source: 'fallback',
    warning: '로컬 저장 모드로 물품이 즉시 등록되었습니다.',
  };
}

export async function updateListingInSupabase(
  id: string,
  patch: Partial<Pick<Listing, 'favorites_count' | 'is_reserved' | 'is_sold'>>
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('listings').update(patch).eq('id', id);
  } catch {
    // Local state remains updated
  }
}

export function subscribeListingsRealtime(
  onInsert: (listing: Listing) => void,
  onUpdate: (listing: Listing) => void,
  onDelete: (id: string) => void
): () => void {
  if (!supabase) return () => {};

  const channel: RealtimeChannel = supabase
    .channel('public:listings')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'listings' },
      (payload) => {
        if (payload.eventType === 'INSERT' && payload.new) {
          const row = payload.new as Record<string, unknown>;
          onInsert({
            id: String(row.id),
            title: String(row.title ?? ''),
            description: String(row.description ?? ''),
            price_krw: Number(row.price_krw ?? 0),
            is_free_share: Boolean(row.is_free_share),
            category: String(row.category ?? '전공서적/필기'),
            department_badge: String(row.department_badge ?? '공과대학'),
            condition_badge: String(row.condition_badge ?? '거의 새것'),
            seller_name: String(row.seller_name ?? '인하학우'),
            seller_dept_year: String(row.seller_dept_year ?? '재학생'),
            manner_grade: String(row.manner_grade ?? 'A+'),
            manner_score: Number(row.manner_score ?? 4.45),
            campus_zone: String(row.campus_zone ?? '7호관 종합관 1층'),
            preferred_zones: Array.isArray(row.preferred_zones)
              ? row.preferred_zones.map(String)
              : [String(row.campus_zone ?? '7호관 종합관 1층')],
            urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
            image_url: String(row.image_url ?? ''),
            image_urls: Array.isArray(row.image_urls) ? row.image_urls.map(String) : [String(row.image_url ?? '')],
            is_reserved: Boolean(row.is_reserved),
            is_sold: Boolean(row.is_sold),
            favorites_count: Number(row.favorites_count ?? 0),
            created_at: String(row.created_at ?? new Date().toISOString()),
          });
        } else if (payload.eventType === 'UPDATE' && payload.new) {
          const row = payload.new as Record<string, unknown>;
          onUpdate({
            id: String(row.id),
            title: String(row.title ?? ''),
            description: String(row.description ?? ''),
            price_krw: Number(row.price_krw ?? 0),
            is_free_share: Boolean(row.is_free_share),
            category: String(row.category ?? '전공서적/필기'),
            department_badge: String(row.department_badge ?? '공과대학'),
            condition_badge: String(row.condition_badge ?? '거의 새것'),
            seller_name: String(row.seller_name ?? '인하학우'),
            seller_dept_year: String(row.seller_dept_year ?? '재학생'),
            manner_grade: String(row.manner_grade ?? 'A+'),
            manner_score: Number(row.manner_score ?? 4.45),
            campus_zone: String(row.campus_zone ?? '7호관 종합관 1층'),
            preferred_zones: Array.isArray(row.preferred_zones)
              ? row.preferred_zones.map(String)
              : [String(row.campus_zone ?? '7호관 종합관 1층')],
            urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
            image_url: String(row.image_url ?? ''),
            image_urls: Array.isArray(row.image_urls) ? row.image_urls.map(String) : [String(row.image_url ?? '')],
            is_reserved: Boolean(row.is_reserved),
            is_sold: Boolean(row.is_sold),
            favorites_count: Number(row.favorites_count ?? 0),
            created_at: String(row.created_at ?? new Date().toISOString()),
          });
        } else if (payload.eventType === 'DELETE' && payload.old) {
          const row = payload.old as Record<string, unknown>;
          if (row.id) onDelete(String(row.id));
        }
      }
    )
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
}
