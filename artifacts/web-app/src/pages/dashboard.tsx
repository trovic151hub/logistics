import { useLocation, Link } from "wouter";
import { Package, Truck, MapPin, Plus, ChevronRight, Clock, CheckCircle, AlertCircle, User } from "lucide-react";
import { useGetMe, getGetMeQueryKey, useListDeliveries, getListDeliveriesQueryKey, useGetRiderActiveDelivery, getGetRiderActiveDeliveryQueryKey } from "@workspace/api-client-react";
import { clearToken } from "@/lib/auth";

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

function RiderDashboard() {
  const { data: activeDelivery } = useGetRiderActiveDelivery({
    query: { queryKey: getGetRiderActiveDeliveryQueryKey(), retry: false },
  });
  const { data: myDeliveries } = useListDeliveries(
    { role: "rider" },
    { query: { queryKey: getListDeliveriesQueryKey({ role: "rider" }) } }
  );

  return (
    <div className="space-y-6">
      {activeDelivery && (
        <div className="bg-primary text-primary-foreground rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Truck className="w-4 h-4" />
            <span className="text-sm font-semibold opacity-80">Active delivery</span>
          </div>
          <p className="font-bold mb-1">To: {activeDelivery.receiverName}</p>
          <p className="text-sm opacity-80 mb-4">{activeDelivery.dropoffAddress}</p>
          <Link href="/rider/active">
            <button className="w-full py-2.5 bg-primary-foreground text-primary rounded-lg font-semibold text-sm">
              View active delivery
            </button>
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-foreground">My deliveries</h2>
        <Link href="/rider" className="text-sm text-primary font-medium">
          Find jobs
        </Link>
      </div>

      <div className="space-y-3">
        {myDeliveries?.slice(0, 5).map((d) => (
          <Link key={d.id} href={`/deliveries/${d.id}`}>
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors">
              <div className="w-9 h-9 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                <Truck className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm truncate">{d.dropoffAddress}</p>
                <p className="text-xs text-muted-foreground">To: {d.receiverName}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <StatusBadge status={d.status} />
                {d.estimatedPrice && (
                  <span className="text-xs font-semibold text-foreground">${d.estimatedPrice.toFixed(2)}</span>
                )}
              </div>
            </div>
          </Link>
        ))}
        {(!myDeliveries || myDeliveries.length === 0) && (
          <div className="text-center py-10 text-muted-foreground">
            <Truck className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No deliveries yet. Go online and accept your first job.</p>
            <Link href="/rider">
              <button className="mt-4 px-5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold">
                Find jobs nearby
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function SenderDashboard() {
  const { data: myDeliveries } = useListDeliveries(
    { role: "sender" },
    { query: { queryKey: getListDeliveriesQueryKey({ role: "sender" }) } }
  );
  const active = myDeliveries?.filter((d) => d.status !== "delivered" && d.status !== "cancelled");
  const history = myDeliveries?.filter((d) => d.status === "delivered" || d.status === "cancelled");

  return (
    <div className="space-y-6">
      <Link href="/book">
        <div className="bg-primary text-primary-foreground rounded-2xl p-5 flex items-center gap-4 cursor-pointer hover:opacity-90 transition-opacity">
          <div className="w-12 h-12 bg-primary-foreground/20 rounded-xl flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold text-lg">Book a delivery</p>
            <p className="text-sm opacity-80">Send a package anywhere in the city</p>
          </div>
          <ChevronRight className="w-5 h-5 ml-auto opacity-60" />
        </div>
      </Link>

      {active && active.length > 0 && (
        <div>
          <h2 className="font-semibold text-foreground mb-3">Active deliveries</h2>
          <div className="space-y-3">
            {active.map((d) => (
              <Link key={d.id} href={`/deliveries/${d.id}`}>
                <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors">
                  <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Package className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{d.dropoffAddress}</p>
                    <p className="text-xs text-muted-foreground">To: {d.receiverName}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground">Delivery history</h2>
          <Link href="/deliveries" className="text-sm text-primary font-medium">View all</Link>
        </div>
        <div className="space-y-3">
          {history?.slice(0, 3).map((d) => (
            <Link key={d.id} href={`/deliveries/${d.id}`}>
              <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:border-primary/30 transition-colors">
                <div className="w-9 h-9 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground text-sm truncate">{d.dropoffAddress}</p>
                  <p className="text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={d.status} />
              </div>
            </Link>
          ))}
          {(!history || history.length === 0) && (!active || active.length === 0) && (
            <div className="text-center py-10 text-muted-foreground">
              <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No deliveries yet. Book your first one.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { data: user, isLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  function handleLogout() {
    clearToken();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-border px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <Truck className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-bold text-base tracking-tight">LogiRide</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/profile">
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-muted transition-colors text-sm">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground font-medium hidden sm:inline">{user.name.split(" ")[0]}</span>
            </button>
          </Link>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted"
          >
            Log out
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-5 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            Hey, {user.name.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5 capitalize">
            {user.role === "both" ? "Sender & Receiver" : user.role} account
          </p>
        </div>

        {user.role === "rider" ? <RiderDashboard /> : <SenderDashboard />}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border px-4 py-2 flex items-center justify-around">
        <Link href="/dashboard">
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-primary">
            <Truck className="w-5 h-5" />
            <span className="text-xs font-medium">Home</span>
          </button>
        </Link>
        {user.role === "rider" ? (
          <Link href="/rider">
            <button className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground">
              <MapPin className="w-5 h-5" />
              <span className="text-xs font-medium">Jobs</span>
            </button>
          </Link>
        ) : (
          <Link href="/book">
            <button className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground">
              <Plus className="w-5 h-5" />
              <span className="text-xs font-medium">Book</span>
            </button>
          </Link>
        )}
        <Link href="/deliveries">
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground">
            <Package className="w-5 h-5" />
            <span className="text-xs font-medium">Deliveries</span>
          </button>
        </Link>
        <Link href="/profile">
          <button className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-foreground">
            <User className="w-5 h-5" />
            <span className="text-xs font-medium">Profile</span>
          </button>
        </Link>
      </nav>
    </div>
  );
}
