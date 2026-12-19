/**
 * 單人街機過關模式《香港雀聖爭霸》 — 8-Stage Hong Kong District Campaign
 * Shared between client UI and server room-manager (boss seating & AI tier).
 */
import { isEn } from './i18n.js';

export const ARCADE_STAGES = [
  {
    stage: 1,
    bossId: 'hk_student',
    tier: 'rookie',
    districtZh: '深水埗魚蛋檔',
    districtEn: 'Sham Shui Po Street Stall',
    bossTitleZh: '旺角街頭少女',
    bossTitleEn: 'Street Stall Rookie',
    introZh: '「啱啱篤完咖喱魚蛋，手氣正旺！唔好話我唔讓你先！」',
    introEn: '"Just finished my curry fishballs and my luck is hot! Ready to lose?"',
    winZh: '「算你叻！呢串魚蛋請你食，下關去觀塘搵外賣仔啦！」',
    winEn: '"Nice win! Next up, hit the Kwun Tong alley to face the Delivery Rider!"',
    loseZh: '「耶！贏晒！夠我食十串咖喱魚蛋喇，再嚟挑機啦！」',
    loseEn: '"Yay! Enough for ten skewers of fishballs! Rematch anytime!"',
    tableSkinHint: 'classic_parlor',
    rewardZh: '解鎖第 2 關 ＋「街坊初哥」氣勢',
    rewardEn: 'Unlocks Stage 2',
  },
  {
    stage: 2,
    bossId: 'hk_delivery',
    tier: 'rookie',
    districtZh: '觀塘工廈外賣站',
    districtEn: 'Kwun Tong Delivery Hub',
    bossTitleZh: '全港最速車手',
    bossTitleEn: 'Speedy Rider',
    introZh: '「仲有五分鐘就要送下一單！速戰速決，我出牌仲快過電單車！」',
    introEn: '"Five minutes until my next drop-off! Let\'s settle this fast!"',
    winZh: '「嘩，你出牌快過我飆車！快啲去黃大仙挑戰醒獅少年！」',
    winEn: '"Whoa, faster than my scooter! Head to Wong Tai Sin next!"',
    loseZh: '「搞掂！又執一鋪，準時送達！」',
    loseEn: '"Delivered on time — and swept the table!"',
    tableSkinHint: 'classic_parlor',
    rewardZh: '解鎖第 3 關',
    rewardEn: 'Unlocks Stage 3',
  },
  {
    stage: 3,
    bossId: 'hk_liondance',
    tier: 'regular',
    districtZh: '黃大仙祠堂廣場',
    districtEn: 'Wong Tai Sin Plaza',
    bossTitleZh: '賀歲醒獅王',
    bossTitleEn: 'Festival Lion Champ',
    introZh: '「咚咚撐！今日吉星高照，醒獅出動大殺三方！」',
    introEn: '"Boom-crash! Fortune favors the lion today — watch this!"',
    winZh: '「好牌技！真係大吉大利！旺角地盤佬喺前面等緊你！」',
    winEn: '"Strong skills! Next stop: Mong Kok construction site!"',
    loseZh: '「哈哈！好嘢！醒獅未輸過㗎！」',
    loseEn: '"Haha! The festival lion never loses!"',
    tableSkinHint: 'chachaanteng',
    rewardZh: '解鎖第 4 關',
    rewardEn: 'Unlocks Stage 4',
  },
  {
    stage: 4,
    bossId: 'hk_construction',
    tier: 'regular',
    districtZh: '旺角鬧市地盤',
    districtEn: 'Mong Kok Work Site',
    bossTitleZh: '鋼筋鐵骨硬漢',
    bossTitleEn: 'Iron-Will Foreman',
    introZh: '「落完地盤開一局，冇人夠我大力！準備好接招未呀？」',
    introEn: '"Off the scaffold and straight to the table — heavy plays only!"',
    winZh: '「夠晒力！服咗你！去銅鑼灣茶樓搵點心阿姐飲茶啦！」',
    winEn: '"Heavy hitter! You earned a dim sum break in Causeway Bay!"',
    loseZh: '「地盤佬，地盤！打天九，天九！唔夠力就返去練下！」',
    loseEn: '"Too soft! Come back when you can slam tiles like me!"',
    tableSkinHint: 'neon_mongkok',
    rewardZh: '解鎖第 5 關',
    rewardEn: 'Unlocks Stage 5',
  },
  {
    stage: 5,
    bossId: 'hk_dimsum',
    tier: 'regular',
    districtZh: '銅鑼灣茶樓早市',
    districtEn: 'Causeway Bay Tea House',
    bossTitleZh: '酒樓點心達人',
    bossTitleEn: 'Tea House Legend',
    introZh: '「新鮮熱辣，食糊飲茶啦！阿姐喺呢間茶樓打足三十年未輸過！」',
    introEn: '"Fresh har gow, hot tea, and thirty years undefeated at this table!"',
    winZh: '「嘩後生仔夠晒醒目！請番你食蝦餃燒賣，下一站紅隧口！」',
    winEn: '"Sharp player! Dim sum is on me — head to the Cross-Harbour Tunnel!"',
    loseZh: '「多謝老闆！慢慢歎返杯普洱再嚟過啦！」',
    loseEn: '"Thanks boss! Sip some Pu-erh tea and try again!"',
    tableSkinHint: 'chachaanteng',
    rewardZh: '解鎖第 6 關',
    rewardEn: 'Unlocks Stage 6',
  },
  {
    stage: 6,
    bossId: 'hk_taxi',
    tier: 'master',
    districtZh: '紅隧口深夜紅的站',
    districtEn: 'Cross-Harbour Tunnel',
    bossTitleZh: '紅的夜更車神',
    bossTitleEn: 'Midnight Tunnel Ace',
    introZh: '「紅隧塞車都唔怕，最怕冇至尊！今晚呢轉車唔收錢，淨係贏你棟！」',
    introEn: '"Tunnel traffic can\'t stop me — tonight I\'m collecting your tricks!"',
    winZh: '「勁呀老友！隧道錢抵你贏晒！上面天台包租婆等緊你！」',
    winEn: '"Respect! You beat the midnight ace — Landlady awaits upstairs!"',
    loseZh: '「過海隧道錢都賺返晒，多謝老闆！」',
    loseEn: '"Made back the tunnel toll — thanks for the fare!"',
    tableSkinHint: 'neon_mongkok',
    rewardZh: '解鎖第 7 關',
    rewardEn: 'Unlocks Stage 7',
  },
  {
    stage: 7,
    bossId: 'hk_pauje',
    tier: 'master',
    districtZh: '深水埗唐樓天台',
    districtEn: 'Kowloon Tenement Rooftop',
    bossTitleZh: '屋邨大姐大',
    bossTitleEn: 'Estate Boss Lady',
    introZh: '「交租定係交棟呀？唔好阻住我收租同結牌，快啲出招！」',
    introEn: '"Rent or tricks — pay up! Don\'t delay my winning hand!"',
    winZh: '「好嘢，呢個月免你租！最後一關決戰九龍功夫雀聖！」',
    winEn: '"Fine, rent waived this month! Only the Kung Fu Master remains!"',
    loseZh: '「唔好走數呀！執好副牌再嚟過！」',
    loseEn: '"No running from the tab! Come back for a rematch!"',
    tableSkinHint: 'imperial_dragon',
    rewardZh: '解鎖最終 BOSS 第 8 關',
    rewardEn: 'Unlocks Final Boss Stage 8',
  },
  {
    stage: 8,
    bossId: 'hk_kungfu',
    tier: 'master',
    districtZh: '九龍霓虹天台決賽場',
    districtEn: 'Kowloon Grand Final Arena',
    bossTitleZh: '最終 BOSS · 九龍雀聖',
    bossTitleEn: 'FINAL BOSS · Domino Master',
    introZh: '「天下牌技，唯快不破。能夠行到呢一步……出盡全力嚟戰啦！」',
    introEn: '"Speed conquers all. You\'ve come far — show me your very best!"',
    winZh: '「承讓！一代香港天九雀聖，非你莫屬！」',
    winEn: '"Well played! You are the true Hong Kong Tien Gow Champion!"',
    loseZh: '「人品好，自然牌品好。重整旗鼓，隨時再戰！」',
    loseEn: '"Good character brings good tiles. Regroup and challenge me again!"',
    tableSkinHint: 'imperial_dragon',
    rewardZh: '通關🏆稱號「一代香港天九宗師」',
    rewardEn: 'Champion Title: HK Tien Gow Grandmaster',
  },
];

export const ARCADE_STAGE_BY_NUM = new Map(ARCADE_STAGES.map((s) => [s.stage, s]));

export function getArcadeStage(stageNum) {
  return ARCADE_STAGE_BY_NUM.get(Number(stageNum)) || ARCADE_STAGES[0];
}

export function getTierLabel(tier) {
  const en = isEn();
  if (tier === 'rookie') return en ? 'ROOKIE AI' : '初學街坊';
  if (tier === 'regular') return en ? 'PRO AI' : '茶樓師傅';
  return en ? 'MASTER AI' : '天九宗師';
}

// ---------- Local Persistent Arcade Progress (Steam Cloud-ready) ----------
const ARCADE_STORAGE_KEY = 'tg_arcade_v1';

export function loadArcadeProgress() {
  try {
    const raw = localStorage.getItem(ARCADE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlockedStage: Math.max(1, Math.min(8, Number(parsed.unlockedStage) || 1)),
        stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
        champion: Boolean(parsed.champion),
      };
    }
  } catch {}
  return { unlockedStage: 1, stars: {}, champion: false };
}

export function recordArcadeWin(stageNum, starsEarned = 1) {
  const prog = loadArcadeProgress();
  const s = Math.max(1, Math.min(8, Number(stageNum) || 1));
  const prev = Number(prog.stars[s] || 0);
  prog.stars[s] = Math.max(prev, Math.min(3, Math.max(1, starsEarned)));
  if (s >= prog.unlockedStage && s < 8) {
    prog.unlockedStage = s + 1;
  }
  if (s === 8) {
    prog.champion = true;
  }
  try { localStorage.setItem(ARCADE_STORAGE_KEY, JSON.stringify(prog)); } catch {}
  return prog;
}
