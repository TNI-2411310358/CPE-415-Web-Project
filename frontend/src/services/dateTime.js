export const timeZones = { "": "browserTimeZone", "Asia/Bangkok": "bangkok", UTC: "utc" };

export const clockStorageKeys = {
  timeZone: "nimsTimeZone",
  timeFormat: "nimsTimeFormat",
};

export function readClockPreferences() {
  const timeZone = localStorage.getItem(clockStorageKeys.timeZone);
  return {
    timeZone: Object.hasOwn(timeZones, timeZone) ? timeZone : "",
    timeFormat: localStorage.getItem(clockStorageKeys.timeFormat) === "12" ? "12" : "24",
  };
}

export function createDateTimeFormatter(language, { timeZone, timeFormat } = readClockPreferences()) {
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: timeZone || undefined,
    hourCycle: timeFormat === "12" ? "h12" : "h23",
  });
}
