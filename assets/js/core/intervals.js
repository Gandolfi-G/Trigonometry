export function hasIntervalPoints(interval) {
  if (!interval || interval.empty) return false;
  if (interval.start < interval.end) return true;
  return interval.start === interval.end && interval.includeStart && interval.includeEnd;
}

function containsIntervalPoint(interval, point) {
  if (!hasIntervalPoints(interval)) return false;
  const afterStart = point > interval.start || (point === interval.start && interval.includeStart);
  const beforeEnd = point < interval.end || (point === interval.end && interval.includeEnd);
  return afterStart && beforeEnd;
}

function cleanInterval(interval) {
  return hasIntervalPoints(interval) ? interval : { empty: true };
}

export function intervalIntersection(first, second) {
  const start = Math.max(first.start, second.start);
  const end = Math.min(first.end, second.end);

  return cleanInterval({
    start,
    end,
    includeStart: (start !== first.start || first.includeStart) && (start !== second.start || second.includeStart),
    includeEnd: (end !== first.end || first.includeEnd) && (end !== second.end || second.includeEnd),
  });
}

function sortedIntervals(first, second) {
  if (first.start !== second.start) return first.start < second.start ? [first, second] : [second, first];
  if (first.includeStart !== second.includeStart) return first.includeStart ? [first, second] : [second, first];
  return first.end <= second.end ? [first, second] : [second, first];
}

export function intervalUnion(first, second) {
  const [left, right] = sortedIntervals(first, second);
  const separated = left.end < right.start || (left.end === right.start && !left.includeEnd && !right.includeStart);
  if (separated) return [left, right];

  const endFromLeft = left.end > right.end || (left.end === right.end && left.includeEnd);
  return [
    {
      start: left.start,
      end: endFromLeft ? left.end : right.end,
      includeStart: left.includeStart,
      includeEnd: endFromLeft ? left.includeEnd : right.includeEnd,
    },
  ];
}

export function intervalDifference(first, second) {
  const intersection = intervalIntersection(first, second);
  if (!hasIntervalPoints(intersection)) return [first];

  const pieces = [
    cleanInterval({
      start: first.start,
      end: intersection.start,
      includeStart: first.includeStart,
      includeEnd: containsIntervalPoint(first, intersection.start) && !intersection.includeStart,
    }),
    cleanInterval({
      start: intersection.end,
      end: first.end,
      includeStart: containsIntervalPoint(first, intersection.end) && !intersection.includeEnd,
      includeEnd: first.includeEnd,
    }),
  ];

  return pieces.filter(hasIntervalPoints);
}

export function formatInterval(interval) {
  if (!hasIntervalPoints(interval)) return '∅';
  if (interval.start === interval.end) return `{${String(interval.start).replace('.', ',')}}`;
  return `${interval.includeStart ? '[' : ']'}${String(interval.start).replace('.', ',')} ; ${String(interval.end).replace('.', ',')}${interval.includeEnd ? ']' : '['}`;
}

export function formatIntervalCollection(intervals) {
  const visibleIntervals = intervals.filter(hasIntervalPoints);
  return visibleIntervals.length ? visibleIntervals.map(formatInterval).join(' ∪ ') : '∅';
}
