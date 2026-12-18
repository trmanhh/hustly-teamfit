import type { AvailabilitySlot, StudentProfile } from "../types";

export const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";
export const MIN_AVAILABILITY_DAY = 1;
export const MAX_AVAILABILITY_DAY = 7;

export function timeToMinutes(time: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);

  if (!match) {
    throw new RangeError(`Invalid HH:mm time: ${time}`);
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes < 0 || minutes >= 24 * 60) {
    throw new RangeError(`Invalid minutes value: ${minutes}`);
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`;
}

function isValidSlot(slot: AvailabilitySlot): boolean {
  if (
    !Number.isInteger(slot.day) ||
    slot.day < MIN_AVAILABILITY_DAY ||
    slot.day > MAX_AVAILABILITY_DAY
  ) {
    return false;
  }

  try {
    return timeToMinutes(slot.start) < timeToMinutes(slot.end);
  } catch {
    return false;
  }
}

export function mergeOverlappingAvailability(
  availability: AvailabilitySlot[],
): AvailabilitySlot[] {
  const validSlots = availability
    .filter(isValidSlot)
    .map((slot) => ({
      day: slot.day,
      start: slot.start,
      end: slot.end,
    }))
    .sort((first, second) => {
      if (first.day !== second.day) {
        return first.day - second.day;
      }

      const startDifference =
        timeToMinutes(first.start) - timeToMinutes(second.start);

      if (startDifference !== 0) {
        return startDifference;
      }

      return timeToMinutes(first.end) - timeToMinutes(second.end);
    });

  const merged: AvailabilitySlot[] = [];

  for (const slot of validSlots) {
    const previous = merged.at(-1);

    if (
      previous &&
      previous.day === slot.day &&
      timeToMinutes(slot.start) <= timeToMinutes(previous.end)
    ) {
      if (timeToMinutes(slot.end) > timeToMinutes(previous.end)) {
        previous.end = slot.end;
      }
      continue;
    }

    merged.push({ ...slot });
  }

  return merged;
}

function intersectAvailability(
  firstAvailability: AvailabilitySlot[],
  secondAvailability: AvailabilitySlot[],
): AvailabilitySlot[] {
  const firstSlots = mergeOverlappingAvailability(firstAvailability);
  const secondSlots = mergeOverlappingAvailability(secondAvailability);
  const overlaps: AvailabilitySlot[] = [];

  for (const firstSlot of firstSlots) {
    for (const secondSlot of secondSlots) {
      if (firstSlot.day !== secondSlot.day) {
        continue;
      }

      const start = Math.max(
        timeToMinutes(firstSlot.start),
        timeToMinutes(secondSlot.start),
      );
      const end = Math.min(
        timeToMinutes(firstSlot.end),
        timeToMinutes(secondSlot.end),
      );

      if (start < end) {
        overlaps.push({
          day: firstSlot.day,
          start: minutesToTime(start),
          end: minutesToTime(end),
        });
      }
    }
  }

  return mergeOverlappingAvailability(overlaps);
}

export function calculateOverlappingAvailability(
  first: StudentProfile,
  second: StudentProfile,
): AvailabilitySlot[];
export function calculateOverlappingAvailability(
  first: AvailabilitySlot[],
  second: AvailabilitySlot[],
): AvailabilitySlot[];
export function calculateOverlappingAvailability(
  first: StudentProfile | AvailabilitySlot[],
  second: StudentProfile | AvailabilitySlot[],
): AvailabilitySlot[] {
  const firstAvailability = Array.isArray(first) ? first : first.availability;
  const secondAvailability = Array.isArray(second)
    ? second
    : second.availability;

  return intersectAvailability(firstAvailability, secondAvailability);
}

export function calculateCommonAvailability(
  profiles: StudentProfile[],
): AvailabilitySlot[] {
  if (profiles.length === 0) {
    return [];
  }

  let commonAvailability = mergeOverlappingAvailability(
    profiles[0].availability,
  );

  for (const profile of profiles.slice(1)) {
    commonAvailability = intersectAvailability(
      commonAvailability,
      profile.availability,
    );

    if (commonAvailability.length === 0) {
      break;
    }
  }

  return commonAvailability;
}

export function calculateAvailabilityMinutes(
  availability: AvailabilitySlot[],
): number {
  return mergeOverlappingAvailability(availability).reduce(
    (total, slot) =>
      total + timeToMinutes(slot.end) - timeToMinutes(slot.start),
    0,
  );
}
