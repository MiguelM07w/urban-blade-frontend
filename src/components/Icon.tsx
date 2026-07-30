import React from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

const ICONS = {
  home: { family: 'ion', name: 'home' },
  calendar: { family: 'ion', name: 'calendar-outline' },
  calendarCheck: { family: 'mci', name: 'calendar-check' },
  scissors: { family: 'mci', name: 'content-cut' },
  razor: { family: 'mci', name: 'razor-double-edge' },
  sparkles: { family: 'ion', name: 'sparkles' },
  person: { family: 'ion', name: 'person' },
  personOutline: { family: 'ion', name: 'person-outline' },
  mail: { family: 'ion', name: 'mail-outline' },
  lock: { family: 'ion', name: 'lock-closed-outline' },
  login: { family: 'ion', name: 'log-in-outline' },
  chat: { family: 'ion', name: 'chatbubble-ellipses' },
  chatOutline: { family: 'ion', name: 'chatbubble-ellipses-outline' },
  heart: { family: 'ion', name: 'heart' },
  heartOutline: { family: 'ion', name: 'heart-outline' },
  time: { family: 'ion', name: 'time-outline' },
  history: { family: 'mci', name: 'history' },
  receipt: { family: 'ion', name: 'receipt-outline' },
  bell: { family: 'ion', name: 'notifications-outline' },
  star: { family: 'ion', name: 'star' },
  starOutline: { family: 'ion', name: 'star-outline' },
  shield: { family: 'ion', name: 'shield-checkmark-outline' },
  location: { family: 'ion', name: 'location-outline' },
  gift: { family: 'ion', name: 'gift-outline' },
  logout: { family: 'ion', name: 'log-out-outline' },
  edit: { family: 'ion', name: 'create-outline' },
  camera: { family: 'ion', name: 'camera' },
  image: { family: 'ion', name: 'image' },
  images: { family: 'ion', name: 'images-outline' },
  chevronRight: { family: 'ion', name: 'chevron-forward' },
  chevronBack: { family: 'ion', name: 'chevron-back' },
  chevronDown: { family: 'ion', name: 'chevron-down' },
  chevronUp: { family: 'ion', name: 'chevron-up' },
  close: { family: 'ion', name: 'close' },
  check: { family: 'ion', name: 'checkmark' },
  doubleCheck: { family: 'ion', name: 'checkmark-done' },
  checkCircle: { family: 'ion', name: 'checkmark-circle' },
  closeCircle: { family: 'ion', name: 'close-circle' },
  ban: { family: 'mci', name: 'account-cancel-outline' },
  share: { family: 'ion', name: 'share-social' },
  add: { family: 'ion', name: 'add' },
  remove: { family: 'ion', name: 'remove' },
  trash: { family: 'ion', name: 'trash-outline' },
  phone: { family: 'ion', name: 'call' },
  map: { family: 'ion', name: 'map-outline' },
  navigate: { family: 'ion', name: 'navigate' },
  stats: { family: 'ion', name: 'stats-chart' },
  cash: { family: 'ion', name: 'cash-outline' },
  warning: { family: 'ion', name: 'warning-outline' },
  info: { family: 'ion', name: 'information-circle-outline' },
  google: { family: 'ion', name: 'logo-google' },
  arrowForward: { family: 'ion', name: 'arrow-forward' },
  send: { family: 'ion', name: 'send' },
  refresh: { family: 'ion', name: 'refresh' },
  eye: { family: 'ion', name: 'eye-outline' },
  eyeOff: { family: 'ion', name: 'eye-off-outline' },
  store: { family: 'ion', name: 'storefront-outline' },
  cart: { family: 'ion', name: 'cart-outline' },
  pending: { family: 'ion', name: 'hourglass-outline' },
  filter: { family: 'ion', name: 'options-outline' },
  clock: { family: 'mci', name: 'clock-outline' },
  sunny: { family: 'ion', name: 'sunny-outline' },
  moon: { family: 'ion', name: 'moon-outline' },
  cutTrend: { family: 'mci', name: 'fire' },
  medal: { family: 'ion', name: 'medal-outline' },
  // ── Redes sociales ──
  instagram: { family: 'ion', name: 'logo-instagram' },
  facebook: { family: 'ion', name: 'logo-facebook' },
  tiktok: { family: 'ion', name: 'logo-tiktok' },
  whatsapp: { family: 'ion', name: 'logo-whatsapp' },
  youtube: { family: 'ion', name: 'logo-youtube' },
  x: { family: 'mci', name: 'twitter' },
} as const;

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  style?: object;
}

export function Icon({ name, size = 22, color, style }: Props) {
  const theme = useTheme();
  const spec = ICONS[name];
  const tint = color ?? theme.colors.text;
  if (spec.family === 'mci') {
    return <MaterialCommunityIcons name={spec.name as never} size={size} color={tint} style={style} />;
  }
  return <Ionicons name={spec.name as never} size={size} color={tint} style={style} />;
}