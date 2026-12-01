import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ChatThread } from '../types/market';
import { formatPriceKrw } from '../utils/format';
import { CAMPUS_ZONES } from '../data/seedListings';
import { PhotoCaptureSheet } from '../components/PhotoCaptureSheet';
import { SafeImage } from '../components/SafeImage';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onBack: () => void;
  onSendMessage: (threadId: string, payload: { text?: string; imageUrl?: string }) => void;
  onBookAppointment: (
    threadId: string,
    slot: { dateLabel: string; timeLabel: string; zone: string }
  ) => void;
  onCancelAppointment: (threadId: string) => void;
  onOpenListingById: (listingId: string) => void;
}

const QUICK_PHRASES = [
  '지금 출발해요!',
  '도착했습니다!',
  '7호관 로비 1층이에요',
  '네, 그 시간에 가능합니다!',
];

const FREE_TIME_SLOTS = [
  { dateLabel: '오늘(화)', timeLabel: '13:30 - 14:30' },
  { dateLabel: '수요일', timeLabel: '11:00 - 12:00' },
  { dateLabel: '목요일', timeLabel: '15:00 - 16:00' },
];

export function ChatScreen({
  threads,
  activeThreadId,
  onSelectThread,
  onBack,
  onSendMessage,
  onBookAppointment,
  onCancelAppointment,
  onOpenListingById,
}: ChatScreenProps) {
  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const [messageInput, setMessageInput] = useState('');
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [customSlotIndex, setCustomSlotIndex] = useState(0);
  const [customZone, setCustomZone] = useState(activeThread?.selectedSafeZone || '7호관 종합관 1층');
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeThread) {
      setCustomZone(activeThread.appointment?.zone || activeThread.selectedSafeZone);
    }
  }, [activeThread?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length]);

  if (!activeThread) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#181326]">진행 중인 캠퍼스 직거래 채팅이 없습니다.</p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-[#4B2E83] text-white text-xs font-bold"
        >
          마켓 둘러보기
        </button>
      </div>
    );
  }

  function handleSendText(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    onSendMessage(activeThread.id, { text: trimmed });
    setMessageInput('');
  }

  function handleConfirmSuggestedSlot() {
    onBookAppointment(activeThread.id, {
      dateLabel: activeThread.suggestedSlot.dateLabel,
      timeLabel: activeThread.suggestedSlot.timeLabel,
      zone: activeThread.selectedSafeZone || activeThread.suggestedSlot.zone,
    });
  }

  function handleConfirmReschedule() {
    const chosenSlot = FREE_TIME_SLOTS[customSlotIndex] || FREE_TIME_SLOTS[0];
    onBookAppointment(activeThread.id, {
      dateLabel: chosenSlot.dateLabel,
      timeLabel: chosenSlot.timeLabel,
      zone: customZone,
    });
    setIsRescheduleOpen(false);
  }

  return (
    <div className="max-w-6xl mx-auto md:px-6 md:py-5 pb-20 md:pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Desktop Thread List */}
        <aside className="hidden lg:block lg:col-span-4 bg-white rounded-2xl border border-[#E8E3F3] overflow-hidden h-[calc(100vh-120px)]">
          <div className="px-5 py-4 border-b border-[#EFEBF9]">
            <h2 className="text-base font-extrabold text-[#181326]">캠퍼스 직거래 채팅</h2>
            <p className="text-xs text-slate-500 mt-0.5">공강 시간표 기반 약속 매칭</p>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto h-full pb-16">
            {threads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              const active = thread.id === activeThread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                    active ? 'bg-[#F7F5FC]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-[#EFEBF9] shrink-0">
                    <SafeImage
                      src={thread.partnerAvatarUrl}
                      alt={thread.partnerName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#181326] truncate">
                        {thread.partnerName}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {lastMsg?.timestamp || ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#5B3CC4] font-semibold truncate">
                      {thread.listingTitle}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMsg?.imageUrl ? '[사진을 보냈습니다]' : lastMsg?.text || ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Column */}
        <section className="lg:col-span-8 bg-white md:rounded-2xl md:border border-[#E8E3F3] flex flex-col min-h-[calc(100vh-64px)] md:h-[calc(100vh-120px)] overflow-hidden">
          {/* Chat Top Header */}
          <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#EFEBF9] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#181326] hover:bg-[#F7F5FC]"
                aria-label="뒤로 가기"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EFEBF9] shrink-0">
                <SafeImage
                  src={activeThread.partnerAvatarUrl}
                  alt={activeThread.partnerName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-[#181326] truncate">
                    {activeThread.partnerName}
                  </span>
                  <span className="text-[11px] font-bold text-[#5B3CC4]">
                    매너 {activeThread.partnerMannerScore.toFixed(2)} {activeThread.partnerMannerGrade}
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">{activeThread.partnerDeptYear}</p>
              </div>
            </div>

            {threads.length > 1 && (
              <select
                value={activeThread.id}
                onChange={(e) => onSelectThread(e.target.value)}
                className="lg:hidden h-9 px-2.5 rounded-lg border border-[#E8E3F3] text-xs font-semibold bg-[#F7F5FC] text-[#4B2E83] max-w-[130px]"
                aria-label="대화방 선택"
              >
                {threads.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.partnerName} · {t.listingTitle.slice(0, 10)}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Pinned Listing Summary Card */}
          <div className="px-4 py-2.5 bg-[#FAF8FF] border-b border-[#EFEBF9] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenListingById(activeThread.listingId)}
              className="flex items-center gap-3 min-w-0 text-left flex-1"
            >
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-[#E8E3F3] shrink-0">
                <SafeImage
                  src={activeThread.listingImageUrl}
                  alt={activeThread.listingTitle}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#181326] truncate">
                  {activeThread.listingTitle}
                </p>
                <p className="text-xs font-extrabold text-[#4B2E83] tabular-nums mt-0.5">
                  {formatPriceKrw(activeThread.listingPriceKrw, activeThread.listingIsFreeShare)}
                </p>
              </div>
            </button>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                activeThread.appointment?.status === 'confirmed' || activeThread.listingReserved
                  ? 'bg-[#4B2E83] text-white'
                  : 'bg-[#EFEBF9] text-[#4B2E83]'
              }`}
            >
              {activeThread.appointment?.status === 'confirmed' || activeThread.listingReserved
                ? '예약중'
                : '거래가능'}
            </span>
          </div>

          {/* Scrollable Chat Content + Timetable Match Card */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7F5FC]/55">
            {/* Timetable Match Card or Confirmed Appointment Card */}
            {activeThread.appointment?.status === 'confirmed' && !isRescheduleOpen ? (
              <div className="bg-white rounded-2xl border border-[#5B3CC4]/35 p-4 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#4B2E83] font-extrabold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>공강 직거래 약속이 확정되었어요!</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    약속 확정
                  </span>
                </div>

                <div className="rounded-xl bg-[#F7F5FC] p-3 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-[#181326]">
                    <CalendarClock className="w-4 h-4 text-[#5B3CC4]" />
                    <span>
                      {activeThread.appointment.dateLabel} · {activeThread.appointment.timeLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="w-4 h-4 text-[#FF5A36]" />
                    <span>{activeThread.appointment.zone} (CCTV 24시간 녹화구역)</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRescheduleOpen(true)}
                    className="min-h-[40px] rounded-xl border border-[#E8E3F3] bg-white text-xs font-bold text-[#4B2E83] hover:bg-[#F7F5FC]"
                  >
                    일정 변경
                  </button>
                  <button
                    type="button"
                    onClick={() => onCancelAppointment(activeThread.id)}
                    className="min-h-[40px] rounded-xl border border-red-200 bg-red-50/70 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    약속 취소
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#DFD6F7] p-4 shadow-xs space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#EFEBF9] text-[#4B2E83] flex items-center justify-center shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold text-[#4B2E83]">
                      서로의 시간표에서 겹치는 공강 시간을 찾았어요!
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      추천 일시: <strong className="text-[#181326]">{activeThread.suggestedSlot.dateLabel} {activeThread.suggestedSlot.timeLabel}</strong> · {activeThread.selectedSafeZone}
                    </p>
                  </div>
                </div>

                {isRescheduleOpen ? (
                  <div className="space-y-3 pt-1 border-t border-slate-100">
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-500">공강 시간 선택</span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        {FREE_TIME_SLOTS.map((slot, idx) => (
                          <button
                            key={slot.dateLabel}
                            type="button"
                            onClick={() => setCustomSlotIndex(idx)}
                            className={`p-2 rounded-xl text-xs font-bold border text-left transition-colors ${
                              customSlotIndex === idx
                                ? 'bg-[#4B2E83] text-white border-[#4B2E83]'
                                : 'bg-[#F7F5FC] text-slate-700 border-[#E8E3F3]'
                            }`}
                          >
                            <div>{slot.dateLabel}</div>
                            <div className="text-[11px] opacity-85 tabular-nums">{slot.timeLabel}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-500">교내 안심존 선택</span>
                      <select
                        value={customZone}
                        onChange={(e) => setCustomZone(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-[#E8E3F3] text-xs font-semibold bg-white"
                      >
                        {CAMPUS_ZONES.map((z) => (
                          <option key={z} value={z}>
                            {z}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsRescheduleOpen(false)}
                        className="flex-1 min-h-[40px] rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                      >
                        닫기
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmReschedule}
                        className="flex-1 min-h-[40px] rounded-xl bg-[#FF5A36] text-white text-xs font-bold"
                      >
                        변경된 일정 확정
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmSuggestedSlot}
                      className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#FF5A36] text-white text-xs font-extrabold hover:bg-[#ea4d2b] transition-colors"
                    >
                      이 시간에 직거래 약속 잡기
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsRescheduleOpen(true)}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F5FC] border border-[#E8E3F3] text-xs font-bold text-[#4B2E83]"
                    >
                      다른 시간
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Safety Notice */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 py-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5B3CC4]" />
              <span>교내 CCTV 안심구역 직거래 시 사기 걱정 없이 안전합니다.</span>
            </div>

            {/* Messages */}
            <div className="space-y-3">
              {activeThread.messages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <span className="px-3.5 py-1.5 rounded-full bg-[#EFEBF9] text-[#4B2E83] text-[11px] font-semibold">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                const isMe = msg.sender === 'me';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMe && (
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-[#EFEBF9] shrink-0">
                        <SafeImage
                          src={activeThread.partnerAvatarUrl}
                          alt={activeThread.partnerName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {isMe && (
                      <span className="text-[10px] text-slate-400 shrink-0 pb-1">
                        {msg.timestamp}
                      </span>
                    )}

                    <div
                      className={`max-w-[75%] rounded-2xl overflow-hidden ${
                        msg.imageUrl
                          ? 'bg-white border border-[#E8E3F3] p-1'
                          : isMe
                            ? 'bg-[#4B2E83] text-white px-3.5 py-2.5 rounded-br-xs'
                            : 'bg-white text-[#181326] border border-[#E8E3F3] px-3.5 py-2.5 rounded-bl-xs'
                      }`}
                    >
                      {msg.imageUrl ? (
                        <button
                          type="button"
                          onClick={() => setZoomImageUrl(msg.imageUrl || null)}
                          className="block rounded-xl overflow-hidden max-w-[220px]"
                        >
                          <SafeImage
                            src={msg.imageUrl}
                            alt="채팅 전송 이미지"
                            className="w-full h-auto max-h-60 object-cover"
                          />
                        </button>
                      ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      )}
                    </div>

                    {!isMe && (
                      <span className="text-[10px] text-slate-400 shrink-0 pb-1">
                        {msg.timestamp}
                      </span>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Quick Reply Chips + Input Bar */}
          <div className="bg-white border-t border-[#EFEBF9] px-3 sm:px-4 pt-2.5 pb-3 space-y-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onSendMessage(activeThread.id, { text: phrase })}
                  className="min-h-[34px] px-3 rounded-full bg-[#F7F5FC] border border-[#E8E3F3] text-xs font-semibold text-[#4B2E83] hover:bg-[#EFEBF9] whitespace-nowrap shrink-0 transition-colors"
                >
                  {phrase}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendText} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPhotoOpen(true)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F7F5FC] border border-[#E8E3F3] text-[#4B2E83] flex items-center justify-center hover:bg-[#EFEBF9] shrink-0"
                aria-label="사진 촬영 및 전송"
              >
                <Plus className="w-5 h-5" />
              </button>

              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="학우에게 보낼 메시지를 입력하세요..."
                className="flex-1 h-11 px-4 rounded-xl bg-[#F7F5FC] border border-[#E8E3F3] text-sm focus:outline-none focus:border-[#5B3CC4]"
              />

              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FF5A36] text-white flex items-center justify-center hover:bg-[#ea4d2b] disabled:bg-slate-200 disabled:text-slate-400 transition-colors shrink-0"
                aria-label="메시지 전송"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Chat Photo Capture / Upload Sheet */}
      <PhotoCaptureSheet
        isOpen={isPhotoOpen}
        title="채팅 사진 촬영 및 전송"
        subtitle="거래 장소 도착 사진이나 물품 실물 사진을 바로 촬영해 보내세요."
        folder="chat"
        allowMultiple={false}
        onClose={() => setIsPhotoOpen(false)}
        onUploaded={(urls) => {
          if (urls[0]) {
            onSendMessage(activeThread.id, { imageUrl: urls[0] });
          }
        }}
      />

      {/* Image Lightbox */}
      {zoomImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImageUrl(null)}
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center"
            aria-label="닫기"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={zoomImageUrl}
            alt="확대 이미지"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
