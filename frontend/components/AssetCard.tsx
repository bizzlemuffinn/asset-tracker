import { Star, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { Asset } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface AssetCardProps {
  asset: Asset;
  onToggleFavorite: (id: string, isFavorite: boolean) => void;
  onRefreshPrice?: (id: string) => void;
  isRefreshing?: boolean;
}

function formatVolume(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(2)}K`;
  return `$${v.toFixed(0)}`;
}

const AssetCard = ({ asset, onToggleFavorite, onRefreshPrice, isRefreshing = false }: AssetCardProps) => {
  const hasChange = asset.change24h !== null && asset.change24h !== undefined;
  const change = asset.change24h ?? 0;
  const isPositive = change >= 0;
  const hasVolume = asset.volume24h !== null && asset.volume24h !== undefined;

  return (
    <div className="group relative bg-card rounded-lg border border-border hover:border-primary/50 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity duration-300" />

      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-2xl font-bold text-foreground">{asset.symbol}</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onToggleFavorite(asset.id, !asset.isFavorite)}
                className={cn(
                  "h-8 w-8 rounded-full transition-all duration-300",
                  asset.isFavorite
                    ? "text-accent hover:text-accent-glow hover:scale-110"
                    : "text-muted-foreground hover:text-accent"
                )}
              >
                <Star
                  className={cn(
                    "h-5 w-5 transition-all duration-300",
                    asset.isFavorite && "fill-current"
                  )}
                />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">{asset.name}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <div className="flex items-center gap-2">
              <p className="text-3xl font-bold text-foreground">
                ${asset.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              {onRefreshPrice && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRefreshPrice(asset.id)}
                  disabled={isRefreshing}
                  className="h-8 w-8 rounded-full hover:bg-primary/10"
                >
                  <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                </Button>
              )}
            </div>
            {hasChange && (
              <div
                className={cn(
                  "flex items-center gap-1 px-2 py-1 rounded-md text-sm font-medium",
                  isPositive
                    ? "bg-success/10 text-success"
                    : "bg-destructive/10 text-destructive"
                )}
              >
                {isPositive ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span>{isPositive ? '+' : ''}{change.toFixed(2)}%</span>
              </div>
            )}
          </div>
        </div>

        {hasVolume && (
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>24h Volume</span>
              <span className="font-medium">{formatVolume(asset.volume24h as number)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetCard;
