import api from "@/lib/api";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "vendor";
  isActive: boolean;
};

type AuthResponse = {
  success: boolean;
  message?: string;
  user: AuthUser;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

// Retrieve the current authenticated vendor.
export const getCurrentUser = async (): Promise<AuthResponse> => {
  const response = await api.get<AuthResponse>(
    "/auth/me"
  );

  return response.data;
};

// Authenticate vendor using email and password.
export const loginUser = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

// Logout from the vendor portal.
export const logoutUser = async () => {
  const response = await api.post(
    "/auth/logout"
  );

  return response.data;
};

// Accept a vendor invitation and create a password.
export const acceptVendorInvitation = async (
  data: {
    token: string;
    password: string;
  }
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/vendor-invitations/accept",
    data
  );

  return response.data;
};