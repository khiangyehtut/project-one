// ============================================================
// Mock data for Myanmar 2D / 3D Result App.
// Replace with API calls in production.
// ============================================================

function pad2(n) { return n.toString().padStart(2, "0"); }

function generateHistory() {
  const list = [];
  const start = new Date("2019-04-19T16:30:00");
  for (let d = 0; d < 30; d++) {
    const day = new Date(start);
    day.setDate(start.getDate() - d);
    const dateStr = day.toISOString().slice(0, 10);
    const wd = day.getDay();
    if (wd === 0 || wd === 6) continue; // skip weekends
    list.push({
      date: dateStr,
      time: "4:30 PM",
      set: (1600 + Math.random() * 200).toFixed(2),
      value: (10000 + Math.random() * 30000).toFixed(2),
      twoD: pad2(Math.floor(Math.random() * 100)),
    });
    list.push({
      date: dateStr,
      time: "12:00 PM",
      set: (1600 + Math.random() * 200).toFixed(2),
      value: (10000 + Math.random() * 30000).toFixed(2),
      twoD: pad2(Math.floor(Math.random() * 100)),
    });
  }
  return list;
}

export const MM_DATA = {
  latest: {
    number: "09",
    updated: "2019-04-19 16:30:13",
  },

  sessions: [
    { date: "2019-04-19", time: "12:00 PM", set: "1,677.82", value: "19,716.79", twoD: "26" },
    { date: "2019-04-19", time: "4:30 PM",  set: "1,674.10", value: "36,009.90", twoD: "09" },
  ],

  prelim: [
    { time: "9:30 AM", modern: "43", internet: "31" },
    { time: "2:00 PM", modern: "64", internet: "50" },
  ],

  history: generateHistory(),

  threeD: {
    number: "847",
    drawDate: "2019-04-16",
    nextDraw: "2019-05-01",
  },

  threeDHistory: [
    { date: "2019-04-16", num: "847" },
    { date: "2019-04-01", num: "316" },
    { date: "2019-03-16", num: "582" },
    { date: "2019-03-01", num: "904" },
    { date: "2019-02-16", num: "127" },
    { date: "2019-02-01", num: "763" },
    { date: "2019-01-16", num: "058" },
    { date: "2019-01-01", num: "419" },
  ],

  holidays: [
    "2019-04-17", "2019-04-18", "2019-04-19",
    "2019-05-01", "2019-07-19", "2019-12-25",
  ],
};
