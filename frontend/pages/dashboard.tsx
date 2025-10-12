import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { RefreshCw } from "lucide-react";
import { api, Asset } from "@/lib/api";
import AssetCard from "@/components/AssetCard";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const Dashboard = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshingAssets, setRefreshingAssets] = useState<Set<string>>(new Set());

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const data = await api.getAssets();
      setAssets(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch assets. Please check your API connection.",
        variant: "destructive",
      });
      console.error("Failed to fetch assets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAssets();
    setRefreshing(false);
    toast({
      title: "Refreshed",
      description: "Asset data has been updated.",
    });
  };

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    try {
      await api.toggleFavorite(id, isFavorite);
      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === id ? { ...asset, isFavorite } : asset
        )
      );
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

  const handleRefreshPrice = async (id: string) => {
    try {
      setRefreshingAssets(prev => new Set(prev).add(id));
      const updatedAsset = await api.refreshAssetPrice(id);
      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === id ? updatedAsset : asset
        )
      );
      toast({
        title: "Price updated",
        description: `${updatedAsset.symbol} price has been refreshed.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh price. This symbol may not be supported.",
        variant: "destructive",
      });
      console.error("Failed to refresh price:", error);
    } finally {
      setRefreshingAssets(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
              Asset Dashboard
            </h1>
            <p className="text-muted-foreground">
              Track your portfolio in real-time
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={refreshing}
            className="gap-2"
          >
            <RefreshCw className={refreshing ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-48 bg-card rounded-lg border border-border animate-pulse"
              />
            ))}
          </div>
        ) : assets.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-lg border border-border">
            <p className="text-xl text-muted-foreground mb-4">
              No assets found
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Add your first asset to get started!
            </p>
            <Button onClick={() => router.push("/add")}>
              Add Asset
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {assets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                onToggleFavorite={handleToggleFavorite}
                onRefreshPrice={handleRefreshPrice}
                isRefreshing={refreshingAssets.has(asset.id)}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
