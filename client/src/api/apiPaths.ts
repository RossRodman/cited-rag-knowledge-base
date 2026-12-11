export const apiPaths = {
  auth: {
    login: () => '/auth/login',
    me: () => '/auth/me',
    logout: () => '/auth/logout',
  },
  organization: {
    members: () => '/organization/members',
  },
};
