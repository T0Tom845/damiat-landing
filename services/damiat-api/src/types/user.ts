export type PasswordStatus = 'active' | 'pending' | 'expired';

export type ApiUserRole = 'user' | 'manager' | 'admin';

export interface AdminUserDto {
  id: string;
  organization: string;
  email: string;
  role: string;
  passwordStatus: PasswordStatus;
  lastLogin?: string;
}

export interface CreateAdminUserBody {
  organization: string;
  email: string;
  role: string;
  password?: string;
  passwordStatus?: PasswordStatus;
}

export interface UpdateAdminUserBody {
  organization?: string;
  email?: string;
  role?: string;
  password?: string;
  passwordStatus?: PasswordStatus;
}
