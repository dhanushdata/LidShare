import { createContext, useContext, type PropsWithChildren } from "react";
import { mockAppServices } from "@/services";
import type { AppServices } from "@/services/contracts/app-services";

const ServicesContext = createContext<AppServices | null>(null);

type ServicesProviderProps = PropsWithChildren<{
  services?: AppServices;
}>;

export function ServicesProvider({
  children,
  services = mockAppServices,
}: ServicesProviderProps) {
  return (
    <ServicesContext.Provider value={services}>
      {children}
    </ServicesContext.Provider>
  );
}

export function useAppServices() {
  const services = useContext(ServicesContext);

  if (!services) {
    throw new Error("useAppServices must be used within a ServicesProvider.");
  }

  return services;
}
