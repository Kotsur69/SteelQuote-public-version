// Segment colours of the backwards base price panel. Won / lost / pending reuse the decision
// polarity colours (lib/chartColors.ts) so a won line is the same green as a won tile; "all
// offers" takes the neutral blue the rest of the panel uses for totals.

import type { BbpSegment } from '@/lib/analyticsBbp';
import { DECISION_COLOR } from '@/lib/chartColors';

export const BBP_SEGMENT_COLOR: Record<BbpSegment, string> = {
  all: 'var(--accent-cr)',
  won: DECISION_COLOR.won,
  lost: DECISION_COLOR.lost,
  pending: DECISION_COLOR.pending,
};
