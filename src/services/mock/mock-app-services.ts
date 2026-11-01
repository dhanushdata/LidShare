import type { AppServices } from "@/services/contracts/app-services";
import { mockProfiles } from "@/mocks/content";
import { mockNotifications } from "@/mocks/notifications";

export const mockAppServices: AppServices = {
  content: {
    async listLids() {
      return [];
    },
    async listLongLids() {
      return [];
    },
    async listShares() {
      return [];
    },
  },
  profiles: {
    async getById(userId) {
      return mockProfiles.find(profile => profile.id === userId) ?? null;
    },
  },
  notifications: {
    async list() {
      return mockNotifications;
    },
  },
};
