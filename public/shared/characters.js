/**
 * 8 Iconic Hong Kong Comic Character Avatars (天九 SKY-9 ONLINE 角色圖鑑)
 * Shared between client UI and server AI/room manager.
 */
export const HK_CHARACTERS = [
  {
    id: 'hk_kungfu',
    name: '功夫雀聖',
    title: '九龍雀聖',
    tagline: '天下牌技，唯快不破，天九在手！',
    img: '/assets/avatars/hk_kungfu.jpg',
    halfImg: '/assets/fighters/hk_kungfu_half.jpg',
    fallbackEmoji: '🥋',
    accent: '#ef4444',
    stats: { power: 5, speed: 5, luck: 4 },
  },
  {
    id: 'hk_construction',
    name: '地盤佬',
    title: '鋼筋鐵骨硬漢',
    tagline: '落完地盤開一局，出牌夠晒力！',
    img: '/assets/avatars/hk_construction.jpg',
    halfImg: '/assets/fighters/hk_construction_half.jpg',
    fallbackEmoji: '🦺',
    accent: '#f97316',
    stats: { power: 5, speed: 3, luck: 4 },
  },
  {
    id: 'hk_dimsum',
    name: '點心阿姐',
    title: '酒樓點心達人',
    tagline: '蝦餃燒賣新鮮熱辣，食糊飲茶！',
    img: '/assets/avatars/hk_dimsum.jpg',
    halfImg: '/assets/fighters/hk_dimsum_half.jpg',
    fallbackEmoji: '🥟',
    accent: '#f59e0b',
    stats: { power: 4, speed: 4, luck: 5 },
  },
  {
    id: 'hk_student',
    name: '魚蛋妹',
    title: '旺角街頭少女',
    tagline: '篤完咖喱魚蛋就嚟大殺三方！',
    img: '/assets/avatars/hk_student.jpg',
    halfImg: '/assets/fighters/hk_student_half.jpg',
    fallbackEmoji: '🍡',
    accent: '#ec4899',
    stats: { power: 3, speed: 5, luck: 5 },
  },
  {
    id: 'hk_pauje',
    name: '包租婆',
    title: '屋邨大姐大',
    tagline: '唔好阻住我收租同結牌！',
    img: '/assets/avatars/hk_pauje.jpg',
    halfImg: '/assets/fighters/hk_pauje_half.jpg',
    fallbackEmoji: '👑',
    accent: '#14b8a6',
    stats: { power: 5, speed: 4, luck: 4 },
  },
  {
    id: 'hk_taxi',
    name: '的士大佬',
    title: '紅的夜更車神',
    tagline: '紅隧塞車都唔怕，最怕冇至尊！',
    img: '/assets/avatars/hk_taxi.jpg',
    halfImg: '/assets/fighters/hk_taxi_half.jpg',
    fallbackEmoji: '🚕',
    accent: '#dc2626',
    stats: { power: 4, speed: 5, luck: 3 },
  },
  {
    id: 'hk_delivery',
    name: '外賣仔',
    title: '全港最速車手',
    tagline: '外賣送到！順手幫你執多幾棟！',
    img: '/assets/avatars/hk_delivery.jpg',
    halfImg: '/assets/fighters/hk_delivery_half.jpg',
    fallbackEmoji: '🛵',
    accent: '#38bdf8',
    stats: { power: 3, speed: 5, luck: 4 },
  },
  {
    id: 'hk_liondance',
    name: '醒獅少年',
    title: '賀歲醒獅王',
    tagline: '咚咚撐！開局大吉大利！',
    img: '/assets/avatars/hk_liondance.jpg',
    halfImg: '/assets/fighters/hk_liondance_half.jpg',
    fallbackEmoji: '🦁',
    accent: '#eab308',
    stats: { power: 4, speed: 4, luck: 5 },
  },
];

export const HK_CHAR_BY_ID = new Map(HK_CHARACTERS.map((c) => [c.id, c]));

export function getCharacter(id) {
  return HK_CHAR_BY_ID.get(id) || HK_CHARACTERS[0];
}
