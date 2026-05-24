import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, MapPin, Package, Truck, Clock, ToggleLeft, ToggleRight, ChevronRight } from "lucide-react";
import {
  useUpdateRiderStatus,
  useGetNearbyDeliveries,
  getGetNearbyDeliveriesQueryKey,
  useAcceptDelivery,
  getListDeliveriesQueryKey,
  getGetRiderActiveDeliveryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const DEFAULT_LAT = 6.5244;
const DEFAULT_LNG = 3.3792;

export default function RiderDashboard() {
  const queryClient = useQueryClient();
  const [online, setOnline] = useState(false);
  const [accepting, setAccepting] = useState<number | null>(null);

  const updateStatus = useUpdateRiderStatus();

  const { data: nearbyJobs, isLoading } = useGetNearbyDeliveries(
    { lat: DEFAULT_LAT, lng: DEFAULT_LNG, radiusKm: 10 },
    {
      query: {
        queryKey: getGetNearbyDeliveriesQueryKey({ lat: DEFAULT_LAT, lng: DEFAULT_LNG, radiusKm: 10 }),
        enabled: online,
        refetchInterval: online ? 15000 : false,
      },
    }
  );

  const acceptDelivery = useAcceptDelivery({
    mutation: {
      onSuccess() {
        queryClient.invalidateQueries({ queryKey: getListDeliveriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRiderActiveDeliveryQueryKey() });
        queryClient.invalidateQueries({
          queryKey: getGetNearbyDeliveriesQueryKey({ lat: DEFAULT_LAT, lng: DEFAULT_LNG }),
        });
        setAccepting(null);
      },
      onError() {
        setAccepting(null);
      },
    },
  });

  function toggleOnline() {
    const next = !online;
    setOnline(next);
    updateStatus.mutate({ data: { online: next } });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border px-5 py-4 flex items-center gap-3">
        <Link href="/dashboard">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>
        <h1 className="font-bold text-lg">Rider Dashboard</h1>
        <Link href="/rider/active" className="ml-auto text-sm text-primary font-medium">
          Active job
        </Link>
      </header>

      <div className="max-w-2xl mx-auto px-5 py-6 space-y-6">
        <div
          className={`rounded-2xl p-5 flex items-center justify-between transition-all cursor-pointer ${
            online ? "bg-primary text-primary-foreground" : "bg-card border border-border"
          }`}
          onClick={toggleOnline}
        >
          <div>
            <p className={`text-sm font-medium ${online ? "opacity-80" : "text-muted-foreground"}`}>
              Status
            </p>
            <p className={`text-xl font-bold mt-0.5 ${online ? "" : "text-foreground"}`}>
              {online ? "Online — accepting jobs" : "Offline"}
            </p>
          </div>
          {online ? (
            <ToggleRight className="w-10 h-10 opacity-80" />
          ) : (
            <ToggleLeft className="w-10 h-10 text-muted-foreground" />
          )}
        </div>

        {online && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground">Nearby jobs</h2>
              {isLoading && (
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              )}
            </div>

            {!isLoading && (!nearbyJobs || nearbyJobs.length === 0) ? (
              <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">
                <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-foreground mb-1">No jobs nearby</p>
                <p className="text-sm">New requests will appear here automatically.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {nearbyJobs?.map((job) => (
                  <div key={job.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Package className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex gap-3">
                          <div className="flex flex-col items-center mt-1">
                            <div className="w-2 h-2 rounded-full bg-primary" />
                            <div className="w-0.5 h-5 bg-border my-0.5" />
                            <div className="w-2 h-2 rounded-full bg-foreground" />
                          </div>
                          <div className="space-y-2 flex-1 min-w-0">
                            <div>
                              <p className="text-xs text-muted-foreground">Pickup</p>
                              <p className="text-sm font-medium text-foreground truncate">{job.pickupAddress}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Drop-off</p>
                              <p className="text-sm font-medium text-foreground truncate">{job.dropoffAddress}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-border">
                      <div className="flex items-center gap-3">
                        {job.estimatedPrice && (
                          <span className="font-bold text-foreground">${job.estimatedPrice.toFixed(2)}</span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          To: {job.receiverName}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setAccepting(job.id);
                          acceptDelivery.mutate({ id: job.id });
                        }}
                        disabled={accepting === job.id}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                      >
                        {accepting === job.id ? "..." : "Accept"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!online && (
          <div className="text-center py-12 bg-card border border-dashed border-border rounded-2xl text-muted-foreground">
            <Truck className="w-12 h-12 mx-auto mb-4 opacity-25" />
            <p className="font-medium text-foreground mb-1">You are offline</p>
            <p className="text-sm">Toggle online to start seeing delivery requests.</p>
          </div>
        )}
      </div>
    </div>
  );
}
