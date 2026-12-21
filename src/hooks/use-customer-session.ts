import { createContext, useContext } from "react";

// Presentation only: protected routes retain their own verified access checks.
export const CustomerSessionContext = createContext(false);

export function useCustomerSession() {
  return useContext(CustomerSessionContext);
}
