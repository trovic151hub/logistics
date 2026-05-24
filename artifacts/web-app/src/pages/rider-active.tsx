import { Link } from "wouter";
import { ArrowLeft, MapPin, User, Phone, Package, Truck } from "lucide-react";
import {
  useGetRiderActiveDelivery,
  getGetRiderActiveDeliveryQueryKey,
  useUpdateDeliveryStatus,
  getGetDeliveryQueryKey,
  getListDeliveriesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function RiderActive() {
  const queryClient = useQueryClient();

  const { data: delivery, isLoading } = useGetRiderActiveDelivery({
    query: { queryKey: getGetRiderActiveDeliveryQueryKey(), retry: false },
  });

  const updateStatus = useUpdateDeliveryStatus({
    mutation: {
      onSuccess(data) {
        queryClient.invalidateQueries({ queryKey: getGetRiderActiveDeliveryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDeliveryQueryKey(data.id) });
        queryClient.invalidateQueries({ queryKey: getListDeliveriesQueryKey() });
      },
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border px-5 py-4 flex items-center gap-3">
        <Link href="/rider">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>
        <h1 className="font-bold text-lg">Active delivery</h1>
      </header>

      <div className="max-w-lg mx-auto px-5 py-6">
        {!delivery ? (
          <div className="text-center py-16 text-muted-foreground">
            <Truck className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium text-foreground mb-1">No active delivery</p>
            <p className="text-sm mb-6">Accept a job to see it here.</p>
            <Link href="/rider">
              <button className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold">
                Find jobs
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="bg-primary text-primary-foreground rounded-2xl p-5">
              <p className="text-sm opacity-80 mb-1 font-medium">Current status</p>
              <p className="text-2xl font-bold capitalize">{delivery.status.replace("_", " ")}</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Route</h3>
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-primary mt-0.5" />
                  <div className="w-0.5 h-10 bg-border my-1" />
                  <div className="w-3 h-3 rounded-full bg-foreground mt-0.5" />
                </div>
                <div className="flex-1 space-y-5">
                  <div>
                    <p className="text-xs text-muted-foreground">Pickup from</p>
                    <p className="font-medium text-foreground text-sm mt-0.5">{delivery.pickupAddress}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Deliver to</p>
                    <p className="font-medium text-foreground text-sm mt-0.5">{delivery.dropoffAddress}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Receiver</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{delivery.receiverName}</p>
                  <p className="text-sm text-muted-foreground">{delivery.receiverPhone}</p>
                </div>
              </div>
            </div>

            {delivery.packageDescription && (
              <div className="bg-card border border-border rounded-2xl p-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Package</h3>
                <p className="text-sm text-foreground">{delivery.packageDescription}</p>
              </div>
            )}

            {delivery.estimatedPrice && (
              <div className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Earnings</span>
                <span className="text-xl font-bold text-primary">${delivery.estimatedPrice.toFixed(2)}</span>
              </div>
            )}

            <div className="space-y-3 pt-2">
              {delivery.status === "accepted" && (
                <button
                  onClick={() => updateStatus.mutate({ id: delivery.id, data: { status: "in_transit" } })}
                  disabled={updateStatus.isPending}
                  className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  {updateStatus.isPending ? "Updating..." : "I have picked up the package"}
                </button>
              )}
              {delivery.status === "in_transit" && (
                <button
                  onClick={() => updateStatus.mutate({ id: delivery.id, data: { status: "delivered" } })}
                  disabled={updateStatus.isPending}
                  className="w-full py-3.5 bg-green-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  {updateStatus.isPending ? "Updating..." : "Mark as Delivered"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
