import { create } from "zustand";
import { persist } from "zustand/middleware";

const extractCompanyId = (value) => {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    return value._id || value.id || null;
  }
  return null;
};

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      companyId: null,
      isAuthenticated: false,

      login: (data) => {
        const token =
          data?.token || data?.accessToken || data?.authToken || data?.jwt;
        const user = data?.user;

        if (!token || !user) {
          throw new Error("Authentication response is missing token or user.");
        }

        localStorage.setItem("helpdesk_token", token);
        const resolvedCompanyId =
          extractCompanyId(user.companyId) ||
          extractCompanyId(data.companyId) ||
          extractCompanyId(data.company?.id) ||
          extractCompanyId(data.company?._id);
        set({
          user,
          token,
          companyId: resolvedCompanyId,
          isAuthenticated: true,
        });
      },

      logout: () => {
        localStorage.removeItem("helpdesk_token");
        set({
          user: null,
          token: null,
          companyId: null,
          isAuthenticated: false,
        });
      },

      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData },
          companyId:
            extractCompanyId(userData?.companyId) ||
            extractCompanyId(state.user?.companyId) ||
            state.companyId,
        }));
      },
    }),
    {
      name: "helpdesk-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        companyId: state.companyId,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

export default useAuthStore;
