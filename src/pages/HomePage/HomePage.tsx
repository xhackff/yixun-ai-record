import { useState } from 'react';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DateNavigator from '@/components/DateNavigator';
import DailySummary from '@/components/DailySummary';
import DailyLogForm from '@/components/DailyLogForm';
import LiveAdviceCard from '@/components/LiveAdviceCard';
import LiveDurationPanel from '@/components/LiveDurationPanel';
import LiveSessionsCard from '@/components/LiveSessionsCard';
import FoodSection from '@/components/FoodSection';
import ExpressSection from '@/components/ExpressSection';
import NotesPage from '@/components/NotesPage';
import StatsPanel from '@/components/StatsPanel';
import DanceSection from '@/components/dance/DanceSection';
import HabitsSection from '@/components/HabitsSection';
import { useJournal } from '@/hooks/useJournal';
import { createEmptyDayLog } from '@/lib/dayLog';
import { todayISO } from '@/lib/date';
import { countDoneHabitsForDate } from '@/lib/habits';
import { minutesForPractices, practicesForDate } from '@/lib/dance';
import { MEAL_TYPES } from '@/types/journal';

type HomeTab = 'day' | 'dance' | 'habits' | 'stats' | 'notes';

export default function HomePage() {
  const [selectedDate, setSelectedDate] = useState(() => todayISO());
  const [tab, setTab] = useState<HomeTab>('day');
  const {
    foodRecords,
    dayLogs,
    expressRecords,
    settings,
    addFoodRecord,
    updateFoodRecord,
    deleteFoodRecord,
    addExpressRecord,
    updateExpressRecord,
    deleteExpressRecord,
    notes,
    addNote,
    updateNote,
    deleteNote,
    updateDayLog,
    updateSettings,
    dancePlans,
    dancePractices,
    addDancePlan,
    updateDancePlan,
    deleteDancePlan,
    addDancePractice,
    updateDancePractice,
    deleteDancePractice,
    customHabits,
    habitEntries,
    addCustomHabit,
    updateCustomHabit,
    deleteCustomHabit,
    saveHabitEntry,
  } = useJournal();

  const dayFoods = foodRecords
    .filter((food) => food.date === selectedDate)
    .sort((a, b) => {
      const mealDifference = MEAL_TYPES.indexOf(a.meal) - MEAL_TYPES.indexOf(b.meal);
      if (mealDifference !== 0) return mealDifference;
      return b.createdAt.localeCompare(a.createdAt);
    });

  const dayExpresses = expressRecords
    .filter((record) => record.date === selectedDate)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const dayNotes = notes.filter((note) => note.date === selectedDate).length;

  const dayLog = dayLogs[selectedDate] ?? createEmptyDayLog(selectedDate);
  const recentLogs = Object.values(dayLogs);

  const dayPractices = practicesForDate(dancePractices, selectedDate);
  const danceMinutes = minutesForPractices(dayPractices);
  const danceCount = dayPractices.length;
  const habitDone = countDoneHabitsForDate(customHabits, habitEntries, selectedDate);

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
        <header className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">
            每日直播 · 生活记录
          </p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold tracking-tight text-foreground">
            一寻爱记录
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            记录直播场次与时长、饮食热量、运动、快递、学舞和自定义习惯。数据只保存在本机浏览器。
          </p>
        </header>

        <Tabs value={tab} onValueChange={(value) => setTab(value as HomeTab)}>
          <TabsList className="mb-4 grid w-full grid-cols-5">
            <TabsTrigger value="day">每日</TabsTrigger>
            <TabsTrigger value="dance">学舞</TabsTrigger>
            <TabsTrigger value="habits">习惯</TabsTrigger>
            <TabsTrigger value="stats">统计</TabsTrigger>
            <TabsTrigger value="notes">备忘</TabsTrigger>
          </TabsList>

          <TabsContent value="day" className="space-y-5">
            <DateNavigator date={selectedDate} onChange={setSelectedDate} />

            <DailySummary
              date={selectedDate}
              foods={dayFoods}
              dayLog={dayLog}
              expressCount={dayExpresses.length}
              danceMinutes={danceMinutes}
              danceCount={danceCount}
              habitDone={habitDone}
              noteCount={dayNotes}
              dailyGoal={settings.dailyLiveGoalMinutes}
            />

            <LiveDurationPanel
              date={selectedDate}
              log={dayLog}
              dayLogs={dayLogs}
              settings={settings}
              onUpdateSettings={updateSettings}
              onChangeLog={(patch) => updateDayLog(selectedDate, patch)}
            />

            <LiveSessionsCard
              log={dayLog}
              onChange={(patch) => updateDayLog(selectedDate, patch)}
            />

            <LiveAdviceCard
              log={dayLog}
              recentLogs={recentLogs}
              settings={settings}
            />

            <DailyLogForm log={dayLog} onChange={(patch) => updateDayLog(selectedDate, patch)} />

            <FoodSection
              date={selectedDate}
              foods={dayFoods}
              onAdd={(input) => {
                addFoodRecord(input);
                toast.success('饮食记录已保存');
              }}
              onUpdate={(id, input) => {
                updateFoodRecord(id, input);
                toast.success('饮食记录已更新');
              }}
              onDelete={(id) => {
                deleteFoodRecord(id);
                toast.success('饮食记录已删除');
              }}
            />

            <ExpressSection
              date={selectedDate}
              records={dayExpresses}
              onAdd={(input) => {
                addExpressRecord(input);
                toast.success('快递记录已保存');
              }}
              onUpdate={(id, input) => {
                updateExpressRecord(id, input);
                toast.success('快递记录已更新');
              }}
              onDelete={(id) => {
                deleteExpressRecord(id);
                toast.success('快递记录已删除');
              }}
            />
          </TabsContent>

          <TabsContent value="dance">
            <DanceSection
              anchorDate={selectedDate}
              plans={dancePlans}
              practices={dancePractices}
              onAddPlan={addDancePlan}
              onUpdatePlan={updateDancePlan}
              onDeletePlan={deleteDancePlan}
              onAddPractice={addDancePractice}
              onUpdatePractice={updateDancePractice}
              onDeletePractice={deleteDancePractice}
            />
          </TabsContent>

          <TabsContent value="habits">
            <HabitsSection
              date={selectedDate}
              habits={customHabits}
              entries={habitEntries}
              onSaveEntry={saveHabitEntry}
              onAdd={addCustomHabit}
              onUpdate={updateCustomHabit}
              onDelete={deleteCustomHabit}
            />
          </TabsContent>

          <TabsContent value="stats">
            <StatsPanel
              anchorDate={selectedDate}
              foods={foodRecords}
              dayLogs={dayLogs}
              expresses={expressRecords}
              practices={dancePractices}
              habits={customHabits}
              entries={habitEntries}
              plans={dancePlans}
              settings={settings}
              onUpdateSettings={updateSettings}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setTab('day');
              }}
            />
          </TabsContent>

          <TabsContent value="notes">
            <NotesPage
              notes={notes}
              onAdd={(input) => {
                addNote(input);
                toast.success('备忘录已保存');
              }}
              onUpdate={(id, input) => {
                updateNote(id, input);
                toast.success('备忘录已更新');
              }}
              onDelete={(id) => {
                deleteNote(id);
                toast.success('备忘录已删除');
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
