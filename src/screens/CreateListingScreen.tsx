import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Loader2,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Listing, UserProfile } from '../types/market';
import { CAMPUS_ZONES } from '../data/seedListings';
import { PhotoCaptureSheet } from '../components/PhotoCaptureSheet';
import { SafeImage } from '../components/SafeImage';

interface CreateListingScreenProps {
  currentUser: UserProfile;
  isSubmitting: boolean;
  onBack: () => void;
  onSubmitListing: (payload: Omit<Listing, 'id' | 'created_at'>) => Promise<void>;
}

const CATEGORIES = ['전공서적/필기', '실습복/유니폼', '실습 기자재/공구'] as const;
const CONDITIONS = ['미개봉 새상품', '거의 새것', '깨끗함', '사용감 적음', '필기감 있음'] as const;

export function CreateListingScreen({
  currentUser,
  isSubmitting,
  onBack,
  onSubmitListing,
}: CreateListingScreenProps) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [isPhotoSheetOpen, setIsPhotoSheetOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('전공서적/필기');
  const [departmentBadge, setDepartmentBadge] = useState<string>(currentUser.department);
  const [conditionBadge, setConditionBadge] = useState<string>('거의 새것');
  const [priceInput, setPriceInput] = useState('');
  const [isFreeShare, setIsFreeShare] = useState(false);
  const [description, setDescription] = useState('');
  const [preferredZones, setPreferredZones] = useState<string[]>(['7호관 종합관 1층']);
  const [formError, setFormError] = useState('');

  function toggleZone(zone: string) {
    setPreferredZones((prev) => {
      if (prev.includes(zone)) {
        return prev.length > 1 ? prev.filter((z) => z !== zone) : prev;
      }
      return [...prev, zone];
    });
  }

  function handleUploadedPhotos(urls: string[]) {
    setPhotos((prev) => [...prev, ...urls].slice(0, 10));
  }

  function removePhoto(idx: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  }

  function setAsRepresentative(idx: number) {
    if (idx === 0) return;
    setPhotos((prev) => {
      const target = prev[idx];
      const rest = prev.filter((_, i) => i !== idx);
      return [target, ...rest];
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('물품 제목을 입력해 주세요.');
      return;
    }

    const numericPrice = isFreeShare ? 0 : Number(priceInput.replace(/[^0-9]/g, ''));
    if (!isFreeShare && (!numericPrice || numericPrice <= 0)) {
      setFormError('판매 가격을 입력하거나 무료 나눔을 선택해 주세요.');
      return;
    }

    if (!description.trim()) {
      setFormError('물품 상태와 거래 가능 시간 등 자세한 설명을 적어 주세요.');
      return;
    }

    const defaultFallbackImg =
      category === '실습복/유니폼'
        ? '/src/assets/images/item_aviation_uniform_1796113042351.jpg'
        : category === '실습 기자재/공구'
          ? '/src/assets/images/item_multimeter_kit_1796113041675.jpg'
          : '/src/assets/images/item_textbook_cad_1796113041053.jpg';

    const finalImages = photos.length > 0 ? photos : [defaultFallbackImg];

    await onSubmitListing({
      title: title.trim(),
      description: description.trim(),
      price_krw: numericPrice,
      is_free_share: isFreeShare,
      category,
      department_badge: departmentBadge.trim() || currentUser.department,
      condition_badge: conditionBadge,
      seller_name: currentUser.name,
      seller_dept_year: `${currentUser.department} ${currentUser.studentYear}`,
      manner_grade: currentUser.mannerGrade,
      manner_score: currentUser.mannerScore,
      campus_zone: preferredZones[0] || '7호관 종합관 1층',
      preferred_zones: preferredZones,
      urgency_badge: isFreeShare ? '선후배 나눔' : '오늘 공강 직거래',
      image_url: finalImages[0],
      image_urls: finalImages,
      is_reserved: false,
      is_sold: false,
      favorites_count: 0,
    });
  }

  return (
    <div className="pb-28 md:pb-12">
      {/* Top App Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EFEBF9]">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#181326] hover:bg-[#F7F5FC]"
            aria-label="뒤로 가기"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <h1 className="text-base font-extrabold text-[#181326]">Item Listing · 물품 등록</h1>
          </div>
          <div className="w-10" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Top Banner */}
        <div className="rounded-2xl bg-[#EFEBF9] border border-[#DFD6F7] px-4 py-3.5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#4B2E83] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#4B2E83]">
              인하공전 공식 인증 학우들에게만 공개됩니다
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              교내 안심존에서 공강 시간에 맞춰 안전하게 직거래하세요.
            </p>
          </div>
        </div>

        {/* Photo Upload Section (Max 10) */}
        <div className="bg-white rounded-2xl border border-[#E8E3F3] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-[#181326]">
              물품 사진 <span className="text-xs font-semibold text-slate-400 tabular-nums">({photos.length}/10)</span>
            </label>
            <span className="text-[11px] text-[#5B3CC4] font-medium">
              사진을 누르면 대표 사진으로 설정됩니다
            </span>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {photos.length < 10 && (
              <button
                type="button"
                onClick={() => setIsPhotoSheetOpen(true)}
                className="w-24 h-24 rounded-2xl border-2 border-dashed border-[#D3C8F2] bg-[#FAF8FF] hover:bg-[#EFEBF9] flex flex-col items-center justify-center gap-1 text-[#4B2E83] shrink-0 transition-colors"
              >
                <Camera className="w-6 h-6" />
                <span className="text-xs font-bold">사진 추가</span>
                <span className="text-[10px] text-slate-500 tabular-nums">{photos.length}/10</span>
              </button>
            )}

            {photos.map((url, idx) => (
              <div
                key={`${url.slice(0, 24)}-${idx}`}
                className="relative w-24 h-24 rounded-2xl overflow-hidden border border-[#E8E3F3] shrink-0 group bg-[#F7F5FC]"
              >
                <button
                  type="button"
                  onClick={() => setAsRepresentative(idx)}
                  className="w-full h-full block"
                  title="대표 사진으로 지정"
                >
                  <SafeImage
                    src={url}
                    alt={`물품 사진 ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>

                {idx === 0 && (
                  <span className="absolute bottom-0 inset-x-0 bg-[#4B2E83]/90 text-white text-[10px] font-bold text-center py-0.5">
                    대표
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black"
                  aria-label="사진 삭제"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Item Info Card */}
        <div className="bg-white rounded-2xl border border-[#E8E3F3] p-4 sm:p-5 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">글 제목</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 기계공학 CAD 교재 + 중간/기말 요약 필기"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B3CC4]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">카테고리 선택</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[42px] px-2 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#4B2E83] text-white'
                        : 'bg-[#F7F5FC] text-slate-700 border border-[#E8E3F3] hover:border-[#5B3CC4]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department & Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">관련 학과</label>
              <input
                type="text"
                value={departmentBadge}
                onChange={(e) => setDepartmentBadge(e.target.value)}
                placeholder="예: 기계공학과"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B3CC4]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">물품 상태</label>
              <select
                value={conditionBadge}
                onChange={(e) => setConditionBadge(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#5B3CC4]"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Price + Free Share */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">판매 가격 (원)</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={isFreeShare}
                  value={isFreeShare ? '0' : priceInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '');
                    setPriceInput(digits ? Number(digits).toLocaleString('ko-KR') : '');
                  }}
                  placeholder="₩ 가격 입력 (예: 15,000)"
                  className={`w-full h-11 px-3.5 pr-10 rounded-xl border text-sm font-bold tabular-nums focus:outline-none ${
                    isFreeShare
                      ? 'bg-slate-100 border-slate-200 text-slate-400'
                      : 'bg-white border-slate-200 text-[#181326] focus:border-[#5B3CC4]'
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  원
                </span>
              </div>

              <label className="min-h-[44px] px-3.5 rounded-xl border border-[#E8E3F3] bg-[#FAF8FF] flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isFreeShare}
                  onChange={(e) => setIsFreeShare(e.target.checked)}
                  className="w-4 h-4 accent-[#FF5A36]"
                />
                <span className="text-xs font-bold text-[#4B2E83]">무료 나눔 (선후배 나눔)</span>
              </label>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">자세한 설명</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="사용 기간, 필기 여부, 실습복 사이즈, 거래 가능한 공강 요일/시간을 적어주세요."
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm leading-relaxed focus:outline-none focus:border-[#5B3CC4]"
            />
          </div>
        </div>

        {/* Preferred Campus Zones Multi-Select */}
        <div className="bg-white rounded-2xl border border-[#E8E3F3] p-4 sm:p-5 space-y-3">
          <div>
            <label className="text-sm font-extrabold text-[#181326] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#FF5A36]" />
              <span>선호하는 교내 직거래 장소</span>
            </label>
            <p className="text-xs text-slate-500 mt-0.5">
              여러 장소를 동시에 선택할 수 있습니다. (첫 번째 선택 장소가 대표 위치로 표시됩니다)
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CAMPUS_ZONES.map((zone) => {
              const selected = preferredZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    selected
                      ? 'bg-[#4B2E83] text-white shadow-xs'
                      : 'bg-[#F7F5FC] text-slate-700 border border-[#E8E3F3] hover:border-[#5B3CC4]'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5" />}
                  <span>{zone}</span>
                </button>
              );
            })}
          </div>
        </div>

        {formError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-600">
            {formError}
          </div>
        )}

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[52px] rounded-2xl bg-[#FF5A36] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-[#ea4d2b] active:scale-[0.99] transition-all shadow-lg shadow-[#FF5A36]/25 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Supabase DB에 등록 중...</span>
            </>
          ) : (
            <>
              <span>인하공전 학우들에게 공개하기</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <PhotoCaptureSheet
        isOpen={isPhotoSheetOpen}
        title="물품 사진 촬영 및 추가"
        subtitle={`최대 10장까지 등록할 수 있어요. (현재 ${photos.length}장)`}
        folder="listings"
        allowMultiple={true}
        maxFiles={Math.max(1, 10 - photos.length)}
        onClose={() => setIsPhotoSheetOpen(false)}
        onUploaded={handleUploadedPhotos}
      />
    </div>
  );
}
