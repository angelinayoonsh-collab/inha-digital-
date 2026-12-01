import { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { AppNotification, CategoryFilter, Listing } from '../types/market';
import { formatPriceKrw, formatRelativeTime } from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { CAMPUS_ZONES } from '../data/seedListings';

interface HomeMarketScreenProps {
  listings: Listing[];
  isLoading: boolean;
  favoriteIds: string[];
  notifications: AppNotification[];
  onToggleFavorite: (listing: Listing) => void;
  onSelectListing: (listing: Listing) => void;
  onOpenCreate: () => void;
  onMarkAllRead: () => void;
  onSelectNotificationListing: (listingId?: string) => void;
}

const CATEGORIES: CategoryFilter[] = [
  '전체',
  '전공서적/필기',
  '실습복/유니폼',
  '실습 기자재/공구',
];

const CAMPUS_LOCATIONS = ['인하공전 미추홀 캠퍼스', ...CAMPUS_ZONES];

export function HomeMarketScreen({
  listings,
  isLoading,
  favoriteIds,
  notifications,
  onToggleFavorite,
  onSelectListing,
  onOpenCreate,
  onMarkAllRead,
  onSelectNotificationListing,
}: HomeMarketScreenProps) {
  const [selectedCampus, setSelectedCampus] = useState<string>('인하공전 미추홀 캠퍼스');
  const [isCampusMenuOpen, setIsCampusMenuOpen] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc' | 'favorites'>('latest');

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const matchesCategory =
        selectedCategory === '전체' || item.category === selectedCategory;

      const matchesCampus =
        selectedCampus === '인하공전 미추홀 캠퍼스' ||
        item.campus_zone === selectedCampus ||
        item.preferred_zones.includes(selectedCampus);

      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.department_badge.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q);

      return matchesCategory && matchesCampus && matchesQuery;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price_krw - b.price_krw);
    }
    if (sortBy === 'favorites') {
      return [...list].sort((a, b) => b.favorites_count - a.favorites_count);
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [listings, selectedCategory, selectedCampus, searchQuery, sortBy]);

  return (
    <div className="pb-24 md:pb-12">
      {/* Mobile / Sticky Compact Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EFEBF9] md:hidden">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsCampusMenuOpen((prev) => !prev);
                setIsNotifOpen(false);
              }}
              className="min-h-[44px] flex items-center gap-1 text-base font-extrabold text-[#181326] whitespace-nowrap"
            >
              <span className="truncate max-w-[200px]">{selectedCampus}</span>
              <ChevronDown className="w-4 h-4 text-[#4B2E83] shrink-0" />
            </button>

            {isCampusMenuOpen && (
              <div className="absolute left-0 top-12 w-60 bg-white rounded-2xl shadow-xl border border-[#E8E3F3] py-1.5 z-40">
                {CAMPUS_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setSelectedCampus(loc);
                      setIsCampusMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between hover:bg-[#F7F5FC] ${
                      selectedCampus === loc ? 'text-[#4B2E83] font-bold' : 'text-slate-700'
                    }`}
                  >
                    <span>{loc}</span>
                    {selectedCampus === loc && <span className="text-xs text-[#FF5A36]">선택됨</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setIsNotifOpen(false);
              }}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-700 hover:bg-[#F7F5FC]"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotifOpen((prev) => !prev);
                  setIsCampusMenuOpen(false);
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-700 hover:bg-[#F7F5FC] relative"
                aria-label="알림"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#FF5A36] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {isSearchOpen && (
          <div className="px-4 pb-3">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="전공서적, 학과명, 실습복 검색..."
                className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F7F5FC] border border-[#E8E3F3] text-sm focus:outline-none focus:border-[#5B3CC4]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-1"
                  aria-label="검색어 지우기"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Filter Bar & Campus Selector */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 md:pt-6 space-y-5">
        <div className="hidden md:flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsCampusMenuOpen((prev) => !prev);
                  setIsNotifOpen(false);
                }}
                className="h-11 px-4 rounded-xl bg-white border border-[#E8E3F3] flex items-center gap-2 text-sm font-bold text-[#181326] hover:border-[#5B3CC4] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#FF5A36]" />
                <span>{selectedCampus}</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {isCampusMenuOpen && (
                <div className="absolute left-0 top-12 w-64 bg-white rounded-2xl shadow-xl border border-[#E8E3F3] py-1.5 z-40">
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setSelectedCampus(loc);
                        setIsCampusMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between hover:bg-[#F7F5FC] ${
                        selectedCampus === loc ? 'text-[#4B2E83] font-bold' : 'text-slate-700'
                      }`}
                    >
                      <span>{loc}</span>
                      {selectedCampus === loc && <span className="text-xs text-[#FF5A36]">선택</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="전공서적, 실습복, 기자재, 학과 검색"
                className="w-full h-11 pl-10 pr-8 rounded-xl bg-white border border-[#E8E3F3] text-sm focus:outline-none focus:border-[#5B3CC4]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((prev) => !prev);
                setIsCampusMenuOpen(false);
              }}
              className="h-11 px-3.5 rounded-xl bg-white border border-[#E8E3F3] flex items-center gap-2 text-sm font-semibold text-slate-700 hover:bg-[#F7F5FC]"
            >
              <Bell className="w-4 h-4 text-[#4B2E83]" />
              <span>알림</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FF5A36] text-white text-[11px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Notification Popover */}
        {isNotifOpen && (
          <div className="bg-white rounded-2xl border border-[#E8E3F3] shadow-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#181326]">캠퍼스 알림</h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-xs font-semibold text-[#5B3CC4] hover:underline"
                >
                  모두 읽음
                </button>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen(false)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  닫기
                </button>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    onSelectNotificationListing(n.listingId);
                    setIsNotifOpen(false);
                  }}
                  className="w-full text-left py-2.5 flex items-start justify-between gap-3 hover:bg-[#FAF8FF] rounded-lg px-2 transition-colors"
                >
                  <div>
                    <p className={`text-xs font-bold ${n.unread ? 'text-[#4B2E83]' : 'text-slate-700'}`}>
                      {n.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{n.timeLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Campus Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#4B2E83] via-[#55369B] to-[#5B3CC4] p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-[#4B2E83]/15">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
              <Users className="w-3.5 h-3.5 text-[#FF8C73]" />
              <span>실시간 교내 직거래 현황</span>
            </div>
            <h2 className="text-base sm:text-xl font-extrabold tracking-tight">
              지금 7호관 로비에서 <span className="text-[#FF8C73] tabular-nums">324명</span>의 학우 거래 중!
            </h2>
            <p className="text-xs text-white/80">
              공강 시간에 교내 CCTV 안심존에서 배송비 없이 바로 만나보세요.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedCampus('7호관 종합관 1층')}
              className="min-h-[40px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors whitespace-nowrap"
            >
              7호관 매물 보기
            </button>
            <button
              type="button"
              onClick={onOpenCreate}
              className="min-h-[40px] px-4 rounded-xl bg-[#FF5A36] hover:bg-[#ea4d2b] text-xs font-bold text-white transition-colors whitespace-nowrap"
            >
              내 물품 올리기
            </button>
          </div>
        </div>

        {/* Category Filter Tabs + Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'bg-[#4B2E83] text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-[#E8E3F3] hover:text-[#4B2E83]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <span className="text-xs text-slate-500 tabular-nums sm:hidden">
              총 {filteredListings.length}건
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'latest' | 'price_asc' | 'favorites')}
              className="h-9 px-3 rounded-lg bg-white border border-[#E8E3F3] text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#5B3CC4]"
              aria-label="정렬 기준"
            >
              <option value="latest">최신 등록순</option>
              <option value="price_asc">낮은 가격순</option>
              <option value="favorites">찜 많은순</option>
            </select>
          </div>
        </div>

        {/* Feed Section Heading */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-[#181326]">
              방금 올라온 캠퍼스 직거래
            </h3>
            <span className="text-xs font-bold text-[#5B3CC4] tabular-nums">
              {filteredListings.length}
            </span>
          </div>
          {selectedCampus !== '인하공전 미추홀 캠퍼스' && (
            <button
              type="button"
              onClick={() => setSelectedCampus('인하공전 미추홀 캠퍼스')}
              className="text-xs font-semibold text-[#FF5A36] hover:underline"
            >
              전체 캠퍼스로 보기
            </button>
          )}
        </div>

        {/* Listings 2-Column Mobile / 3-4 Column Desktop Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="bg-white rounded-2xl border border-[#E8E3F3] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EFEBF9]" />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 bg-[#EFEBF9] rounded w-3/4" />
                  <div className="h-4 bg-[#EFEBF9] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E8E3F3] py-14 px-6 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-[#5B3CC4] mx-auto opacity-75" />
            <p className="text-sm font-bold text-[#181326]">
              조건에 맞는 캠퍼스 직거래 물품이 아직 없어요.
            </p>
            <p className="text-xs text-slate-500">
              검색어를 지우거나 첫 번째 판매 물품을 등록해 보세요!
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('전체');
                setSelectedCampus('인하공전 미추홀 캠퍼스');
                setSearchQuery('');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#EFEBF9] text-[#4B2E83] text-xs font-bold hover:bg-[#e5def7]"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredListings.map((item) => {
              const isFav = favoriteIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="group bg-white rounded-2xl border border-[#E8E3F3] overflow-hidden cursor-pointer hover:border-[#5B3CC4]/50 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-[#F7F5FC] overflow-hidden">
                    <SafeImage
                      src={item.image_url}
                      alt={item.title}
                      fallbackLabel={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />

                    {/* Status overlay for Reserved / Sold */}
                    {(item.is_sold || item.is_reserved) && (
                      <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                        <span className="px-3 py-1 rounded-full bg-white/95 text-[#181326] text-xs font-extrabold">
                          {item.is_sold ? '거래완료' : '예약중'}
                        </span>
                      </div>
                    )}

                    {/* Free share or Urgency indicator */}
                    {!item.is_sold && !item.is_reserved && (item.is_free_share || item.urgency_badge) && (
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#4B2E83]/90 backdrop-blur-xs text-white text-[11px] font-bold">
                        {item.is_free_share ? '선후배 나눔' : item.urgency_badge}
                      </div>
                    )}

                    {/* Favorite Heart Button (44px touch hitbox) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item);
                      }}
                      className="absolute top-1 right-1 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full"
                      aria-label={isFav ? '찜 해제' : '찜하기'}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xs transition-colors ${
                          isFav
                            ? 'bg-[#FF5A36] text-white'
                            : 'bg-black/35 text-white hover:bg-black/55'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </span>
                    </button>
                  </div>

                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <span className="font-semibold text-[#5B3CC4]">{item.department_badge}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.condition_badge}</span>
                      </div>
                      <h4 className="text-sm font-bold text-[#181326] line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                    </div>

                    <div className="space-y-1 pt-1">
                      <p
                        className={`text-base font-extrabold tabular-nums ${
                          item.is_free_share ? 'text-[#FF5A36]' : 'text-[#181326]'
                        }`}
                      >
                        {formatPriceKrw(item.price_krw, item.is_free_share)}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate">{item.campus_zone}</span>
                        <span className="shrink-0 flex items-center gap-1 tabular-nums">
                          <span>{formatRelativeTime(item.created_at)}</span>
                          <span aria-hidden="true">·</span>
                          <span>찜 {item.favorites_count}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating + 물품 등록 Action Button (Mobile thumb zone) */}
      <button
        type="button"
        onClick={onOpenCreate}
        className="md:hidden fixed bottom-20 right-4 z-30 h-12 px-5 rounded-full bg-[#FF5A36] text-white font-bold text-sm shadow-lg shadow-[#FF5A36]/30 flex items-center gap-1.5 hover:bg-[#ea4d2b] active:scale-[0.97] transition-all"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>물품 등록</span>
      </button>
    </div>
  );
}
