import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface User {
  id: string;
  tenantId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  branchId?: string;
  status?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  updateUser: (user: Partial<User>) => void;
}

const createStorage = () => ({
  getItem: (name: string): string | null => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(name);
  },
  setItem: (name: string, value: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(name, value);
    }
  },
  removeItem: (name: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(name);
    }
  },
});

const persistAuthTokens = (accessToken: string | null, refreshToken: string | null) => {
  if (typeof window === 'undefined') return;

  if (accessToken) {
    window.localStorage.setItem('accessToken', accessToken);
    window.localStorage.setItem('auth_token', accessToken);
  } else {
    window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('auth_token');
  }

  if (refreshToken) {
    window.localStorage.setItem('refreshToken', refreshToken);
  } else {
    window.localStorage.removeItem('refreshToken');
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      login: (user, accessToken, refreshToken) => {
        persistAuthTokens(accessToken, refreshToken);
        return set({
          user: {
            ...user,
            firstName: user.firstName ?? '',
            lastName: user.lastName ?? '',
          },
          accessToken,
          refreshToken,
          isAuthenticated: true,
        });
      },
      logout: () => {
        persistAuthTokens(null, null);
        return set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },
      setTokens: (accessToken, refreshToken) => {
        persistAuthTokens(accessToken, refreshToken);
        return set({ accessToken, refreshToken, isAuthenticated: true });
      },
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => createStorage()),
    },
  ),
);
