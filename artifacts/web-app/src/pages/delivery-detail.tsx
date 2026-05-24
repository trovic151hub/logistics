import { Link, useParams } from "wouter";
import { ArrowLeft, MapPin, Package, User, Phone, Truck, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { useGetDelivery, getGetDeliveryQueryKey, useUpdateDeliveryStatus, getListDeliveriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const STATUS_STEPS = ["pending", "accepted", "in_transit", "delivered"];

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  accepted: { label: "Accepted", color: "bg-blue-100 text-blue-700", icon: Truck },
  in_transit: { label: "In Transit", color: "bg-primary/10 text-primary", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive", icon: AlertCircle },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium ${cfg.color}`}>
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  );
}

export default function DeliveryDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id, 10);
  const queryClient = useQueryClient();

  const { data: delivery, isLoading } = useGetDelivery(id, {
    query: { queryKey: getGetDeliveryQueryKey(id), enabled: !isNaN(id) },
  });

  const updateStatus = useUpdateDeliveryStatus({
    mutation: {
      onSuccess() {
        queryClient.invalidateQueries({ queryKey: getGetDeliveryQueryKey(id) });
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

  if (!delivery) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 text-center">
        <div>
          <p className="text-muted-foreground mb-4">Delivery not found.</p>
          <Link href="/deliveries"><button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm">Back to deliveries</button></Link>
        </div>
      </div>
    );
  }

  const stepIndex = STATUS_STEPS.indexOf(delivery.status);
  const isCancelled = delivery.status === "cancelled";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border px-5 py-4 flex items-center gap-3">
        <Link href="/deliveries">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>
        <h1 className="font-bold text-lg">Delivery #{delivery.id}</h1>
        <div className="ml-auto">
          <StatusBadge status={delivery.status} />
        </div>
      </header>

      <div className="max-w-lg mx-auto px-5 py-6 space-y-5">
        {!isCancelled && (
          <div className="bg-card border border-border rounded-2xl p-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">Progress</h3>
            <div className="flex items-center">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold transition-colors ${
                    i <= stepIndex ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {i < stepIndex ? "✓" : i + 1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 transition-colors ${i < stepIndex ? "bg-primary" : "bg-border"}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {STATUS_STEPS.map((s) => (
                <span key={s} className="text-xs text-muted-foreground capitalize">{s.replace("_", " ")}</span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Addresses</h3>
          <div className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-primary mt-0.5" />
              <div className="w-0.5 h-8 bg-border my-1" />
              <div className="w-3 h-3 rounded-full bg-foreground mt-0.5" />
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-xs text-muted-foreground">Pickup</p>
                <p className="font-medium text-foreground text-sm">{delivery.pickupAddress}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Drop-off</p>
                <p className="font-medium text-foreground text-sm">{delivery.dropoffAddress}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Receiver</h3>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-muted rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">{delivery.receiverName}</p>
              <p className="text-xs text-muted-foreground">{delivery.receiverPhone}</p>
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
            <span className="text-sm text-muted-foreground">Estimated price</span>
            <span className="font-bold text-foreground text-lg">${delivery.estimatedPrice.toFixed(2)}</span>
          </div>
        )}

        {delivery.status === "accepted" && (
          <button
            onClick={() => updateStatus.mutate({ id, data: { status: "in_transit" } })}
            disabled={updateStatus.isPending}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {updateStatus.isPending ? "Updating..." : "Mark as In Transit"}
          </button>
        )}

        {delivery.status === "in_transit" && (
          <button
            onClick={() => updateStatus.mutate({ id, data: { status: "delivered" } })}
            disabled={updateStatus.isPending}
            className="w-full py-3 bg-green-600 text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {updateStatus.isPending ? "Updating..." : "Confirm Delivered"}
          </button>
        )}

        {(delivery.status === "pending" || delivery.status === "accepted") && (
          <button
            onClick={() => updateStatus.mutate({ id, data: { status: "cancelled" } })}
            disabled={updateStatus.isPending}
            className="w-full py-3 border border-destructive text-destructive rounded-xl font-semibold text-sm hover:bg-destructive/5 transition-colors disabled:opacity-60"
          >
            Cancel delivery
          </button>
        )}
      </div>
    </div>
  );
}
