function findSuggestedTimes(activeBookings, reqStartTime, durationHours, roomQuantity) {
  const suggestions = [];
  let currentTestTime = new Date(reqStartTime);
  
  currentTestTime.setMinutes(Math.ceil(currentTestTime.getMinutes() / 15) * 15);
  currentTestTime.setSeconds(0);
  currentTestTime.setMilliseconds(0);

  const maxSearchTime = new Date(reqStartTime.getTime() + 48 * 60 * 60 * 1000);

  while (suggestions.length < 3 && currentTestTime < maxSearchTime) {
    const testEndTime = new Date(currentTestTime.getTime() + durationHours * 60 * 60 * 1000);
    
    const overlaps = activeBookings.filter(b => {
      const bStart = new Date(b.startTime);
      const bDur = parseInt(b.durationType.replace("hr", "")) || 24;
      const bEnd = new Date(bStart.getTime() + bDur * 60 * 60 * 1000);
      return (currentTestTime < bEnd && testEndTime > bStart);
    });

    if (overlaps.length < roomQuantity) {
      if (currentTestTime.getTime() > reqStartTime.getTime()) {
          suggestions.push(new Date(currentTestTime));
          currentTestTime = new Date(currentTestTime.getTime() + Math.max(1, durationHours) * 60 * 60 * 1000);
          continue;
      }
    }
    
    currentTestTime = new Date(currentTestTime.getTime() + 30 * 60 * 1000);
  }
  
  return suggestions;
}

// Mock Data
const activeBookings = [
    { startTime: "2026-04-22T14:00:00", durationType: "3hr" }
];
const reqStartTime = new Date("2026-04-22T14:00:00");
const durationHours = 3;
const roomQuantity = 1;

const suggestions = findSuggestedTimes(activeBookings, reqStartTime, durationHours, roomQuantity);
console.log("Suggestions for conflict at 2026-04-22T14:00:00:");
suggestions.forEach(s => console.log(s.toISOString()));

if (suggestions.length > 0 && suggestions[0].getTime() > reqStartTime.getTime()) {
    console.log("TEST PASSED: Found suggestions after requested time.");
} else {
    console.log("TEST FAILED: No suggestions found or suggestion same as requested time.");
}
