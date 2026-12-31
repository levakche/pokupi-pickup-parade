import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Store } from "lucide-react";
import { getMerchantImage } from "@/lib/merchant-images.functions";
export function MerchantPublicImage({
  id,
  kind = "cover",
  fallback = "",
  className = "",
  high = false,
}: {
  id: string;
  kind?: "logo" | "cover";
  fallback?: string;
  className?: string;
  high?: boolean;
}) {
  const read = useServerFn(getMerchantImage);
  const image = useQuery({
    queryKey: ["merchant-public-image", id, kind],
    queryFn: () => read({ data: { id, kind } }),
    staleTime: 240_000,
  });
  const url = image.data?.url || fallback;
  return url ? (
    <img
      src={url}
      alt=""
      width={640}
      height={360}
      loading={high ? "eager" : "lazy"}
      fetchPriority={high ? "high" : "auto"}
      className={className}
    />
  ) : (
    <div
      className={`flex items-center justify-center bg-secondary text-secondary-foreground ${className}`}
    >
      <Store className="size-8" aria-hidden="true" />
    </div>
  );
}
