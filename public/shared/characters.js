/**
 * 10 Iconic Hong Kong Character Avatars (香港地道角色圖鑑)
 * Shared between client UI and server AI/room manager.
 */
export const HK_CHARACTERS = [
  {
    id: 'hk_chachaan',
    name: '冰室阿哥',
    title: '茶記伙記',
    tagline: '一杯走甜奶茶，即刻上牌！',
    img: '/assets/avatars/hk_chachaan.jpg',
    fallbackEmoji: '🧋',
  },
  {
    id: 'hk_pauje',
    name: '包租婆',
    title: '屋邨雀神大姐大',
    tagline: '唔好阻住我收租同結牌！',
    img: '/assets/avatars/hk_pauje.jpg',
    fallbackEmoji: '👑',
  },
  {
    id: 'hk_taxi',
    name: '的士大佬',
    title: '紅的夜更車神',
    tagline: '紅隧塞車都唔怕，最怕冇天九！',
    img: '/assets/avatars/hk_taxi.jpg',
    fallbackEmoji: '🚕',
  },
  {
    id: 'hk_daipaidong',
    name: '鑊氣廚神',
    title: '大牌檔師傅',
    tagline: '出牌要有鑊氣，一鑊熟！',
    img: '/assets/avatars/hk_daipaidong.jpg',
    fallbackEmoji: '🔥',
  },
  {
    id: 'hk_dimsum',
    name: '點心阿姐',
    title: '懷舊酒樓姐姐',
    tagline: '蝦餃燒賣新鮮熱辣，食糊啦！',
    img: '/assets/avatars/hk_dimsum.jpg',
    fallbackEmoji: '🥟',
  },
  {
    id: 'hk_student',
    name: '魚蛋妹',
    title: '放學篤魚蛋學生妹',
    tagline: '篤完咖喱魚蛋就嚟打一局！',
    img: '/assets/avatars/hk_student.jpg',
    fallbackEmoji: '🍡',
  },
  {
    id: 'hk_uncle',
    name: '棋王阿伯',
    title: '公園葵扇高手',
    tagline: '行棋定打天九，我都計晒數！',
    img: '/assets/avatars/hk_uncle.jpg',
    fallbackEmoji: '🪭',
  },
  {
    id: 'hk_cat',
    name: '舖頭貓店長',
    title: '上環海味店霸主',
    tagline: '喵～呢張牌枱我話事！',
    img: '/assets/avatars/hk_cat.jpg',
    fallbackEmoji: '🐱',
  },
  {
    id: 'hk_kungfu',
    name: '功夫雀聖',
    title: '九龍武館少俠',
    tagline: '天下武功，唯快不破，至尊無敵！',
    img: '/assets/avatars/hk_kungfu.jpg',
    fallbackEmoji: '🥋',
  },
  {
    id: 'hk_liondance',
    name: '醒獅少年',
    title: '賀歲舞獅仔',
    tagline: '咚咚撐！開局大吉大利！',
    img: '/assets/avatars/hk_liondance.jpg',
    fallbackEmoji: '🦁',
  },
];

export const HK_CHAR_BY_ID = new Map(HK_CHARACTERS.map((c) => [c.id, c]));

export function getCharacter(id) {
  return HK_CHAR_BY_ID.get(id) || HK_CHARACTERS[0];
}
