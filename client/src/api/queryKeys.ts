export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    session: () => ['auth', 'session'] as const,
  },
  organization: {
    all: ['organization'] as const,
    members: () => ['organization', 'members'] as const,
  },
};
