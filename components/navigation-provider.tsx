"use client";

import { createContext, useContext } from "react";

import type { NavigationItem } from "@/data/navigation";

const NavigationContext = createContext<NavigationItem[]>([]);

export function NavigationProvider({
  items,
  children,
}: {
  items: NavigationItem[];
  children: React.ReactNode;
}) {
  return (
    <NavigationContext.Provider value={items}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigationItems() {
  return useContext(NavigationContext);
}
