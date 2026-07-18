import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../apiclient";

export interface AnalyticsMetricDetail {
  value: string | number;
  trend: number;
  description: string;
}

export interface AnalyticsOverview {
  metrics: {
    sales: AnalyticsMetricDetail;
    orders: AnalyticsMetricDetail;
    rating: AnalyticsMetricDetail;
    delivery: AnalyticsMetricDetail;
    cancellation: AnalyticsMetricDetail;
    responseTime: AnalyticsMetricDetail;
  };
  ratingBreakdown: {
    stars: number;
    count: number;
    percentage: number;
  }[];
  totalReviews: number;
}

export interface PerformanceChartItem {
  month: string;
  orders: number;
  returns: number;
}

export interface ProductAnalyticsItem {
  id: string;
  name: string;
  image: string;
  price: string | number;
  views: number;
  addToCarts: number;
  purchases: number;
  revenue: number | string;
}

export const adminAnalyticsKeys = {
  all: ["adminAnalytics"] as const,
  overview: (params?: Record<string, any>) => [...adminAnalyticsKeys.all, "overview", params] as const,
  performance: (params?: Record<string, any>) => [...adminAnalyticsKeys.all, "performance", params] as const,
  products: (params?: Record<string, any>) => [...adminAnalyticsKeys.all, "products", params] as const,
};

export const useAdminAnalyticsOverviewQuery = (params?: { range?: string; startDate?: string; endDate?: string }) => {
  return useQuery<AnalyticsOverview>({
    queryKey: adminAnalyticsKeys.overview(params),
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: AnalyticsOverview }>("/admin/analytics/overview", {
        params,
      });
      return response.data.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const useAdminPerformanceChartQuery = (params?: { range?: string; startDate?: string; endDate?: string }) => {
  return useQuery<PerformanceChartItem[]>({
    queryKey: adminAnalyticsKeys.performance(params),
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: PerformanceChartItem[] }>("/admin/analytics/performance", {
        params,
      });
      return response.data.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const useAdminProductAnalyticsQuery = (params?: { limit?: number; sortBy?: string }) => {
  return useQuery<ProductAnalyticsItem[]>({
    queryKey: adminAnalyticsKeys.products(params),
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: ProductAnalyticsItem[] }>("/admin/analytics/products", {
        params,
      });
      return response.data.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export interface PaymentsOverview {
  stats: {
    label: string;
    value: string;
    change: number | null;
  }[];
  earningsData: {
    month: string;
    earnings: number;
  }[];
}

export interface PaymentTransaction {
  id: string;
  type: "credit" | "debit";
  description: string;
  amount: number;
  date: string;
  status: "completed" | "processing" | "pending" | "failed";
}

export const adminPaymentsKeys = {
  all: ["adminPayments"] as const,
  overview: () => [...adminPaymentsKeys.all, "overview"] as const,
  transactions: (params?: Record<string, any>) => [...adminPaymentsKeys.all, "transactions", params] as const,
};

export const useAdminPaymentsOverviewQuery = () => {
  return useQuery<PaymentsOverview>({
    queryKey: adminPaymentsKeys.overview(),
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: PaymentsOverview }>("/admin/payments/overview");
      return response.data.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const useAdminTransactionsQuery = (params?: { limit?: number }) => {
  return useQuery<PaymentTransaction[]>({
    queryKey: adminPaymentsKeys.transactions(params),
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: PaymentTransaction[] }>("/admin/payments/transactions", {
        params,
      });
      return response.data.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export interface PickupAddress {
  id: string;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isPrimary: boolean;
}

export interface WebConfig {
  id: string;
  storeName: string;
  businessEmail: string;
  phoneNumber: string;
  website: string | null;
  storeDescription: string | null;
  logo: string | null;

  bankName: string | null;
  accountHolderName: string | null;
  accountNumber: string | null;
  routingNumber: string | null;

  gstNumber: string | null;
  panNumber: string | null;
  registeredBusinessName: string | null;

  pickupAddresses: PickupAddress[] | null;

  createdAt: string;
  updatedAt: string;
}

export const adminSettingsKeys = {
  all: ["adminSettings"] as const,
};

export const useAdminSettingsQuery = () => {
  return useQuery<WebConfig>({
    queryKey: adminSettingsKeys.all,
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: WebConfig }>("/admin/settings");
      return response.data.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const useUpdateAdminSettingsMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: FormData | Partial<WebConfig>) => {
      const response = await apiClient.put<{ success: boolean; data: WebConfig }>("/admin/settings", payload);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminSettingsKeys.all });
    },
  });
};
