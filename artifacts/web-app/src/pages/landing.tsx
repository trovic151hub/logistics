import { Link } from "wouter";
import { Package, Truck, MapPin, ArrowRight, Zap, Shield, Clock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Truck className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight">LogiRide</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <button className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors">
              Log in
            </button>
          </Link>
          <Link href="/register">
            <button className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
              Get started
            </button>
          </Link>
        </div>
      </header>

      <main>
        <section className="px-6 py-24 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            Fast city delivery, on demand
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Deliveries that move
            <span className="text-primary"> as fast as you do</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            Connect with riders instantly. Send packages, track in real time, and deliver with confidence — every time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <button className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-base hover:opacity-90 transition-opacity">
                Start sending <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/register">
              <button className="inline-flex items-center gap-2 px-8 py-3.5 bg-secondary text-secondary-foreground rounded-xl font-semibold text-base hover:opacity-90 transition-opacity">
                Become a rider
              </button>
            </Link>
          </div>
        </section>

        <section className="px-6 py-16 bg-secondary/40">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Instant matching",
                desc: "Your delivery request reaches nearby riders in seconds. No waiting, no guessing.",
              },
              {
                icon: Shield,
                title: "Tracked end to end",
                desc: "Follow your package from pickup to drop-off. Know exactly where it is, always.",
              },
              {
                icon: Clock,
                title: "Same-day delivery",
                desc: "Riders are always nearby. Most deliveries complete within the hour.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-card rounded-2xl p-6 border border-border">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-6 py-20 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-foreground mb-4">Ready to move something?</h2>
            <p className="text-muted-foreground mb-8">Join thousands of senders and riders already using LogiRide.</p>
            <Link href="/register">
              <button className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-base hover:opacity-90 transition-opacity">
                Create your account <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
            <Truck className="w-3 h-3 text-primary-foreground" />
          </div>
          <span className="font-semibold text-foreground">LogiRide</span>
        </div>
        <p>Fast city logistics for everyone.</p>
      </footer>
    </div>
  );
}
