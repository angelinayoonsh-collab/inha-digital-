import { useMemo, useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  Heart,
  LogOut,
  Plus,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { Listing, UserProfile } from '../types/market';
import { formatPriceKrw, formatRelativeTime, getMannerBarPercent } from '../utils/format';
import { PhotoCaptureSheet } from '../components/PhotoCaptureSheet';
import { SafeImage } from '../components/SafeImage';

interface MyInhaScreenProps {
  profile: UserProfile;
  listings: Listing[];
  favoriteIds: string[];
  onUpdateAvatar: (newAvatarUrl: string) => void;
  onSelectListing: (listing: Listing) => void;
  onToggleFavorite: (listing: Listing) => void;
  onOpenCreate: () => void;
  onReopenOnboarding: () => void;
}

type ActivityTab = 'sales' | 'purchases' | 'reviews' | 'favorites';

const SAMPLE_PURCHASES = [
  {
    id: 'pur-1',
    title: '파이썬 알고리즘 기초 전공교재',
    seller: '정하늘 (컴정과 22학번)',
    priceKrw: 12000,
    zone: '7호관 종합관 1층',
    date: '지난주 목요일',
    imageUrl: '/src/assets/images/item_textbook_cad_1796113041053.jpg',
  },
  {
    id: 'pur-2',
    title: '공학용 계산기 fx-570ES PLUS',
    seller: '강도현 (기계공학과 21학번)',
    priceKrw: 15000,
    zone: '중앙도서관 입구',
    date: '2주 전',
    imageUrl: '/src/assets/images/item_multimeter_kit_1796113041675.jpg',
  },
];

const SAMPLE_REVIEWS = [
  {
    id: 'rev-1',
    reviewer: '이준호 · 기계공학과 22학번',
    rating: '4.5 / 4.5',
    comment: '7호관 로비에 정확히 맞춰 나와주셔서 공강 시간에 1분 만에 기분 좋게 거래했어요!',
    date: '3일 전',
  },
  {
    id: 'rev-2',
    reviewer: '박서연 · 항공운항과 23학번',
    rating: '4.5 / 4.5',
    comment: '상태도 설명 그대로 아주 깨끗하고 친절하셨습니다. 감사합니다 선배님!',
    date: '지난주',
  },
];

export function MyInhaScreen({
  profile,
  listings,
  favoriteIds,
  onUpdateAvatar,
  onSelectListing,
  onToggleFavorite,
  onOpenCreate,
  onReopenOnboarding,
}: MyInhaScreenProps) {
  const [activeTab, setActiveTab] = useState<ActivityTab>('sales');
  const [isAvatarSheetOpen, setIsAvatarSheetOpen] = useState(false);

  const mySalesListings = useMemo(
    () => listings.filter((item) => item.seller_name === profile.name),
    [listings, profile.name]
  );

  const myFavoriteListings = useMemo(
    () => listings.filter((item) => favoriteIds.includes(item.id)),
    [listings, favoriteIds]
  );

  const mannerPct = getMannerBarPercent(profile.mannerScore);

  return (
    <div className="pb-24 md:pb-12">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EFEBF9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <h1 className="text-base font-extrabold text-[#181326]">Student Profile · 마이 인하</h1>
          <button
            type="button"
            onClick={onReopenOnboarding}
            className="min-h-[40px] px-3 rounded-xl bg-[#F7F5FC] text-xs font-bold text-[#4B2E83] flex items-center gap-1.5 hover:bg-[#EFEBF9]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>재인증</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Student Identity + Manner Score */}
          <div className="lg:col-span-5 space-y-5">
            {/* Profile Card */}
            <div className="bg-white rounded-3xl border border-[#E8E3F3] p-5 space-y-5">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#5B3CC4]/30 bg-[#EFEBF9]">
                    <SafeImage
                      src={profile.avatarUrl}
                      alt={`${profile.name} 프로필 사진`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAvatarSheetOpen(true)}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#4B2E83] text-white border-2 border-white flex items-center justify-center shadow-sm hover:bg-[#3f2670]"
                    aria-label="프로필 사진 촬영 및 변경"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4B2E83] bg-[#EFEBF9] px-2.5 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FF5A36]" />
                    <span>인하공전 공식 인증 정회원</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#181326] truncate">
                    {profile.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {profile.department} · {profile.studentYear}
                  </p>
                </div>
              </div>

              {/* 3-Column Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
                <div className="bg-[#FAF8FF] rounded-2xl p-2.5">
                  <p className="text-[11px] text-slate-500">인증 학과</p>
                  <p className="text-xs font-extrabold text-[#181326] mt-0.5 truncate">
                    {profile.department}
                  </p>
                </div>
                <div className="bg-[#FAF8FF] rounded-2xl p-2.5">
                  <p className="text-[11px] text-slate-500">거래 횟수</p>
                  <p className="text-sm font-extrabold text-[#4B2E83] tabular-nums mt-0.5">
                    {profile.tradeCount + mySalesListings.filter((i) => i.is_sold).length}회
                  </p>
                </div>
                <div className="bg-[#FAF8FF] rounded-2xl p-2.5">
                  <p className="text-[11px] text-slate-500">지연·노쇼율</p>
                  <p className="text-sm font-extrabold text-emerald-600 tabular-nums mt-0.5">
                    {profile.noShowRate}
                  </p>
                </div>
              </div>
            </div>

            {/* Campus Manner Grade Card */}
            <div className="bg-white rounded-3xl border border-[#E8E3F3] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FF5A36]" />
                  <h3 className="text-sm font-extrabold text-[#181326]">캠퍼스 매너학점</h3>
                </div>
                <span className="text-base font-extrabold text-[#4B2E83] tabular-nums">
                  {profile.mannerScore.toFixed(2)} / 4.50 ({profile.mannerGrade})
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-3 bg-[#EFEBF9] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5B3CC4] to-[#FF5A36] transition-all duration-500"
                    style={{ width: `${mannerPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>0.0 F</span>
                  <span>최고 학점 4.5 A+</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-slate-600">받은 칭찬 키워드</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.compliments.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg bg-[#F7F5FC] border border-[#E8E3F3] text-xs font-semibold text-[#4B2E83]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Tabs (Sales / Purchases / Reviews / Favorites) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8E3F3] overflow-hidden">
            <div className="grid grid-cols-4 border-b border-[#EFEBF9]">
              {(
                [
                  { id: 'sales', label: `판매내역 (${mySalesListings.length})` },
                  { id: 'purchases', label: `구매내역 (${SAMPLE_PURCHASES.length})` },
                  { id: 'reviews', label: `받은후기 (${SAMPLE_REVIEWS.length})` },
                  { id: 'favorites', label: `찜목록 (${myFavoriteListings.length})` },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[48px] text-xs sm:text-sm font-bold transition-colors border-b-2 whitespace-nowrap px-1 ${
                      active
                        ? 'border-[#4B2E83] text-[#4B2E83] bg-[#FAF8FF]'
                        : 'border-transparent text-slate-500 hover:text-[#4B2E83]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5">
              {activeTab === 'sales' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-xs font-bold text-slate-500">
                      내가 등록한 캠퍼스 직거래 (실시간 DB 연동)
                    </span>
                    <button
                      type="button"
                      onClick={onOpenCreate}
                      className="text-xs font-bold text-[#FF5A36] flex items-center gap-1 hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      새 물품 등록
                    </button>
                  </div>

                  {mySalesListings.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <p className="text-sm font-bold text-[#181326]">아직 판매 등록한 물품이 없어요.</p>
                      <button
                        type="button"
                        onClick={onOpenCreate}
                        className="px-4 py-2 rounded-xl bg-[#FF5A36] text-white text-xs font-bold"
                      >
                        첫 물품 올리기
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {mySalesListings.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectListing(item)}
                          className="w-full py-3 flex items-center gap-3.5 text-left hover:bg-[#FAF8FF] rounded-xl px-2 transition-colors"
                        >
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F7F5FC] border border-[#E8E3F3] shrink-0">
                            <SafeImage
                              src={item.image_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              {item.is_sold ? (
                                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                                  거래완료
                                </span>
                              ) : item.is_reserved ? (
                                <span className="text-[11px] font-bold text-[#4B2E83] bg-[#EFEBF9] px-2 py-0.5 rounded-md">
                                  예약중
                                </span>
                              ) : (
                                <span className="text-[11px] font-bold text-[#FF5A36]">판매중</span>
                              )}
                              <span className="text-xs text-slate-400">
                                {formatRelativeTime(item.created_at)}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-[#181326] truncate">{item.title}</p>
                            <p className="text-xs font-extrabold text-[#4B2E83] tabular-nums">
                              {formatPriceKrw(item.price_krw, item.is_free_share)} · {item.campus_zone}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'purchases' && (
                <div className="divide-y divide-slate-100">
                  {SAMPLE_PURCHASES.map((p) => (
                    <div key={p.id} className="py-3 flex items-center gap-3.5">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F7F5FC] border border-[#E8E3F3] shrink-0">
                        <SafeImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>교내 직거래 완료 · {p.date}</span>
                        </div>
                        <p className="text-sm font-bold text-[#181326] truncate">{p.title}</p>
                        <p className="text-xs text-slate-500">
                          {p.seller} · <span className="font-bold text-[#181326] tabular-nums">{p.priceKrw.toLocaleString('ko-KR')}원</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-3">
                  {SAMPLE_REVIEWS.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EFEBF9] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#4B2E83]">{rev.reviewer}</span>
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#FF5A36] tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                      <p className="text-[11px] text-slate-400">{rev.date}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'favorites' && (
                <div className="divide-y divide-slate-100">
                  {myFavoriteListings.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      아직 찜한 물품이 없습니다. 홈 마켓에서 하트를 눌러보세요!
                    </div>
                  ) : (
                    myFavoriteListings.map((item) => (
                      <div key={item.id} className="py-3 flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => onSelectListing(item)}
                          className="flex items-center gap-3.5 flex-1 min-w-0 text-left"
                        >
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F7F5FC] border border-[#E8E3F3] shrink-0">
                            <SafeImage
                              src={item.image_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-sm font-bold text-[#181326] truncate">{item.title}</p>
                            <p className="text-xs font-extrabold text-[#4B2E83] tabular-nums">
                              {formatPriceKrw(item.price_krw, item.is_free_share)}
                            </p>
                            <p className="text-[11px] text-slate-400">{item.campus_zone}</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(item)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#FF5A36]"
                          aria-label="찜 해제"
                        >
                          <Heart className="w-5 h-5 fill-current" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <PhotoCaptureSheet
        isOpen={isAvatarSheetOpen}
        title="프로필 사진 촬영 및 변경"
        subtitle="카메라로 직접 촬영하거나 앨범에서 새 프로필 사진을 선택해 주세요."
        folder="avatars"
        allowMultiple={false}
        onClose={() => setIsAvatarSheetOpen(false)}
        onUploaded={(urls) => {
          if (urls[0]) {
            onUpdateAvatar(urls[0]);
          }
        }}
      />
    </div>
  );
}
