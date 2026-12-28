const holidaysList = require('./holidays.json');

const holidaysMap = new Map();
if (Array.isArray(holidaysList)) {
  for (let i = 0; i < holidaysList.length; i += 1) {
    const item = holidaysList[i];
    if (item && item.date) {
      holidaysMap.set(item.date, item);
    }
  }
} else if (holidaysList && typeof holidaysList === 'object') {
  for (const [date, info] of Object.entries(holidaysList)) {
    holidaysMap.set(date, typeof info === 'object' ? { date, ...info } : { date, name: String(info) });
  }
}

function isHolidayDate(dateKey) {
  return Boolean(dateKey && holidaysMap.has(dateKey));
}

function getHolidayInfo(dateKey) {
  return dateKey ? holidaysMap.get(dateKey) || null : null;
}

module.exports = {
  isHolidayDate,
  getHolidayInfo,
  holidaysMap,
  holidaysList,
};
