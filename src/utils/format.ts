export function formatPriceKrw(priceKrw: number, isFreeShare: boolean): string {
  if (isFreeShare || priceKrw <= 0) {
    return '무료 나눔';
  }
  return `${priceKrw.toLocaleString('ko-KR')}원`;
}

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return '방금 전';

  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return '방금 전';
  if (mins < 60) return `${mins}분 전`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}일 전`;

  return new Date(isoString).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

export function getMannerBarPercent(score: number): number {
  const clamped = Math.max(0, Math.min(4.5, score));
  return Math.round((clamped / 4.5) * 100);
}
