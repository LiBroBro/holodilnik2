import { Badge } from './ui';
import { C } from '../constants/tokens';

const MAP = {
  ready: [C.SUCCESS_SOFT, C.SUCCESS, 'ВСЁ ДОМА'],
  missing: [C.INFO_SOFT, C.INFO, 'НЕ ХВАТАЕТ'],
  new: [C.GREEN, C.GREEN_DEEP, 'НОВОЕ'],
  neutral: [C.CARD_MUTED, C.MUTED, ''],
  brand: [C.GREEN, C.GREEN_DEEP, 'КУХНЯ ДОМА'],
  danger: [C.ERROR_SOFT, C.ERROR, 'ВАЖНО'],
  count: [C.INFO, C.WHITE, ''],
  web: [C.INFO_SOFT, C.INFO, 'ИНТЕРНЕТ'],
  pending: [C.WARNING_SOFT, C.WARNING, 'ОЖИДАЕТ'],
  in_progress: [C.INFO_SOFT, C.INFO, 'В РАБОТЕ'],
  completed: [C.SUCCESS_SOFT, C.SUCCESS, 'ВЫПОЛНЕН'],
  cancelled: [C.ERROR_SOFT, C.ERROR, 'ОТКЛОНЁН'],
};

export function getStatusConfig(status) {
  const b = MAP[String(status || '').toLowerCase()];
  return b ? { bg: b[0], fg: b[1], label: b[2] } : { bg: C.CARD_MUTED, fg: C.TEXT, label: String(status || '').toUpperCase() };
}

export default Badge;
