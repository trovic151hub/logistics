import { useState } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, MapPin, Package, User, Phone } from "lucide-react";
import { useCreateDelivery, getListDeliveriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function BookDelivery() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    receiverName: "",
    receiverPhone: "",
    pickupAddress: "",
    pickupLat: 6.5244,
    pickupLng: 3.3792,
    dropoffAddress: "",
    dropoffLat: 6.5355,
    dropoffLng: 3.3087,
    packageDescription: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const createMutation = useCreateDelivery({
    mutation: {
      onSuccess() {
        queryClient.invalidateQueries({ queryKey: getListDeliveriesQueryKey() });
        setSuccess(true);
        setTimeout(() => navigate("/deliveries"), 1500);
      },
      onError(err: any) {
        setError(err?.data?.error ?? "Failed to book delivery. Please try again.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    createMutation.mutate({ data: form });
  }

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Delivery booked!</h2>
          <p className="text-muted-foreground text-sm">Redirecting to your deliveries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border px-5 py-4 flex items-center gap-3">
        <Link href="/dashboard">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>
        <h1 className="font-bold text-lg">Book a delivery</h1>
      </header>

      <div className="max-w-lg mx-auto px-5 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="px-4 py-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
              {error}
            </div>
          )}

          <section>
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-primary" />
              <h2 className="font-semibold text-foreground">Receiver details</h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Receiver name</label>
                <input
                  value={form.receiverName}
                  onChange={(e) => update("receiverName", e.target.value)}
                  required
                  minLength={2}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Receiver phone</label>
                <input
                  value={form.receiverPhone}
                  onChange={(e) => update("receiverPhone", e.target.value)}
                  required
                  placeholder="+1 555 000 0000"
                  type="tel"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-primary" />
              <h2 className="font-semibold text-foreground">Addresses</h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Pickup address</label>
                <input
                  value={form.pickupAddress}
                  onChange={(e) => update("pickupAddress", e.target.value)}
                  required
                  placeholder="Where to pick up the package"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Drop-off address</label>
                <input
                  value={form.dropoffAddress}
                  onChange={(e) => update("dropoffAddress", e.target.value)}
                  required
                  placeholder="Where to deliver"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-4 h-4 text-primary" />
              <h2 className="font-semibold text-foreground">Package</h2>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Description (optional)</label>
              <textarea
                value={form.packageDescription}
                onChange={(e) => update("packageDescription", e.target.value)}
                placeholder="What are you sending? e.g. 'Small box, fragile'"
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm resize-none"
              />
            </div>
          </section>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {createMutation.isPending ? "Booking..." : "Book delivery"}
          </button>
        </form>
      </div>
    </div>
  );
}
