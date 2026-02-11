const getActivityIdentity = (activity: any): string | null => {
  const strongId =
    activity?.id ??
    activity?._id ??
    activity?.activityId ??
    activity?.createdAt ??
    activity?.timestamp;

  if (!strongId) {
    return null;
  }

  const type = activity?.type ?? 'activity';
  const userId =
    activity?.user?._id ??
    activity?.userId ??
    activity?.user?.id ??
    activity?.user?.userName ??
    activity?.userName ??
    activity?.user ??
    'unknown-user';

  return `${type}:${String(userId)}:${String(strongId)}`;
};

export const normalizeActivityList = (payload: any): any[] => {
  if (Array.isArray(payload?.activities)) {
    return payload.activities.filter(Boolean);
  }

  if (Array.isArray(payload)) {
    return payload.filter(Boolean);
  }

  if (payload && typeof payload === 'object' && payload?.type) {
    return [payload];
  }

  return [];
};

export const uniqueActivities = (activities: any[]): any[] => {
  const seen = new Set<string>();
  const source = Array.isArray(activities) ? activities : [];

  return source.filter(activity => {
    if (!activity) return false;

    const identity = getActivityIdentity(activity);
    if (!identity) return true;
    if (seen.has(identity)) return false;

    seen.add(identity);
    return true;
  });
};

export const appendUniqueActivities = (existing: any, incoming: any[]): any[] => {
  const existingActivities = Array.isArray(existing) ? existing : [];
  const incomingActivities = Array.isArray(incoming) ? incoming : [];
  return uniqueActivities([...existingActivities, ...incomingActivities]);
};

export const mergeActivityPayloadWithIncoming = (
  previousPayload: any,
  incomingActivities: any[]
): any => {
  const safePayload =
    previousPayload && typeof previousPayload === 'object' && !Array.isArray(previousPayload)
      ? previousPayload
      : {};

  return {
    ...safePayload,
    activities: appendUniqueActivities(safePayload?.activities, incomingActivities),
  };
};
