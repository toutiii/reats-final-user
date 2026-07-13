import { baseApi } from "./baseApi";
import type {
  ApiResponse,
  CustomerProfileResponse,
  CustomerUpdateRequest,
} from "./types";

export const customerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomerProfile: builder.query<ApiResponse<CustomerProfileResponse>, number>({
      query: (customerId) => ({
        url: `/customers/${customerId}/`,
        method: "GET",
      }),
      providesTags: ["Customer"],
    }),

    updateCustomerProfile: builder.mutation<ApiResponse<CustomerProfileResponse>, CustomerUpdateRequest>({
      query: ({ customerId, ...body }) => ({
        url: `/customers/${customerId}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Customer"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCustomerProfileQuery,
  useLazyGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
} = customerApi;
