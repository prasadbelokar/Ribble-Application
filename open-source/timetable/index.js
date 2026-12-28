function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function format12h(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hours12 = h % 12 === 0 ? 12 : h % 12;
  const mins = String(m).padStart(2, '0');
  return `${hours12}:${mins} ${period}`;
}

function getClusterBatches(masterTimetable, cluster) {
  const safeCluster = (cluster || 'G').toUpperCase();
  const batches = new Set([
    `${safeCluster}1`,
    `${safeCluster}2`,
    `${safeCluster}3`,
    `${safeCluster}4`,
    `${safeCluster}5`,
    `${safeCluster}6`,
  ]);
  if (masterTimetable) {
    for (const daySlots of Object.values(masterTimetable)) {
      for (const slot of daySlots[cluster] || []) {
        for (const batchSlot of slot.batches || []) {
          if (batchSlot.batch) batches.add(batchSlot.batch);
        }
      }
    }
  }
  return Array.from(batches).sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
}

function buildSlotPresentation(slot) {
  const rawType = String(slot.type || 'lecture').trim().toLowerCase();
  const isBreak = rawType === 'break' || String(slot.subject || '').toLowerCase().includes('break');
  const isSubmission = Boolean(slot.isSubmission || rawType === 'submission');
  const isExam = Boolean(!isSubmission && (slot.isExam || rawType === 'exam'));
  const isLab = rawType === 'lab';
  const isFunction = rawType === 'function';
  const isEvent = rawType === 'event';

  let defaultPrefix = 'Lecture in';
  let defaultProgressLabel = 'Lecture in progress';
  let defaultTagLabel = rawType ? rawType.toUpperCase() : 'LECTURE';

  if (isBreak) {
    defaultPrefix = null;
    defaultProgressLabel = 'Break in progress';
    defaultTagLabel = 'BREAK';
  } else if (isSubmission) {
    defaultPrefix = 'Submission in';
    defaultProgressLabel = 'Submission in progress';
    defaultTagLabel = 'SUBMISSION';
  } else if (isExam) {
    defaultPrefix = 'Exam in';
    defaultProgressLabel = 'Exam in progress';
    defaultTagLabel = 'EXAM';
  } else if (isLab) {
    defaultPrefix = 'Practical Lab in';
    defaultProgressLabel = 'Practical Lab in progress';
    defaultTagLabel = 'LAB';
  } else if (isFunction) {
    defaultPrefix = 'Function in';
    defaultProgressLabel = 'Function in progress';
    defaultTagLabel = 'FUNCTION';
  } else if (isEvent) {
    defaultPrefix = 'Event in';
    defaultProgressLabel = 'Event in progress';
    defaultTagLabel = 'EVENT';
  }

  const headlinePrefix = slot.headlinePrefix !== undefined ? slot.headlinePrefix : defaultPrefix;
  const headlineTarget = slot.headlineTarget !== undefined ? slot.headlineTarget : (slot.roomOrLab || null);
  const showActor = !isBreak && !isExam && !isSubmission && Boolean(slot.facultyName || slot.facultyAbbr);
  const headlineSuffix = slot.headlineSuffix !== undefined ? slot.headlineSuffix : (showActor ? 'with' : null);
  const headlineActor = slot.headlineActor !== undefined ? slot.headlineActor : (showActor ? (slot.facultyName || slot.facultyAbbr) : null);

  let headline = slot.headline;
  if (!headline) {
    if (isBreak) {
      headline = slot.subject || 'Break';
    } else {
      const parts = [];
      if (headlineTarget && headlinePrefix) {
        parts.push(`${headlinePrefix} ${headlineTarget}`);
      } else if (headlineTarget) {
        parts.push(headlineTarget);
      } else if (slot.subject) {
        parts.push(slot.subject);
      }
      if (headlineActor) {
        parts.push(headlineSuffix ? `${headlineSuffix} ${headlineActor}` : headlineActor);
      }
      headline = parts.join(' ').trim() || slot.subject || '';
    }
  }

  return {
    headlinePrefix,
    headlineTarget,
    headlineSuffix,
    headlineActor,
    headline,
    progressLabel: slot.progressLabel || defaultProgressLabel,
    tagLabel: slot.tagLabel || defaultTagLabel,
  };
}

function resolveSlotForStudent(slot, userBatch, clusterBatches) {
  let resolved = slot;
  const hasBatchObjects = Array.isArray(slot.batches) && slot.batches.length > 0 && typeof slot.batches[0] === 'object' && slot.batches[0] !== null;
  let applicableBatches = Array.isArray(slot.batches) && slot.batches.length > 0 && !hasBatchObjects
    ? slot.batches.filter(Boolean)
    : (slot.type === 'lecture' || slot.type === 'exam' || slot.type === 'submission' ? clusterBatches : []);
  if (slot.type === 'lab' && hasBatchObjects) {
    const matchedBatch = slot.batches.find((b) => b.batch === userBatch) || slot.batches[0];
    applicableBatches = slot.batches
      .filter((batchSlot) =>
        batchSlot.subject === matchedBatch.subject &&
        batchSlot.facultyAbbr === matchedBatch.facultyAbbr &&
        batchSlot.roomOrLab === matchedBatch.roomOrLab
      )
      .map((batchSlot) => batchSlot.batch);
    if (applicableBatches.length === 0) applicableBatches = [matchedBatch.batch];
    resolved = {
      startTime: slot.startTime,
      endTime: slot.endTime,
      subject: matchedBatch.subject || slot.subject,
      facultyAbbr: matchedBatch.facultyAbbr || slot.facultyAbbr || '',
      facultyName: slot.facultyName || matchedBatch.facultyAbbr || 'Faculty',
      roomOrLab: matchedBatch.roomOrLab || slot.roomOrLab,
      type: slot.type,
      batch: matchedBatch.batch,
      batches: applicableBatches,
    };
  }
  return {
    ...resolved,
    ...buildSlotPresentation(resolved),
    batches: applicableBatches,
    startTimeFormatted: format12h(resolved.startTime),
    endTimeFormatted: format12h(resolved.endTime),
  };
}

function getDateForDayInCurrentWeek(targetDayName, istDateObj) {
  if (!targetDayName || !istDateObj) return null;
  const safeDay = targetDayName.toLowerCase();
  const currentDayIndex = istDateObj.getUTCDay();
  const dayIndexMap = {
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
    sunday: 0,
  };
  const targetDayIndex = dayIndexMap[safeDay];
  if (targetDayIndex === undefined) return null;

  let deltaDays = 0;
  if (currentDayIndex === 0) {
    deltaDays = targetDayIndex === 0 ? 0 : targetDayIndex;
  } else {
    deltaDays = targetDayIndex === 0 ? (7 - currentDayIndex) : (targetDayIndex - currentDayIndex);
  }

  const targetDate = new Date(istDateObj.getTime());
  targetDate.setUTCDate(istDateObj.getUTCDate() + deltaDays);

  const y = targetDate.getUTCFullYear();
  const m = String(targetDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(targetDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

module.exports = { timeToMinutes, format12h, getClusterBatches, buildSlotPresentation, resolveSlotForStudent, getDateForDayInCurrentWeek };
