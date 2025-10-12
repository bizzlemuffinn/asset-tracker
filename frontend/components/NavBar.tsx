import Link from "next/link";
import { useRouter } from "next/router";
import { TrendingUp, Star, Plus, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const NavBar = () => {
  const router = useRouter();

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/favorites", icon: Star, label: "Favorites" },
    { path: "/add", icon: Plus, label: "Add Asset" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-lg shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="rounded-lg bg-gradient-primary p-2 shadow-md group-hover:shadow-glow transition-all duration-300">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              AssetTracker
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = router.pathname === item.path;
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300",
                    "hover:bg-secondary hover:shadow-sm",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
