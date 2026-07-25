const questPool = [
  { id: 'kills', title: 'Охота начинается', description: 'Победите 20 обычных монстров', target: 20, event: 'kill', rewardCoins: 700, rewardFragments: 6 },
  { id: 'eliteKills', title: 'Элитная добыча', description: 'Победите 3 элитных противников', target: 3, event: 'elite', rewardCoins: 1100, rewardFragments: 10 },
  { id: 'coins', title: 'Полные карманы', description: 'Заработайте 2 500 монет', target: 2500, event: 'coins', rewardCoins: 900, rewardFragments: 7 },
  { id: 'boss', title: 'Охотник на боссов', description: 'Победите мирового босса', target: 1, event: 'boss', rewardCoins: 1800, rewardFragments: 14 },
  { id: 'loot', title: 'Коллекционер', description: 'Получите 5 предметов оружия', target: 5, event: 'loot', rewardCoins: 850, rewardFragments: 8 },
];

function dateFromTime(value) {
  const timestamp = Number(value);
  return new Date(Number.isFinite(timestamp) ? timestamp : Date.now());
}

function dayKey(value = Date.now()) {
  const date = value instanceof Date ? value : dateFromTime(value);
  return `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
}

function previousDayKey(value = Date.now()) {
  return dayKey(Number(value) - 86400000);
}

function hash(text) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export class DailyQuestSystem {
  constructor(eventBus, progression, timeProvider = () => Date.now()) {
    this.eventBus = eventBus;
    this.progression = progression;
    this.timeProvider = timeProvider;
    this.day = dayKey(this.now());
    this.streak = 0;
    this.lastLoginDay = '';
    this.quests = [];
    this.generate();
    this.bindEvents();
  }

  now() {
    try { return Number(this.timeProvider()) || Date.now(); }
    catch { return Date.now(); }
  }

  bindEvents() {
    this.eventBus.on('enemykilled', payload => {
      this.advance('kill', 1);
      if (payload?.elite) this.advance('elite', 1);
      if (payload?.boss) this.advance('boss', 1);
    });
    this.eventBus.on('coinschange', payload => {
      if ((payload?.delta || 0) > 0 && payload?.source !== 'quest') this.advance('coins', payload.delta);
    });
    this.eventBus.on('itemadded', () => this.advance('loot', 1));
  }

  generate() {
    const seed = hash(this.day);
    const selected = [];
    for (let offset = 0; selected.length < 3; offset++) {
      const candidate = questPool[(seed + offset * 7) % questPool.length];
      if (!selected.some(quest => quest.id === candidate.id)) selected.push(candidate);
    }
    this.quests = selected.map(quest => ({ ...quest, progress: 0, claimed: false }));
  }

  ensureCurrentDay() {
    const current = dayKey(this.now());
    if (current === this.day) return;
    this.day = current;
    this.generate();
    this.eventBus.emit('questschange', this.serialize());
  }

  registerLogin() {
    const now = this.now();
    this.ensureCurrentDay();
    if (this.lastLoginDay === this.day) return { awarded: false, streak: this.streak, coins: 0 };
    this.streak = this.lastLoginDay === previousDayKey(now) ? Math.min(7, this.streak + 1) : 1;
    this.lastLoginDay = this.day;
    const coins = 250 + this.streak * 150;
    this.progression.addCoins(coins, 'dailyLogin');
    this.eventBus.emit('dailylogin', { streak: this.streak, coins });
    return { awarded: true, streak: this.streak, coins };
  }

  advance(event, amount = 1) {
    this.ensureCurrentDay();
    let changed = false;
    for (const quest of this.quests) {
      if (quest.claimed || quest.event !== event || quest.progress >= quest.target) continue;
      quest.progress = Math.min(quest.target, quest.progress + Math.max(0, amount));
      changed = true;
      if (quest.progress >= quest.target) this.eventBus.emit('questcomplete', quest);
    }
    if (changed) this.eventBus.emit('questschange', this.serialize());
  }

  claim(id) {
    this.ensureCurrentDay();
    const quest = this.quests.find(entry => entry.id === id);
    if (!quest || quest.claimed || quest.progress < quest.target) return false;
    quest.claimed = true;
    this.progression.addCoins(quest.rewardCoins, 'quest');
    this.progression.addFragments(quest.rewardFragments, 'quest');
    this.eventBus.emit('questclaimed', quest);
    this.eventBus.emit('questschange', this.serialize());
    return true;
  }

  load(data = {}) {
    const currentDay = dayKey(this.now());
    this.day = typeof data.day === 'string' ? data.day : currentDay;
    this.streak = Number(data.streak) || 0;
    this.lastLoginDay = typeof data.lastLoginDay === 'string' ? data.lastLoginDay : '';
    if (this.day === currentDay && Array.isArray(data.quests) && data.quests.length === 3) {
      this.quests = data.quests.map(saved => {
        const base = questPool.find(entry => entry.id === saved.id);
        return base ? { ...base, progress: Math.min(base.target, Math.max(0, Number(saved.progress) || 0)), claimed: !!saved.claimed } : null;
      }).filter(Boolean);
      if (this.quests.length !== 3) this.generate();
    } else {
      this.day = currentDay;
      this.generate();
    }
  }

  serialize() {
    return {
      day: this.day,
      streak: this.streak,
      lastLoginDay: this.lastLoginDay,
      quests: this.quests.map(({ id, progress, claimed }) => ({ id, progress, claimed })),
    };
  }
}
