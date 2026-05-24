import { Link } from "wouter";
import { ArrowLeft, Package, Truck, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { useListDeliveries, getListDeliveriesQueryKey, useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";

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
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

export default function Deliveries() {
  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });
  const role = user?.role === "rider" ? "rider" : "sender";
  const { data: deliveries, isLoading } = useListDeliveries(
    { role },
    { query: { queryKey: getListDeliveriesQueryKey({ role }) } }
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border px-5 py-4 flex items-center gap-3">
        <Link href="/dashboard">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>
        <h1 className="font-bold text-lg">Deliveries</h1>
        {deliveries && (
          <span className="ml-auto text-sm text-muted-foreground">{deliveries.length} total</span>
        )}
      </header>

      <div className="max-w-2xl mx-auto px-5 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !deliveries || deliveries.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium text-foreground mb-1">No deliveries yet</p>
            <p className="text-sm">
              {role === "rider" ? "Go online and accept jobs." : "Book your first delivery."}
            </p>
            <Link href={role === "rider" ? "/rider" : "/book"}>
              <button className="mt-4 px-5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold">
                {role === "rider" ? "Find jobs" : "Book a delivery"}
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {deliveries.map((d) => (
              <Link key={d.id} href={`/deliveries/${d.id}`}>
                <div className="bg-card border border-border rounded-xl p-4 flex items-start gap-3 hover:border-primary/30 transition-colors cursor-pointer">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    {role === "rider" ? (
                      <Truck className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <Package className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-semibold text-foreground text-sm truncate">{d.dropoffAddress}</p>
                      <StatusBadge status={d.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">
                      To: {d.receiverName} · {d.receiverPhone}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{new Date(d.createdAt).toLocaleDateString()}</span>
                      {d.estimatedPrice && (
                        <span className="text-foreground font-medium">${d.estimatedPrice.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
