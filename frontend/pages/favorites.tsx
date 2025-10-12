import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Star } from "lucide-react";
import { api, Asset } from "@/lib/api";
import AssetCard from "@/components/AssetCard";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const Favorites = () => {
  const [favorites, setFavorites] = useState<Asset[]>([]);
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const data = await api.getFavorites();
      setFavorites(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch favorites. Please check your API connection.",
        variant: "destructive",
      });
      console.error("Failed to fetch favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    try {
      await api.toggleFavorite(id, isFavorite);
      
      if (!isFavorite) {
        setFavorites((prev) => prev.filter((asset) => asset.id !== id));
      }
      
      toast({
        title: isFavorite ? "Added to favorites" : "Removed from favorites",
        description: isFavorite
          ? "Asset has been added to your favorites."
          : "Asset has been removed from your favorites.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update favorite status.",
        variant: "destructive",
      });
      console.error("Failed to toggle favorite:", error);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-gradient-accent">
              <Star className="h-6 w-6 text-accent-foreground fill-current" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-accent bg-clip-text text-transparent mb-1">
                Favorites
              </h1>
              <p className="text-muted-foreground">
                Your starred assets at a glance
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-48 bg-card rounded-lg border border-border animate-pulse"
              />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-lg border border-border">
            <Star className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-xl text-muted-foreground mb-4">
              No favorites yet
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Star your favorite assets from the dashboard to see them here!
            </p>
            <Button onClick={() => router.push("/")}>
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {favorites.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Favorites;
