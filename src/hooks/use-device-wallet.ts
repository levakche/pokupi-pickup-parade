import { useEffect, useState } from "react";
import { deviceWallet, type Wallet } from "@/lib/payment-methods";

// Known only in the browser, so it starts empty and fills in after the page loads.
export function useDeviceWallet(): Wallet | null {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  useEffect(() => { setWallet(deviceWallet("ApplePaySession" in window)); }, []);
  return wallet;
}
