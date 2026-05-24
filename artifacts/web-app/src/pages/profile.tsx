import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft, User, Mail, Phone, Camera, CheckCircle } from "lucide-react";
import {
  useGetMe,
  getGetMeQueryKey,
  useUpdateUser,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { clearToken } from "@/lib/auth";
import { useLocation } from "wouter";

const ROLE_LABELS: Record<string, string> = {
  sender: "Sender",
  receiver: "Receiver",
  both: "Sender & Receiver",
  rider: "Rider",
};

export default function Profile() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone ?? "");
    }
  }, [user]);

  const updateUser = useUpdateUser({
    mutation: {
      onSuccess() {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      },
      onError(err: any) {
        setError(err?.data?.error ?? "Failed to save changes.");
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError("");
    updateUser.mutate({ id: user.id, data: { name, phone: phone || undefined } });
  }

  function handleLogout() {
    clearToken();
    navigate("/login");
  }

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

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border px-5 py-4 flex items-center gap-3">
        <Link href="/dashboard">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>
        <h1 className="font-bold text-lg">My Profile</h1>
      </header>

      <div className="max-w-lg mx-auto px-5 py-6 space-y-6">
        <div className="flex flex-col items-center py-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.name} className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-primary" />
              )}
            </div>
          </div>
          <h2 className="font-bold text-xl text-foreground mt-3">{user.name}</h2>
          <span className="text-sm text-muted-foreground">{user.email}</span>
          <span className="mt-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
            {ROLE_LABELS[user.role] ?? user.role}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="px-4 py-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Full name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={user.email}
                disabled
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-input bg-muted text-muted-foreground text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                placeholder="Add phone number"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={updateUser.isPending}
            className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saved ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Saved
              </>
            ) : updateUser.isPending ? (
              "Saving..."
            ) : (
              "Save changes"
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="w-full py-2.5 border border-destructive text-destructive rounded-lg font-semibold text-sm hover:bg-destructive/5 transition-colors"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
