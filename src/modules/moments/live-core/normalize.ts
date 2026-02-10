import {
  LiveActivity,
  LiveCoHostRaw,
  LiveParticipant,
  LiveSnapshot,
  LiveSnapshotRaw,
  LiveUser,
} from './types';

const toNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const toLiveUser = (value: unknown): LiveUser | undefined => {
  if (!value || typeof value !== 'object') return undefined;
  const candidate = value as Partial<LiveUser>;
  if (!candidate._id || typeof candidate._id !== 'string') return undefined;
  return {
    _id: candidate._id,
    userName: typeof candidate.userName === 'string' ? candidate.userName : undefined,
    photo: typeof candidate.photo === 'string' ? candidate.photo : undefined,
    ...candidate,
  };
};

const ensureUser = (id: string, map: Record<string, LiveUser>): LiveUser => {
  if (!map[id]) {
    map[id] = { _id: id };
  }
  return map[id];
};

const mapUsersFromActivities = (activities: LiveActivity[]): Record<string, LiveUser> => {
  const usersById: Record<string, LiveUser> = {};

  activities.forEach(activity => {
    const user = toLiveUser(activity?.user);
    if (!user?._id) return;
    usersById[user._id] = user;
  });

  return usersById;
};

const uniqueCohostIds = (coHosts: LiveCoHostRaw[]): string[] => {
  const seen = new Set<string>();
  const ids: string[] = [];

  coHosts.forEach(coHost => {
    if (!coHost || typeof coHost !== 'object') return;
    const id = typeof coHost.user === 'string' ? coHost.user : undefined;
    if (!id || seen.has(id)) return;
    seen.add(id);
    ids.push(id);
  });

  return ids;
};

export const normalizeLiveSnapshot = (raw: LiveSnapshotRaw): LiveSnapshot => {
  const activities = Array.isArray(raw?.activities) ? raw.activities : [];
  const usersById = mapUsersFromActivities(activities);

  const usersFromPayload = Array.isArray(raw?.users) ? raw.users : [];
  usersFromPayload.forEach(item => {
    const user = toLiveUser(item);
    if (user?._id) usersById[user._id] = user;
  });

  const coHosts = Array.isArray(raw?.coHosts) ? raw.coHosts : [];
  const cohostIds = uniqueCohostIds(coHosts);

  const hostId = typeof raw?.createdBy === 'string' ? raw.createdBy : undefined;
  const host = hostId ? ensureUser(hostId, usersById) : undefined;

  const cowriesByUserId: Record<string, number> = {};
  if (hostId) {
    cowriesByUserId[hostId] = toNumber(raw?.cowriesCount, 0);
  }

  coHosts.forEach(coHost => {
    const id = typeof coHost?.user === 'string' ? coHost.user : undefined;
    if (!id) return;
    cowriesByUserId[id] = toNumber(coHost?.cowriesCount, 0);
  });

  const participantsById: Record<string, LiveParticipant> = {};

  if (hostId) {
    participantsById[hostId] = {
      user: ensureUser(hostId, usersById),
      isHost: true,
      isCohost: false,
      cowriesCount: cowriesByUserId[hostId] ?? 0,
    };
  }

  cohostIds.forEach(id => {
    participantsById[id] = {
      user: ensureUser(id, usersById),
      isHost: id === hostId,
      isCohost: true,
      cowriesCount: cowriesByUserId[id] ?? 0,
    };
  });

  const viewerIds = activities
    .filter(activity => activity?.type === 'join')
    .map(activity => toLiveUser(activity?.user)?._id)
    .filter((id): id is string => Boolean(id))
    .filter(id => id !== hostId && !cohostIds.includes(id));

  viewerIds.forEach(id => {
    participantsById[id] = {
      user: ensureUser(id, usersById),
      isHost: false,
      isCohost: false,
      cowriesCount: cowriesByUserId[id] ?? 0,
    };
  });

  return {
    hostId,
    host,
    participantsById,
    cohostIds,
    viewerIds,
    activities,
    likeCount: toNumber(raw?.likeCount, 0),
    cowriesByUserId,
    raw,
  };
};
