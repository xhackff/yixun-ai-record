const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function toISODate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function parseISODate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDaysISO(iso: string, days: number) {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function shiftISODate(iso: string, days: number) {
  return addDaysISO(iso, days);
}

export function formatChineseDate(iso: string) {
  const date = parseISODate(iso);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${WEEKDAYS[date.getDay()]}`;
}

export const formatDateChinese = formatChineseDate;

export function formatShortWeekday(iso: string) {
  return WEEKDAYS[parseISODate(iso).getDay()];
}

export function getWeekStartISO(anchorISO: string) {
  const date = parseISODate(anchorISO);
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return toISODate(date);
}

export function getWeekDates(anchorISO: string) {
  const start = getWeekStartISO(anchorISO);
  return Array.from({ length: 7 }, (_, index) => addDaysISO(start, index));
}

export function shiftMonthISO(iso: string, delta: number) {
  const date = parseISODate(iso);
  date.setMonth(date.getMonth() + delta);
  return toISODate(date);
}

export function shiftYearISO(iso: string, delta: number) {
  const date = parseISODate(iso);
  date.setFullYear(date.getFullYear() + delta);
  return toISODate(date);
}

export function getMonthDates(anchorISO: string) {
  const date = parseISODate(anchorISO);
  const year = date.getFullYear();
  const month = date.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) =>
    toISODate(new Date(year, month, index + 1)),
  );
}

export function getYearMonths(anchorISO: string) {
  const year = parseISODate(anchorISO).getFullYear();
  return Array.from({ length: 12 }, (_, index) => {
    const monthDate = new Date(year, index, 1);
    return {
      key: `${year}-${String(index + 1).padStart(2, '0')}`,
      label: `${index + 1}月`,
      dates: getMonthDates(toISODate(monthDate)),
    };
  });
}

export function formatMonthLabel(anchorISO: string) {
  const date = parseISODate(anchorISO);
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

export function formatYearLabel(anchorISO: string) {
  return `${parseISODate(anchorISO).getFullYear()}年`;
}

export function formatWeekRange(anchorISO: string) {
  const start = parseISODate(getWeekStartISO(anchorISO));
  const end = parseISODate(addDaysISO(getWeekStartISO(anchorISO), 6));
  return `${start.getMonth() + 1}月${start.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`;
}
