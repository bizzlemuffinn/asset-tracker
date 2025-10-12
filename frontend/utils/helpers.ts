export const formatCurrency = (value: number, decimals: number = 2): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  };
  
  export const formatPercentage = (value: number, decimals: number = 2): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
  };
  
  export const formatLargeNumber = (value: number): string => {
    if (value >= 1_000_000_000) {
      return `${(value / 1_000_000_000).toFixed(2)}B`;
    }
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(2)}M`;
    }
    if (value >= 1_000) {
      return `${(value / 1_000).toFixed(2)}K`;
    }
    return value.toFixed(2);
  };
  
  export const debounce = <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: ReturnType<typeof setTimeout>;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };
  
  export const isValidSymbol = (symbol: string): boolean => {
    return /^[A-Z0-9]{1,10}$/.test(symbol);
  };
  
  
  export const isValidPrice = (price: number): boolean => {
    return price > 0 && Number.isFinite(price);
  };
  
  export const generateMockPriceChange = (): { change: number; percent: number } => {
    const change = (Math.random() - 0.5) * 1000;
    const percent = (Math.random() - 0.5) * 20;
    return { change, percent };
  };
  
  export type SortCriteria = 'name' | 'symbol' | 'price' | 'priceChange';
  
  export const sortAssets = <T extends { name: string; symbol: string; currentPrice: number }>(
    assets: T[],
    criteria: SortCriteria,
    ascending: boolean = true
  ): T[] => {
    const sorted = [...assets].sort((a, b) => {
      switch (criteria) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'symbol':
          return a.symbol.localeCompare(b.symbol);
        case 'price':
          return a.currentPrice - b.currentPrice;
        default:
          return 0;
      }
    });
  
    return ascending ? sorted : sorted.reverse();
  };
  
  export const filterAssets = <T extends { name: string; symbol: string }>(
    assets: T[],
    searchTerm: string
  ): T[] => {
    if (!searchTerm.trim()) return assets;
    
    const term = searchTerm.toLowerCase();
    return assets.filter(
      (asset) =>
        asset.name.toLowerCase().includes(term) ||
        asset.symbol.toLowerCase().includes(term)
    );
  };
  
  export const calculateTotalValue = (
    assets: { currentPrice: number; quantity?: number }[]
  ): number => {
    return assets.reduce((total, asset) => {
      const quantity = asset.quantity || 1;
      return total + asset.currentPrice * quantity;
    }, 0);
  };
  