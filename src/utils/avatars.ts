import type { Gender } from '../types/signbridge';

export const AVATAR_ASSETS = {
  male: {
    profile: '/src/assets/images/user_avatar_kandora_1798479817245.jpg',
    signer: '/src/assets/images/sign_avatar_kandora_1798479817999.jpg',
  },
  female: {
    profile: '/src/assets/images/user_avatar_female_1798480076143.jpg',
    signer: '/src/assets/images/sign_avatar_female_1798480076602.jpg',
  },
} as const;

export function getProfileAvatar(gender: Gender): string {
  return AVATAR_ASSETS[gender]?.profile ?? AVATAR_ASSETS.male.profile;
}

export function getSignerAvatar(gender: Gender): string {
  return AVATAR_ASSETS[gender]?.signer ?? AVATAR_ASSETS.male.signer;
}
