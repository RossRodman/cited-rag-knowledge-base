import { getLinksFromPaths } from '@/lib/getLinksFromPaths';

export const Paths = {
  index: '/',
  login: 'login',
  chat: {
    index: 'chat',
  },
  documents: {
    index: 'documents',
  },
  quality: {
    index: 'quality',
  },
} as const;

export const Links = getLinksFromPaths(Paths);
