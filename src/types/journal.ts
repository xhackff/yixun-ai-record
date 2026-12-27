// EXPORTS: MEAL_TYPES, MealType, IFoodRecord, FoodRecordInput, PostLiveTaskKey,
// ILiveSession, IDayLog, IExpressRecord, INote, IJournalSettings,
// IDancePlan, IDancePractice, DancePracticeStatus, ICustomHabit, HabitType, IHabitEntry

export const MEAL_TYPES = ['早餐', '午餐', '晚餐', '加餐'] as const;

export type MealType = (typeof MEAL_TYPES)[number];

export interface IFoodRecord {
  id: string;
  date: string;
  name: string;
  amount: string;
  calories: number;
  meal: MealType;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type FoodRecordInput = Omit<IFoodRecord, 'id' | 'createdAt' | 'updatedAt'>;

export type PostLiveTaskKey = 'dogWalk' | 'eat' | 'playKing';

export interface ILiveSession {
  id: string;
  start: string;
  end: string;
  viewers: string;
  peak: string;
  likes: string;
  comments: string;
  gifts: string;
  newFollowers: string;
}

export interface IDayLog {
  date: string;
  runningDistance: string;
  dogWalkMinutes: string;
  dogWalkCount: string;
  dogWalkDistance: string;
  dinnerSkipped: boolean;
  lunchSnack: boolean;
  liveStart: string;
  liveEnd: string;
  liveSessions: ILiveSession[];
  liveShortReasons: string[];
  liveViewers: string;
  livePeak: string;
  liveLikes: string;
  liveComments: string;
  liveGifts: string;
  liveNewFollowers: string;
  postLive: Record<PostLiveTaskKey, boolean>;
  updatedAt: string;
}

export type ExpressStatus = '待取' | '已取' | '已寄' | '已签收';

export interface INote {
  id: string;
  date: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type NoteInput = Omit<INote, 'id' | 'createdAt' | 'updatedAt'>;

export interface IExpressRecord {
  id: string;
  date: string;
  company: string;
  trackingNo: string;
  note: string;
  status: ExpressStatus;
  createdAt: string;
  updatedAt: string;
}

export type ExpressInput = Omit<IExpressRecord, 'id' | 'createdAt' | 'updatedAt'>;

export interface IJournalSettings {
  restWeekday: number | null;
  dailyLiveGoalMinutes: number | null;
  weeklyLiveGoalMinutes: number | null;
  reminderTime: string;
  reminderEnabled: boolean;
}

/* ── 学舞计划 / 练习记录 ─────────────────────────────────────────────── */

export type DancePracticeStatus = 'not-started' | 'in-progress' | 'done' | 'missed';

export const DANCE_STATUS_LABELS: Record<DancePracticeStatus, string> = {
  'not-started': '未开始',
  'in-progress': '进行中',
  done: '已完成',
  missed: '未完成',
};

export interface IDancePlan {
  id: string;
  title: string;
  category: string;
  targetDate: string;
  status: DancePracticeStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type DancePlanInput = Omit<IDancePlan, 'id' | 'createdAt' | 'updatedAt'>;

export interface IDancePractice {
  id: string;
  date: string;
  category: string;
  content: string;
  minutes: string;
  planId: string;
  status: DancePracticeStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type DancePracticeInput = Omit<IDancePractice, 'id' | 'createdAt' | 'updatedAt'>;

/* ── 自定义习惯项 ───────────────────────────────────────────────────── */

export type HabitType = 'check' | 'number' | 'text' | 'duration';

export const HABIT_TYPE_LABELS: Record<HabitType, string> = {
  check: '打卡',
  number: '数字',
  text: '文本',
  duration: '时长',
};

export interface ICustomHabit {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: HabitType;
  unit: string;
  dailyGoal: number | null;
  note: string;
  reminderTime: string;
  createdAt: string;
  updatedAt: string;
}

export type CustomHabitInput = Omit<ICustomHabit, 'id' | 'createdAt' | 'updatedAt'>;

export interface IHabitEntry {
  date: string;
  habitId: string;
  value: string;
  updatedAt: string;
}
