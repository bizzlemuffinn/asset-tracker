import { useState } from "react";
import { useRouter } from "next/router";
import { ArrowLeft, Plus } from "lucide-react";
import { api } from "@/lib/api";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

const AddAsset = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    currentPrice: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter an asset name.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.symbol.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a symbol.",
        variant: "destructive",
      });
      return;
    }

    const price = parseFloat(formData.currentPrice);
    if (isNaN(price) || price <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid price greater than 0.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await api.createAsset({
        name: formData.name.trim(),
        symbol: formData.symbol.trim().toUpperCase(),
        currentPrice: price,
      });

      toast({
        title: "Success!",
        description: "Asset has been added successfully.",
      });

      setFormData({ name: "", symbol: "", currentPrice: "" });
      setTimeout(() => router.push("/"), 1000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add asset. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to create asset:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="bg-card rounded-xl border border-border shadow-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
              Add New Asset
            </h1>
            <p className="text-muted-foreground">
              Fill in the details to add a new asset to your portfolio
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Asset Name</Label>
              <Input
                id="name"
                placeholder="e.g., Bitcoin, Apple Inc."
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                disabled={loading}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                placeholder="e.g., BTC, AAPL"
                value={formData.symbol}
                onChange={(e) =>
                  setFormData({ ...formData, symbol: e.target.value.toUpperCase() })
                }
                disabled={loading}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Current Price ($)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g., 45000.00"
                value={formData.currentPrice}
                onChange={(e) =>
                  setFormData({ ...formData, currentPrice: e.target.value })
                }
                disabled={loading}
                className="h-12"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 h-12 gap-2"
              >
                <Plus className="h-5 w-5" />
                {loading ? "Adding..." : "Add Asset"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/")}
                disabled={loading}
                className="h-12"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default AddAsset;
