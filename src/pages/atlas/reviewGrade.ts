// Course-sized sample thresholds. Only explicit recommendations count.
export function reviewGrade(
  rows: { author_quality: number | null }[],
  chinese: boolean,
) {
  let yes = 0;
  let no = 0;
  for (const { author_quality: q } of rows) {
    if (q == null) continue;
    if (q >= 4) yes++;
    if (q <= 2) no++;
  }
  const total = yes + no;
  const rate = total ? Math.floor((100 * yes) / total) : 0;
  const labels = chinese
    ? [
        '暂无推荐',
        '样本较少',
        '差评如潮',
        '特别差评',
        '差评',
        '多半差评',
        '褒贬不一',
        '多半好评',
        '好评',
        '特别好评',
        '好评如潮',
      ]
    : [
        'No verdict',
        'Few reviews',
        'Overwhelmingly Negative',
        'Very Negative',
        'Negative',
        'Mostly Negative',
        'Mixed',
        'Mostly Positive',
        'Positive',
        'Very Positive',
        'Overwhelmingly Positive',
      ];
  function rank() {
    if (total < 2) return total;
    if (rate >= 95 && total >= 20) return 10;
    if (rate >= 80) return total >= 5 ? 9 : 8;
    if (rate >= 70) return 7;
    if (rate >= 40) return 6;
    if (rate >= 20) return 5;
    if (rate < 5 && total >= 20) return 2;
    return total >= 5 ? 3 : 4;
  }
  const index = rank();
  const tone =
    index < 2
      ? 'none'
      : index < 6
      ? 'negative'
      : index === 6
      ? 'mixed'
      : 'positive';
  return { label: labels[index], tone, yes, total, rate };
}
