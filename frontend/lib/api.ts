
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api';

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  currentPrice: number;
  change24h?: number | null;
  volume24h?: number | null;
  isFavorite: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAssetDto {
  name: string;
  symbol: string;
  currentPrice: number;
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text();
    throw new ApiError(
      response.status,
      errorText || `HTTP error! status: ${response.status}`
    );
  }
  return response.json();
}

type ApiResponse<T> = { success: boolean; data: T; message?: string };

export const api = {
  async getAssets(): Promise<Asset[]> {
    const response = await fetch(`${API_BASE_URL}/assets`);
    const body = await handleResponse<ApiResponse<Asset[]>>(response);
    return body.data ?? [];
  },

  async getFavorites(): Promise<Asset[]> {
    const response = await fetch(`${API_BASE_URL}/favorites`);
    const body = await handleResponse<ApiResponse<Asset[]>>(response);
    return body.data ?? [];
  },

  async createAsset(data: CreateAssetDto): Promise<Asset> {
    const response = await fetch(`${API_BASE_URL}/assets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const body = await handleResponse<ApiResponse<Asset>>(response);
    return body.data as Asset;
  },

  async toggleFavorite(id: string, isFavorite: boolean): Promise<Asset> {
    const response = await fetch(`${API_BASE_URL}/assets/${id}/favorite`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isFavorite }),
    });
    const body = await handleResponse<ApiResponse<Asset>>(response);
    return body.data as Asset;
  },

  async refreshAssetPrice(id: string): Promise<Asset> {
    const response = await fetch(`${API_BASE_URL}/assets/${id}/price`, {
      method: 'PATCH',
    });
    const body = await handleResponse<ApiResponse<Asset>>(response);
    return body.data as Asset;
  },

  async deleteAsset(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/assets/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new ApiError(response.status, 'Failed to delete asset');
    }
  },
};