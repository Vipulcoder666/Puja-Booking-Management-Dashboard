import { apiRequest, clearAuthToken, setAuthToken } from '@/lib/api';
import { AdminUser } from '@/types/booking';

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    admin: AdminUser;
  };
}

interface ProfileResponse {
  success: boolean;
  data: {
    admin: AdminUser;
  };
}

export async function loginAdmin(email: string, password: string): Promise<AdminUser> {
  const res = await apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(res.data.token);
  return res.data.admin;
}

export async function fetchAdminProfile(): Promise<AdminUser> {
  const res = await apiRequest<ProfileResponse>('/auth/me');
  return res.data.admin;
}

export function logoutAdmin(): void {
  clearAuthToken();
}
