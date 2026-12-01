import { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  CheckCircle2,
  Award,
} from 'lucide-react';
import type { Listing, UserProfile } from '../types/market';
import { formatPriceKrw, formatRelativeTime } from '../utils/format';
import { SAFE_ZONES_DETAIL } from '../data/seedListings';
import { SafeImage } from '../components/SafeImage';

interface ListingDetailScreenProps {
  listing: Listing;
  currentUser: UserProfile;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (listing: Listing) => void;
  onStartChat: (listing: Listing, selectedSafeZone: string) => void;
  onToggleStatus: (listing: Listing, nextStatus: 'reserved' | 'sold' | 'active') => void;
  onShareToast: (msg: string) => void;
}

export function ListingDetailScreen({
  listing,
  currentUser,
  isFavorite,
  onBack,
  onToggleFavorite,
  onStartChat,
  onToggleStatus,
  onShareToast,
}: ListingDetailScreenProps) {
  const photos = listing.image_urls.length > 0 ? listing.image_urls : [listing.image_url];
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const availableZones =
    listing.preferred_zones && listing.preferred_zones.length > 0
      ? listing.preferred_zones
      : [listing.campus_zone];

  const [selectedSafeZone, setSelectedSafeZone] = useState(availableZones[0] || '7호관 종합관 1층');

  const isOwnListing = listing.seller_name === currentUser.name;

  function handleShare() {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(window.location.href);
    }
    onShareToast('물품 링크가 클립보드에 복사되었습니다.');
  }

  return (
    <div className="pb-28 md:pb-12">
      {/* Top Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EFEBF9]">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#181326] hover:bg-[#F7F5FC]"
            aria-label="뒤로 가기"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-sm font-bold text-[#181326] truncate max-w-[200px] sm:max-w-md">
            물품 상세정보
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-600 hover:bg-[#F7F5FC]"
              aria-label="공유하기"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(listing)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-600 hover:bg-[#F7F5FC]"
              aria-label="찜하기"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-[#FF5A36] text-[#FF5A36]' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-0 sm:px-6 sm:pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Gallery Column */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[4/3] sm:rounded-3xl overflow-hidden bg-[#EFEBF9] border-b sm:border border-[#E8E3F3]">
            <SafeImage
              src={photos[activePhotoIndex]}
              alt={`${listing.title} 사진 ${activePhotoIndex + 1}`}
              fallbackLabel={listing.title}
              className="w-full h-full object-cover"
            />

            {(listing.is_reserved || listing.is_sold) && (
              <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-[#181326]/85 text-white text-xs font-bold">
                {listing.is_sold ? '거래완료' : '예약중'}
              </div>
            )}

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((i) => (i - 1 + photos.length) % photos.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65"
                  aria-label="이전 사진"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex((i) => (i + 1) % photos.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65"
                  aria-label="다음 사진"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-xs font-semibold tabular-nums">
                  {activePhotoIndex + 1} / {photos.length}
                </div>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 px-4 sm:px-0 overflow-x-auto no-scrollbar">
              {photos.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activePhotoIndex === idx ? 'border-[#5B3CC4]' : 'border-transparent opacity-70'
                  }`}
                >
                  <SafeImage src={url} alt={`썸네일 ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info & Safe Zone Column */}
        <div className="lg:col-span-5 px-4 sm:px-0 space-y-5">
          {/* Seller Profile Card */}
          <div className="bg-white rounded-2xl border border-[#E8E3F3] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-[#EFEBF9] border border-[#E8E3F3] shrink-0">
                <SafeImage
                  src={
                    isOwnListing
                      ? currentUser.avatarUrl
                      : '/src/assets/images/avatar_student_junho_1796113044864.jpg'
                  }
                  alt={listing.seller_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-[#181326] truncate">
                    {listing.seller_name}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#5B3CC4] shrink-0" />
                </div>
                <p className="text-xs text-slate-500 truncate">{listing.seller_dept_year}</p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4B2E83]">
                <Award className="w-3.5 h-3.5 text-[#FF5A36]" />
                <span className="tabular-nums">
                  {listing.manner_score.toFixed(2)} / 4.5 ({listing.manner_grade})
                </span>
              </div>
              <p className="text-[11px] text-slate-400">캠퍼스 매너학점</p>
            </div>
          </div>

          {/* Item Details */}
          <div className="bg-white rounded-2xl border border-[#E8E3F3] p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                <span className="font-bold text-[#5B3CC4]">{listing.category}</span>
                <span aria-hidden="true">·</span>
                <span>{listing.department_badge}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-slate-700">{listing.condition_badge}</span>
              </div>

              <h1 className="text-xl font-extrabold text-[#181326] leading-snug text-balance">
                {listing.title}
              </h1>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-0.5">
                <span>{formatRelativeTime(listing.created_at)}</span>
                <span className="font-medium text-[#FF5A36] tabular-nums">
                  현재 {listing.favorites_count}명의 학우가 찜했어요
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {isOwnListing && (
              <div className="border-t border-slate-100 pt-4 flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 mr-auto">내 게시글 상태:</span>
                <button
                  type="button"
                  onClick={() => onToggleStatus(listing, listing.is_reserved ? 'active' : 'reserved')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    listing.is_reserved
                      ? 'bg-[#4B2E83] text-white'
                      : 'bg-[#F7F5FC] text-[#4B2E83]'
                  }`}
                >
                  {listing.is_reserved ? '예약중 해제' : '예약중 표시'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleStatus(listing, listing.is_sold ? 'active' : 'sold')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    listing.is_sold
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {listing.is_sold ? '판매중으로 변경' : '거래완료 처리'}
                </button>
              </div>
            )}
          </div>

          {/* Campus Safe Zone Selector */}
          <div className="bg-white rounded-2xl border border-[#E8E3F3] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#181326] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#5B3CC4]" />
                  <span>캠퍼스 안심거래존 선택</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  CCTV 24시간 녹화구역 · 교내 유동인구 안전 구역
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {availableZones.map((zoneName) => {
                const detail = SAFE_ZONES_DETAIL.find((z) => z.name === zoneName);
                const selected = selectedSafeZone === zoneName;
                return (
                  <button
                    key={zoneName}
                    type="button"
                    onClick={() => setSelectedSafeZone(zoneName)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                      selected
                        ? 'border-[#5B3CC4] bg-[#F7F5FC]'
                        : 'border-slate-200 bg-white hover:border-[#5B3CC4]/40'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#181326]">
                        <MapPin className="w-3.5 h-3.5 text-[#FF5A36]" />
                        <span>{zoneName}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 pl-5">
                        {detail?.detail || 'CCTV 24시간 녹화구역'}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        selected ? 'bg-[#5B3CC4] text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {selected ? '선택됨' : '선택'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Inline Price + CTA */}
          <div className="hidden lg:flex items-center justify-between gap-4 bg-white rounded-2xl border border-[#E8E3F3] p-4">
            <div>
              <p className="text-xs text-slate-500">직거래 희망가</p>
              <p
                className={`text-xl font-extrabold tabular-nums ${
                  listing.is_free_share ? 'text-[#FF5A36]' : 'text-[#181326]'
                }`}
              >
                {formatPriceKrw(listing.price_krw, listing.is_free_share)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartChat(listing, selectedSafeZone)}
              className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#FF5A36] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ea4d2b] active:scale-[0.99] transition-all shadow-md shadow-[#FF5A36]/20"
            >
              <MessageCircle className="w-4 h-4" />
              <span>채팅으로 공강 약속잡기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E3F3] px-4 py-3 pb-safe">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleFavorite(listing)}
            className="min-h-[48px] min-w-[48px] rounded-xl border border-[#E8E3F3] flex flex-col items-center justify-center text-slate-600 hover:bg-[#F7F5FC]"
            aria-label="찜하기"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-[#FF5A36] text-[#FF5A36]' : ''}`} />
          </button>

          <div className="min-w-0">
            <p className="text-[11px] text-slate-500">직거래 희망가</p>
            <p
              className={`text-base font-extrabold tabular-nums truncate ${
                listing.is_free_share ? 'text-[#FF5A36]' : 'text-[#181326]'
              }`}
            >
              {formatPriceKrw(listing.price_krw, listing.is_free_share)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartChat(listing, selectedSafeZone)}
            className="ml-auto flex-1 max-w-[240px] min-h-[48px] px-4 rounded-xl bg-[#FF5A36] text-white font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-[#ea4d2b] active:scale-[0.98] transition-all shadow-md shadow-[#FF5A36]/20 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>채팅으로 공강 약속잡기</span>
          </button>
        </div>
      </div>
    </div>
  );
}
