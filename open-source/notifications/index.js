const crypto = require('node:crypto');
const { getInstant, getDayName, formatTime } = require('../calendar');
const { getHolidayInfo } = require('../calendar/holidays');
const CHANNEL_ID = 'live-lectures';
const SILENT_LIVE_CHANNEL_ID = 'live-lecture-updates-silent-v2';
function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
}

function formatProgressBar(progressPercent) {
  const boundedPercent = Math.min(100, Math.max(0, Math.round(progressPercent)));
  const filledSegments = Math.round(boundedPercent / 10);
  return `${'█'.repeat(filledSegments)}${'░'.repeat(10 - filledSegments)} ${boundedPercent}%`;
}

function getFaculty(slot) {
  return slot.facultyName || slot.facultyAbbr || 'your instructor';
}

function getRoom(slot) {
  return slot.roomOrLab || 'your scheduled room';
}

function getLectureSignature(slot) {
  return [
    slot.startTime,
    slot.endTime,
    slot.subject,
    slot.facultyName || slot.facultyAbbr || '',
    slot.roomOrLab || '',
    slot.type || '',
    ...(slot.batches || []),
  ].join('|');
}

function createJob(user, dateKey, timezone, notificationType, slot, eventTag, elapsedMinutes = 0, reminderMinutes = 10) {
  const startAt = getInstant(dateKey, slot.startTime, timezone);
  const endAt = getInstant(dateKey, slot.endTime, timezone);
  const eventAt = notificationType === 'reminder'
    ? new Date(startAt.getTime() - reminderMinutes * 60 * 1000)
    : notificationType === 'live'
      ? new Date(startAt.getTime() + elapsedMinutes * 60 * 1000)
      : endAt;
  const durationMinutes = Math.max(1, Math.round((endAt.getTime() - startAt.getTime()) / 60000));
  const elapsedLectureMinutes = Math.min(elapsedMinutes, durationMinutes);
  const remainingMinutes = Math.max(0, Math.ceil((endAt.getTime() - eventAt.getTime()) / 60000));
  const progressPercent = Math.min(100, Math.round((elapsedLectureMinutes / durationMinutes) * 100));
  const isExam = slot.type === 'exam' || Boolean(slot.isExam);
  const isSubmission = Boolean(slot.isSubmission);
  const examName = slot.examName || (isSubmission ? 'Submission Schedule Winter-2026' : isExam ? 'ESE Winter - 2026' : null);
  const faculty = isExam ? (slot.facultyName || (isSubmission ? 'Submission Coordinator' : 'Examination Cell')) : getFaculty(slot);
  const room = getRoom(slot);
  const classType = isSubmission ? 'Submission' : isExam ? (examName ? examName.split('(')[0].trim() : 'Exam') : slot.type === 'lab' ? 'Practical' : slot.type === 'activity' ? 'Activity' : 'Lecture';
  const title = isSubmission
    ? (notificationType === 'reminder'
        ? `${slot.subject} Submission starts in ${reminderMinutes} minutes`
        : notificationType === 'live'
          ? `${slot.subject} Submission · In progress`
          : `✅ ${slot.subject} Submission finished`)
    : isExam
      ? (notificationType === 'reminder'
          ? `${slot.subject} Exam starts in ${reminderMinutes} minutes`
          : notificationType === 'live'
            ? `${slot.subject} Exam · In progress`
            : `✅ ${slot.subject} Exam finished`)
      : (notificationType === 'reminder'
          ? `${slot.subject} starts in ${reminderMinutes} minutes`
          : notificationType === 'live'
            ? `${slot.subject} · Live now`
            : `✅ ${slot.subject} finished`);
  const body = isSubmission
    ? (notificationType === 'reminder'
        ? `${examName} · ${room} · ${formatTime(startAt, timezone)}`
        : notificationType === 'live'
          ? `${examName} · ${room} · ${formatDuration(remainingMinutes)} left\n${formatProgressBar(progressPercent)}`
          : `${examName} · ${slot.subject} submission has ended.`)
    : isExam
      ? (notificationType === 'reminder'
          ? `${examName} · ${room} · ${formatTime(startAt, timezone)}`
          : notificationType === 'live'
            ? `${examName} · ${room} · ${formatDuration(remainingMinutes)} left\n${formatProgressBar(progressPercent)}`
            : `${examName} · ${slot.subject} examination has ended.`)
      : (notificationType === 'reminder'
          ? `${classType} with ${faculty} · ${room} · ${formatTime(startAt, timezone)}`
          : notificationType === 'live'
            ? `Live now · ${faculty} · ${room} · ${formatDuration(remainingMinutes)} left\n${formatProgressBar(progressPercent)}`
            : `${classType} with ${faculty} in ${room} has ended.`);
  const signature = getLectureSignature(slot);
  const progressKey = notificationType === 'live' && elapsedMinutes > 0 ? `:${elapsedMinutes}` : '';
  const key = crypto.createHash('sha256')
    .update(`${user._id}:${user.activeSessionId}:${user.pushTokenSessionId}:${user.expoPushToken}:${dateKey}:${notificationType}:${eventTag}:${signature}${progressKey}:${notificationType === 'reminder' ? reminderMinutes : ''}`)
    .digest('hex');
  const tag = notificationType === 'live'
    ? `ribble-live-${crypto.createHash('sha1').update(String(user._id)).digest('hex').slice(0, 24)}`
    : `ribble-${crypto.createHash('sha1').update(`${user._id}:${dateKey}:${eventTag}`).digest('hex').slice(0, 24)}`;
  const data = {
    source: 'ribble-live',
    tag,
    eventType: notificationType,
    reminderMinutes: notificationType === 'reminder' ? reminderMinutes : null,
    eventTag,
    dateKey,
    subject: slot.subject,
    classType,
    faculty,
    room,
    startAt: startAt.toISOString(),
    endAt: endAt.toISOString(),
    durationMinutes,
    remainingMinutes,
    progressPercent,
    progressBar: notificationType === 'live' ? formatProgressBar(progressPercent) : null,
    scheduleSignature: signature,
  };
  const payload = {
    to: user.expoPushToken,
    title,
    body,
    data,
    channelId: notificationType === 'live' ? SILENT_LIVE_CHANNEL_ID : CHANNEL_ID,
    priority: 'high',
    sound: notificationType === 'reminder' ? 'default' : null,
    tag,
    collapseId: tag,
    ttl: notificationType === 'complete' ? 300 : 60,
  };

  return {
    jobKey: key,
    userId: user._id,
    sessionId: user.activeSessionId,
    pushToken: user.expoPushToken,
    scheduledAt: eventAt,
    notificationType,
    notificationTag: tag,
    payload,
    expiresAt: new Date(eventAt.getTime() + 2 * 24 * 60 * 60 * 1000),
  };
}

function createHolidayJob(user, dateKey, timezone) {
  const scheduledAt = getInstant(dateKey, '09:30', timezone);
  const tag = `ribble-holiday-${crypto.createHash('sha1').update(`${user._id}:${dateKey}`).digest('hex').slice(0, 24)}`;
  const dayName = getDayName(dateKey);
  const isSunday = dayName === 'sunday';
  const holidayInfo = getHolidayInfo(dateKey);
  const title = holidayInfo?.title || 'Today is a holiday';
  const body = holidayInfo?.description || (isSunday ? 'Enjoy your Sunday. Take time to rest and recharge.' : 'No classes scheduled today. Enjoy your holiday.');
  const payload = {
    to: user.expoPushToken,
    title,
    body,
    data: { source: 'ribble-live', eventType: 'holiday', dateKey },
    channelId: CHANNEL_ID,
    priority: 'high',
    sound: 'default',
    tag,
    collapseId: tag,
    ttl: 300,
  };
  const jobKey = crypto.createHash('sha256')
    .update(`${user._id}:${user.activeSessionId}:${dateKey}:holiday`)
    .digest('hex');

  return {
    jobKey,
    userId: user._id,
    sessionId: user.activeSessionId,
    pushToken: user.expoPushToken,
    scheduledAt,
    notificationType: 'holiday',
    notificationTag: tag,
    payload,
    expiresAt: new Date(scheduledAt.getTime() + 2 * 24 * 60 * 60 * 1000),
  };
}

function createClearDayJob(user, dateKey, timezone) {
  const scheduledAt = getInstant(dateKey, '09:30', timezone);
  const tag = `ribble-clearday-${crypto.createHash('sha1').update(`${user._id}:${dateKey}`).digest('hex').slice(0, 24)}`;
  const title = 'No classes or exams today';
  const body = 'No classes, exams, or submissions scheduled today. Enjoy your clear day!';
  const payload = {
    to: user.expoPushToken,
    title,
    body,
    data: { source: 'ribble-live', eventType: 'clear_day', dateKey },
    channelId: CHANNEL_ID,
    priority: 'high',
    sound: 'default',
    tag,
    collapseId: tag,
    ttl: 300,
  };
  const jobKey = crypto.createHash('sha256')
    .update(`${user._id}:${user.activeSessionId}:${dateKey}:clear_day`)
    .digest('hex');

  return {
    jobKey,
    userId: user._id,
    sessionId: user.activeSessionId,
    pushToken: user.expoPushToken,
    scheduledAt,
    notificationType: 'clear_day',
    notificationTag: tag,
    payload,
    expiresAt: new Date(scheduledAt.getTime() + 2 * 24 * 60 * 60 * 1000),
  };
}

module.exports = { createJob, createHolidayJob, createClearDayJob, formatProgressBar, formatDuration };
