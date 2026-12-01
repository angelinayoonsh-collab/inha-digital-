import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  GraduationCap,
  Mail,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import type { UserProfile } from '../types/market';
import { PhotoCaptureSheet } from '../components/PhotoCaptureSheet';
import { SafeImage } from '../components/SafeImage';

interface OnboardingScreenProps {
  profile: UserProfile;
  onComplete: (updatedProfile: Partial<UserProfile>, notice?: string) => void;
}

const DEPARTMENTS = [
  '컴퓨터정보공학과',
  '기계공학과',
  '항공운항과',
  '전자공학과',
  '건축학과',
  '항공기계공학과',
  '호텔경영학과',
  '산업디자인학과',
];

export function OnboardingScreen({ profile, onComplete }: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'student_id'>('webmail');

  // Webmail state
  const [emailInput, setEmailInput] = useState(profile.email || 'minseo23@itc.ac.kr');
  const [codeSent, setCodeSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [emailError, setEmailError] = useState('');

  // Student ID photo state
  const [idCardUrl, setIdCardUrl] = useState(profile.studentIdCardImageUrl || '');
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);

  // Shared student info
  const [name, setName] = useState(profile.name);
  const [department, setDepartment] = useState(profile.department);
  const [studentYear, setStudentYear] = useState(profile.studentYear);

  function handleSendOtp() {
    const trimmed = emailInput.trim();
    if (!trimmed || !trimmed.toLowerCase().endsWith('@itc.ac.kr')) {
      setEmailError('인하공전 공식 웹메일(@itc.ac.kr) 주소를 입력해 주세요.');
      return;
    }
    setEmailError('');
    setCodeSent(true);
    setOtpInput('482910');
  }

  function handleVerifyWebmail(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed.toLowerCase().endsWith('@itc.ac.kr')) {
      setEmailError('인하공전 공식 웹메일(@itc.ac.kr)이 필요합니다.');
      return;
    }
    if (!codeSent || otpInput.trim().length < 4) {
      setEmailError('인증번호 발송 후 6자리 인증번호를 입력해 주세요.');
      return;
    }
    onComplete(
      {
        name: name.trim() || '김민서',
        department,
        studentYear,
        email: trimmed,
        verifiedMethod: 'webmail',
      },
      '웹메일(@itc.ac.kr) 공식 인증이 완료되었습니다!'
    );
  }

  function handleVerifyStudentId(e: React.FormEvent) {
    e.preventDefault();
    if (!idCardUrl) return;
    onComplete(
      {
        name: name.trim() || '김민서',
        department,
        studentYear,
        verifiedMethod: 'student_id',
        studentIdCardImageUrl: idCardUrl,
      },
      '모바일 학생증 촬영 인증이 완료되었습니다!'
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5FC] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Brand & Trust Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B2E83]">
            <GraduationCap className="w-4 h-4 text-[#FF5A36]" />
            <span>인하공업전문대학 공식 인증 마켓</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#181326] leading-tight text-balance">
              같은 캠퍼스 학우끼리,
              <br />
              <span className="text-[#4B2E83]">인하공전 마켓</span>에서 안전하게
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              전공서적부터 학과 실습복, 제도·전자 기자재까지. 웹메일(@itc.ac.kr) 또는 모바일 학생증 인증을 거친 재학생·졸업생만 거래할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-white rounded-2xl p-4 border border-[#E8E3F3]">
              <div className="flex items-center gap-2 text-[#4B2E83] font-bold text-sm mb-1">
                <ShieldCheck className="w-4 h-4 text-[#FF5A36]" />
                <span>CCTV 안심존 직거래</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                7호관 로비·중앙도서관·학생회관 등 교내 24시간 녹화구역에서 택배비 없이 거래하세요.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#E8E3F3]">
              <div className="flex items-center gap-2 text-[#4B2E83] font-bold text-sm mb-1">
                <CheckCircle2 className="w-4 h-4 text-[#5B3CC4]" />
                <span>공강 시간표 자동 매칭</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                서로 겹치는 공강 시간에 맞춰 1분 만에 교내 직거래 약속을 잡을 수 있습니다.
              </p>
            </div>
          </div>
        </div>

        {/* Right Authentication Card */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-3xl border border-[#E8E3F3] shadow-xl shadow-[#4B2E83]/5 overflow-hidden">
            <div className="bg-gradient-to-r from-[#4B2E83] to-[#5B3CC4] px-6 py-5 text-white">
              <p className="text-xs text-white/80 font-medium">InhaTC Verified Student Only</p>
              <h2 className="text-xl font-bold mt-0.5">재학생 인증하기</h2>
            </div>

            <div className="p-6 space-y-5">
              {/* Auth Method Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3F0FA] rounded-xl">
                <button
                  type="button"
                  onClick={() => setAuthTab('webmail')}
                  className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                    authTab === 'webmail'
                      ? 'bg-white text-[#4B2E83] shadow-xs'
                      : 'text-slate-600 hover:text-[#4B2E83]'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  웹메일 인증 (@itc.ac.kr)
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('student_id')}
                  className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                    authTab === 'student_id'
                      ? 'bg-white text-[#4B2E83] shadow-xs'
                      : 'text-slate-600 hover:text-[#4B2E83]'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  모바일 학생증 촬영
                </button>
              </div>

              {/* Common Student Profile Confirmation */}
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">이름</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="김민서"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B3CC4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">학과</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#5B3CC4]"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">학번</label>
                  <select
                    value={studentYear}
                    onChange={(e) => setStudentYear(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#5B3CC4]"
                  >
                    {['26학번', '25학번', '24학번', '23학번', '22학번', '21학번'].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {authTab === 'webmail' ? (
                <form onSubmit={handleVerifyWebmail} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      학교 웹메일 주소
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="student@itc.ac.kr"
                        className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B3CC4]"
                      />
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="min-h-[44px] px-4 rounded-xl bg-[#EFEBF9] text-[#4B2E83] text-xs font-bold hover:bg-[#e5def7] transition-colors whitespace-nowrap shrink-0"
                      >
                        {codeSent ? '재발송' : '인증번호 받기'}
                      </button>
                    </div>
                  </div>

                  {codeSent && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-600">인증번호 6자리</span>
                        <span className="text-[#5B3CC4] font-medium">테스트 코드 자동 입력됨: 482910</span>
                      </div>
                      <input
                        type="text"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        maxLength={6}
                        placeholder="6자리 숫자 입력"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#5B3CC4] bg-[#F7F5FC] text-sm font-bold tracking-widest tabular-nums focus:outline-none"
                      />
                    </div>
                  )}

                  {emailError && (
                    <p className="text-xs font-medium text-red-600">{emailError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#FF5A36] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ea4d2b] active:scale-[0.99] transition-all shadow-md shadow-[#FF5A36]/20"
                  >
                    <span>웹메일 인증 완료하고 시작하기</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyStudentId} className="space-y-4">
                  <div className="rounded-2xl border-2 border-dashed border-[#D6CCF0] bg-[#FAF8FF] p-4 text-center">
                    {idCardUrl ? (
                      <div className="space-y-3">
                        <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-white border border-[#E8E3F3]">
                          <SafeImage
                            src={idCardUrl}
                            alt="모바일 학생증 업로드 미리보기"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2.5 right-2.5 bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            이미지 확인됨
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCaptureOpen(true)}
                          className="min-h-[40px] px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 hover:bg-slate-50"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          학생증 다시 촬영 / 선택하기
                        </button>
                      </div>
                    ) : (
                      <div className="py-4 space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#EFEBF9] text-[#4B2E83] flex items-center justify-center mx-auto">
                          <Camera className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#181326]">
                            인하공전 모바일 학생증 또는 실물 학생증 촬영
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            학번과 학과가 보이도록 촬영하거나 캡처 이미지를 올려주세요.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCaptureOpen(true)}
                          className="min-h-[44px] px-5 rounded-xl bg-[#4B2E83] text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-[#3f2670] transition-colors"
                        >
                          <Camera className="w-4 h-4" />
                          카메라 촬영 / 사진 선택
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!idCardUrl}
                    className={`w-full min-h-[48px] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      idCardUrl
                        ? 'bg-[#FF5A36] text-white hover:bg-[#ea4d2b] shadow-md shadow-[#FF5A36]/20'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <span>학생증 인증 완료하고 마켓 입장</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>미리 둘러보고 싶으신가요?</span>
                <button
                  type="button"
                  onClick={() =>
                    onComplete(
                      {
                        name: name.trim() || '김민서',
                        department,
                        studentYear,
                        verifiedMethod: 'webmail',
                      },
                      '체험용 인하공전 정회원 인증으로 입장했습니다.'
                    )
                  }
                  className="min-h-[36px] font-semibold text-[#5B3CC4] hover:underline"
                >
                  체험용 빠른 인증 →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PhotoCaptureSheet
        isOpen={isCaptureOpen}
        title="모바일 학생증 촬영 및 업로드"
        subtitle="카메라로 학생증을 찍거나 갤러리에서 학생증 캡처 이미지를 선택해 주세요."
        folder="student-ids"
        allowMultiple={false}
        onClose={() => setIsCaptureOpen(false)}
        onUploaded={(urls, notice) => {
          if (urls[0]) {
            setIdCardUrl(urls[0]);
            if (notice) {
              // Storage fallback is seamlessly handled
            }
          }
        }}
      />
    </div>
  );
}
