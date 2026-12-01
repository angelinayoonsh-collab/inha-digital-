import { useEffect, useState } from 'react';
import { Home, MessageCircle, PlusCircle, User, CheckCircle2, Info } from 'lucide-react';
import type {
  ActiveView,
  AppNotification,
  ChatThread,
  Listing,
  UserProfile,
} from './types/market';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_CHAT_THREADS,
  INITIAL_NOTIFICATIONS,
  SEED_LISTINGS,
} from './data/seedListings';
import {
  fetchListingsFromSupabase,
  insertListingToSupabase,
  saveCachedLocalListings,
  subscribeListingsRealtime,
  updateListingInSupabase,
} from './lib/supabase';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeMarketScreen } from './screens/HomeMarketScreen';
import { ListingDetailScreen } from './screens/ListingDetailScreen';
import { CreateListingScreen } from './screens/CreateListingScreen';
import { ChatScreen } from './screens/ChatScreen';
import { MyInhaScreen } from './screens/MyInhaScreen';

const PROFILE_STORAGE_KEY = 'inhatc_user_profile_v1';
const FAVORITES_STORAGE_KEY = 'inhatc_favorites_v1';

function loadStoredProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    return { ...DEFAULT_USER_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

function loadStoredFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return ['seed-2'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['seed-2'];
  } catch {
    return ['seed-2'];
  }
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadStoredProfile);
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    loadStoredProfile().verifiedMethod ? 'home' : 'onboarding'
  );

  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState(true);
  const [isSubmittingListing, setIsSubmittingListing] = useState(false);

  const [selectedListingId, setSelectedListingId] = useState<string>(SEED_LISTINGS[0].id);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadStoredFavorites);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_CHAT_THREADS[0].id);

  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'info' } | null>(null);

  function showToast(text: string, tone: 'success' | 'info' = 'success') {
    setToast({ text, tone });
  }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  // Initial Supabase load + Realtime subscription
  useEffect(() => {
    let mounted = true;

    async function load() {
      setIsLoadingListings(true);
      const res = await fetchListingsFromSupabase(SEED_LISTINGS);
      if (!mounted) return;
      setListings(res.listings);
      setIsLoadingListings(false);
    }

    void load();

    const unsubscribe = subscribeListingsRealtime(
      (inserted) => {
        setListings((prev) => {
          if (prev.some((item) => item.id === inserted.id)) return prev;
          const next = [inserted, ...prev];
          saveCachedLocalListings(next);
          return next;
        });
      },
      (updated) => {
        setListings((prev) => {
          const next = prev.map((item) => (item.id === updated.id ? updated : item));
          saveCachedLocalListings(next);
          return next;
        });
      },
      (deletedId) => {
        setListings((prev) => {
          const next = prev.filter((item) => item.id !== deletedId);
          saveCachedLocalListings(next);
          return next;
        });
      }
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  function updateProfile(patch: Partial<UserProfile>) {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }

  function handleCompleteOnboarding(patch: Partial<UserProfile>, notice?: string) {
    updateProfile(patch);
    setActiveView('home');
    if (notice) showToast(notice, 'success');
  }

  function handleSelectListing(listing: Listing) {
    setSelectedListingId(listing.id);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleFavorite(listing: Listing) {
    const exists = favoriteIds.includes(listing.id);
    const nextFavIds = exists
      ? favoriteIds.filter((id) => id !== listing.id)
      : [...favoriteIds, listing.id];

    setFavoriteIds(nextFavIds);
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(nextFavIds));
    } catch {
      // Ignore storage error
    }

    const nextCount = Math.max(0, listing.favorites_count + (exists ? -1 : 1));
    setListings((prev) => {
      const next = prev.map((item) =>
        item.id === listing.id ? { ...item, favorites_count: nextCount } : item
      );
      saveCachedLocalListings(next);
      return next;
    });

    void updateListingInSupabase(listing.id, { favorites_count: nextCount });
  }

  function handleToggleListingStatus(
    listing: Listing,
    nextStatus: 'reserved' | 'sold' | 'active'
  ) {
    const patch = {
      is_reserved: nextStatus === 'reserved',
      is_sold: nextStatus === 'sold',
    };
    setListings((prev) => {
      const next = prev.map((item) =>
        item.id === listing.id ? { ...item, ...patch } : item
      );
      saveCachedLocalListings(next);
      return next;
    });
    void updateListingInSupabase(listing.id, patch);
    showToast(
      nextStatus === 'sold'
        ? '거래완료 상태로 변경되었습니다.'
        : nextStatus === 'reserved'
          ? '예약중 상태로 변경되었습니다.'
          : '판매중 상태로 변경되었습니다.'
    );
  }

  async function handleSubmitListing(payload: Omit<Listing, 'id' | 'created_at'>) {
    setIsSubmittingListing(true);
    const res = await insertListingToSupabase(payload, listings);
    setListings((prev) => {
      if (prev.some((i) => i.id === res.listing.id)) return prev;
      return [res.listing, ...prev];
    });
    setIsSubmittingListing(false);
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      res.warning || '새 물품이 인하공전 마켓에 공개되었습니다!',
      res.source === 'supabase' ? 'success' : 'info'
    );
  }

  function handleStartChat(listing: Listing, selectedSafeZone: string) {
    const existing = chatThreads.find((t) => t.listingId === listing.id);
    if (existing) {
      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === existing.id ? { ...t, selectedSafeZone } : t
        )
      );
      setActiveThreadId(existing.id);
      setActiveView('chat');
      return;
    }

    const newThread: ChatThread = {
      id: `chat-${listing.id}-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPriceKrw: listing.price_krw,
      listingIsFreeShare: listing.is_free_share,
      listingImageUrl: listing.image_url,
      listingReserved: listing.is_reserved,
      partnerName:
        listing.seller_name === profile.name ? '구매 희망 학우' : listing.seller_name,
      partnerDeptYear:
        listing.seller_name === profile.name ? '기계공학과 24학번' : listing.seller_dept_year,
      partnerAvatarUrl: '/src/assets/images/avatar_student_junho_1796113044864.jpg',
      partnerMannerScore: listing.manner_score,
      partnerMannerGrade: listing.manner_grade,
      selectedSafeZone,
      suggestedSlot: {
        dateLabel: '오늘(화)',
        timeLabel: '13:30 - 14:30',
        zone: selectedSafeZone,
      },
      appointment: null,
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          text: `${selectedSafeZone} 안심거래존 채팅이 시작되었습니다.`,
          timestamp: '방금',
        },
        {
          id: `init-${Date.now() + 1}`,
          sender: 'partner',
          text: `안녕하세요! '${listing.title}' 관심 있으신가요? 공강 시간에 ${selectedSafeZone}에서 직거래 가능합니다 :)`,
          timestamp: '방금',
        },
      ],
    };

    setChatThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setActiveView('chat');
  }

  function handleSendChatMessage(
    threadId: string,
    payload: { text?: string; imageUrl?: string }
  ) {
    const nowLabel = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setChatThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        return {
          ...thread,
          messages: [
            ...thread.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'me',
              text: payload.text,
              imageUrl: payload.imageUrl,
              timestamp: nowLabel,
            },
          ],
        };
      })
    );
  }

  function handleBookAppointment(
    threadId: string,
    slot: { dateLabel: string; timeLabel: string; zone: string }
  ) {
    setChatThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        return {
          ...thread,
          selectedSafeZone: slot.zone,
          listingReserved: true,
          appointment: {
            id: `apt-${Date.now()}`,
            dateLabel: slot.dateLabel,
            timeLabel: slot.timeLabel,
            zone: slot.zone,
            status: 'confirmed',
          },
          messages: [
            ...thread.messages,
            {
              id: `sys-apt-${Date.now()}`,
              sender: 'system',
              text: `직거래 약속 확정: ${slot.dateLabel} ${slot.timeLabel} · ${slot.zone}`,
              timestamp: '방금',
            },
          ],
        };
      })
    );
    showToast('공강 직거래 약속이 확정되었습니다!');
  }

  function handleCancelAppointment(threadId: string) {
    setChatThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        return {
          ...thread,
          listingReserved: false,
          appointment: null,
          messages: [
            ...thread.messages,
            {
              id: `sys-cancel-${Date.now()}`,
              sender: 'system',
              text: '직거래 약속이 취소되었습니다. 새로운 공강 시간을 선택해 주세요.',
              timestamp: '방금',
            },
          ],
        };
      })
    );
    showToast('직거래 약속이 취소되었습니다.', 'info');
  }

  const activeListing =
    listings.find((item) => item.id === selectedListingId) || listings[0];

  const showMobileBottomNav =
    activeView === 'home' || activeView === 'chat' || activeView === 'profile';

  const showDesktopTopBar = activeView !== 'onboarding';

  return (
    <div className="min-h-screen bg-[#F7F5FC] text-[#181326]">
      {/* Desktop 3-Zone Top Bar */}
      {showDesktopTopBar && (
        <header className="hidden md:block sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EFEBF9]">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="text-lg font-extrabold tracking-tight text-[#4B2E83] whitespace-nowrap shrink-0"
            >
              인하공전 마켓
            </button>

            <nav className="flex items-center gap-7 text-sm font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => setActiveView('home')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activeView === 'home' || activeView === 'detail'
                    ? 'text-[#4B2E83] border-[#4B2E83]'
                    : 'border-transparent hover:text-[#4B2E83]'
                }`}
              >
                홈 마켓
              </button>
              <button
                type="button"
                onClick={() => setActiveView('chat')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activeView === 'chat'
                    ? 'text-[#4B2E83] border-[#4B2E83]'
                    : 'border-transparent hover:text-[#4B2E83]'
                }`}
              >
                공강 채팅
              </button>
              <button
                type="button"
                onClick={() => setActiveView('create')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activeView === 'create'
                    ? 'text-[#4B2E83] border-[#4B2E83]'
                    : 'border-transparent hover:text-[#4B2E83]'
                }`}
              >
                물품 등록
              </button>
              <button
                type="button"
                onClick={() => setActiveView('profile')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activeView === 'profile'
                    ? 'text-[#4B2E83] border-[#4B2E83]'
                    : 'border-transparent hover:text-[#4B2E83]'
                }`}
              >
                마이 인하
              </button>
            </nav>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveView('create')}
                className="min-h-[40px] px-4 rounded-xl bg-[#FF5A36] text-white text-xs font-bold hover:bg-[#ea4d2b] transition-colors whitespace-nowrap shrink-0"
              >
                + 물품 등록
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Screen Switcher */}
      <main>
        {activeView === 'onboarding' && (
          <OnboardingScreen
            profile={profile}
            onComplete={handleCompleteOnboarding}
          />
        )}

        {activeView === 'home' && (
          <HomeMarketScreen
            listings={listings}
            isLoading={isLoadingListings}
            favoriteIds={favoriteIds}
            notifications={notifications}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleSelectListing}
            onOpenCreate={() => setActiveView('create')}
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
            }
            onSelectNotificationListing={(listingId) => {
              if (!listingId) return;
              const target = listings.find((l) => l.id === listingId);
              if (target) handleSelectListing(target);
            }}
          />
        )}

        {activeView === 'detail' && activeListing && (
          <ListingDetailScreen
            listing={activeListing}
            currentUser={profile}
            isFavorite={favoriteIds.includes(activeListing.id)}
            onBack={() => setActiveView('home')}
            onToggleFavorite={handleToggleFavorite}
            onStartChat={handleStartChat}
            onToggleStatus={handleToggleListingStatus}
            onShareToast={(msg) => showToast(msg, 'info')}
          />
        )}

        {activeView === 'create' && (
          <CreateListingScreen
            currentUser={profile}
            isSubmitting={isSubmittingListing}
            onBack={() => setActiveView('home')}
            onSubmitListing={handleSubmitListing}
          />
        )}

        {activeView === 'chat' && (
          <ChatScreen
            threads={chatThreads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onBack={() => setActiveView('home')}
            onSendMessage={handleSendChatMessage}
            onBookAppointment={handleBookAppointment}
            onCancelAppointment={handleCancelAppointment}
            onOpenListingById={(listingId) => {
              const found = listings.find((l) => l.id === listingId);
              if (found) handleSelectListing(found);
            }}
          />
        )}

        {activeView === 'profile' && (
          <MyInhaScreen
            profile={profile}
            listings={listings}
            favoriteIds={favoriteIds}
            onUpdateAvatar={(avatarUrl) => {
              updateProfile({ avatarUrl });
              showToast('프로필 사진이 업데이트되었습니다!');
            }}
            onSelectListing={handleSelectListing}
            onToggleFavorite={handleToggleFavorite}
            onOpenCreate={() => setActiveView('create')}
            onReopenOnboarding={() => setActiveView('onboarding')}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      {showMobileBottomNav && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E3F3] pb-safe"
          aria-label="하단 내비게이션"
        >
          <div className="grid grid-cols-4 items-center h-16">
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                activeView === 'home' ? 'text-[#4B2E83]' : 'text-slate-400'
              }`}
            >
              <Home className={`w-5 h-5 ${activeView === 'home' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[11px] font-bold tracking-tight">홈 마켓</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('create')}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-[#FF5A36]"
            >
              <PlusCircle className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-tight">물품 등록</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('chat')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                activeView === 'chat' ? 'text-[#4B2E83]' : 'text-slate-400'
              }`}
            >
              <MessageCircle className={`w-5 h-5 ${activeView === 'chat' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[11px] font-bold tracking-tight">채팅</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                activeView === 'profile' ? 'text-[#4B2E83]' : 'text-slate-400'
              }`}
            >
              <User className={`w-5 h-5 ${activeView === 'profile' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[11px] font-bold tracking-tight">마이인하</span>
            </button>
          </div>
        </nav>
      )}

      {/* Non-blocking Toast Banner */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-md pointer-events-none">
          <div
            className={`rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs font-bold text-white pointer-events-auto ${
              toast.tone === 'success' ? 'bg-[#4B2E83]' : 'bg-[#181326]'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#FF8C73] shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-[#FF8C73] shrink-0" />
            )}
            <span className="leading-snug">{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
