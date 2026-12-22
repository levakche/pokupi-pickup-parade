import { useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getSavedAddress } from "@/lib/location.functions";
import { useCustomerSession } from "@/hooks/use-customer-session";

export function useCustomerAddress() {
  const signedIn = useCustomerSession();
  const search = useSearch({ strict: false });
  const readSaved = useServerFn(getSavedAddress);
  const saved = useQuery({ queryKey: ["saved-address"], queryFn: () => readSaved(), enabled: signedIn, retry: false, staleTime: Infinity });
  const hasUrlAddress = Boolean(search.city || search.address);
  return {
    city: hasUrlAddress ? search.city ?? "" : signedIn ? saved.data?.saved_city ?? "" : "",
    address: hasUrlAddress ? search.address ?? "" : signedIn ? saved.data?.saved_address ?? "" : "",
    error: signedIn ? saved.error : null,
    isLoading: signedIn && !hasUrlAddress && saved.isPending,
  };
}