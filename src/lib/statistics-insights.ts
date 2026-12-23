export type DailyActivity = { views: number; orders: number; seconds: number };

// Derived from existing aggregate data; no new visitor identifiers or tracking.
export function statisticsInsights(days: [string, DailyActivity][], hours: { label: string; value: number }[]) {
  const weekdays = Array.from({ length: 7 }, (_, index) => ({
    label: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"][index], views: 0, days: 0
  }));
  let views = 0;
  let peakDay: { label: string; value: number } | null = null;
  for (const [date, activity] of days) {
    const weekday = new Date(date + "T12:00:00Z").getUTCDay();
    if (!Number.isFinite(weekday)) continue;
    weekdays[weekday].views += activity.views;
    weekdays[weekday].days++;
    views += activity.views;
    if (activity.views > (peakDay?.value ?? 0)) peakDay = { label: date, value: activity.views };
  }
  const peakHour = hours.reduce<{ label: string; value: number } | null>((best, hour) =>
    hour.value > (best?.value ?? 0) ? hour : best, null);
  return {
    averageDaily: days.length ? views / days.length : 0,
    peakDay,
    peakHour,
    hourlyCoverage: hours.reduce((sum, hour) => sum + hour.value, 0),
    weekdays: weekdays.map(day => ({ label: day.label, value: day.days ? Math.round(day.views / day.days * 10) / 10 : 0 }))
  };
}
