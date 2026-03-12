// features/reviews/api/reviews.api.ts

import {
    useQuery,
    useMutation,
    useQueryClient,
    type UseQueryOptions,
  } from "@tanstack/react-query";
import { CreateReviewDto, PaginatedReviewsResponse, RawReview, Review, UpdateReviewDto } from "../types";
import { useAuthStore } from "../store/auth-store";
import { SalonReview } from "./salons";
import { fetchApi } from "../api";
import { Length } from 'class-validator';


  // ─── Constants ───────────────────────────────────────────────
  const BASE_URL = "http://localhost:3000";

  export const reviewsKeys = {
    all: ["reviews"] as const,
    bySalon: (salonId: string) => ["reviews", "salon", salonId] as const,
    detail: (salonId: string, reviewId: string) =>
      ["reviews", "salon", salonId, reviewId] as const,
  };

  // ─── Helpers ─────────────────────────────────────────────────
  function mapRawToReview(raw: RawReview): Review {
    return {
      ...raw,
      createdAt: new Date(raw.createdAt),
      updatedAt: new Date(raw.updatedAt),
    };
  }


  // ─── Query: Get Reviews by Salon ──────────────────────────────
  interface GetReviewsParams {
    salonId: string;
    page?: number;
    limit?: number;
  }



  async function getSalonReviews({
    salonId,
    page = 1,
    limit = 20,
  }: GetReviewsParams): Promise<{
    data: SalonReview[];
    meta: PaginatedReviewsResponse["meta"];
  }> {
    const res = await fetchApi(`/api/v1/salons/${salonId}/reviews`);
    if (!res.ok) throw new Error("FETCH_SALON_REVIEWS_FAILED");
    const r = await res.json();
    return {
      data: r,
      meta: {
        total: r.length,
        page: page,
        limit: limit,
        totalPages: r.Length,
      }
    };
  }

  export function useSalonReviewsQuery(
    params: GetReviewsParams,
    options?: Omit<
      UseQueryOptions<{ data: Review[]; meta: PaginatedReviewsResponse["meta"] }>,
      "queryKey" | "queryFn"
    >,
  ) {
    return useQuery({
      queryKey: [...reviewsKeys.bySalon(params.salonId), params.page, params.limit],
      queryFn: () => getSalonReviews(params),
      enabled: !!params.salonId,
      staleTime: 1000 * 60 * 2, // 2 دقیقه
      ...options,
    });
  }

  // ─── Mutation: Create Review ──────────────────────────────────
  export function useCreateReviewMutation(salonId: string) {
    const queryClient = useQueryClient();
    const token = useAuthStore((s) => s.token);

    return useMutation({
      mutationFn: async (dto: CreateReviewDto) => {
        const res = await fetchApi(`/api/v1/salons/${salonId}/reviews`,{
            token,
            method: "POST",
            body: JSON.stringify(dto),
        });
        if (!res.ok) throw new Error("FETCH_SALON_REVIEWS_FAILED");
        return res.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: reviewsKeys.bySalon(salonId),
        });
      },
    });
  }

  // ─── Mutation: Update Review ──────────────────────────────────
  export function useUpdateReviewMutation(salonId: string) {
    const queryClient = useQueryClient();
    const token = useAuthStore((s) => s.token);

    return useMutation({
      mutationFn: ({
        reviewId,
        dto,
      }: {
        reviewId: string;
        dto: UpdateReviewDto;
      }) =>
        fetchApi(`/api/v1/salons/${salonId}/reviews/${reviewId}`,{
            token,
            method: "PATCH",
            body: JSON.stringify(dto),
        }),
      // Optimistic update
      onMutate: async ({ reviewId, dto }) => {
        await queryClient.cancelQueries({
          queryKey: reviewsKeys.bySalon(salonId),
        });

        const previous = queryClient.getQueryData(reviewsKeys.bySalon(salonId));

        queryClient.setQueryData(
          reviewsKeys.bySalon(salonId),
          (old: { data: Review[]; meta: PaginatedReviewsResponse["meta"] } | undefined) => {
            if (!old) return old;
            return {
              ...old,
              data: old.data.map((r) =>
                r.id === reviewId ? { ...r, ...dto, updatedAt: new Date() } : r,
              ),
            };
          },
        );

        return { previous };
      },

      onError: (_err, _vars, ctx) => {
        if (ctx?.previous) {
          queryClient.setQueryData(reviewsKeys.bySalon(salonId), ctx.previous);
        }
      },

      onSettled: () => {
        queryClient.invalidateQueries({
          queryKey: reviewsKeys.bySalon(salonId),
        });
      },
    });
  }

  // ─── Mutation: Delete Review ──────────────────────────────────
  export function useDeleteReviewMutation(salonId: string) {
    const queryClient = useQueryClient();
    const token = useAuthStore((s) => s.token);

    return useMutation({
      mutationFn: (reviewId: string) =>
        fetchApi(
          `/api/v1/salons/${salonId}/reviews/${reviewId}`,
          { method: "DELETE", token },
        ),

      // Optimistic update
      onMutate: async (reviewId) => {
        await queryClient.cancelQueries({
          queryKey: reviewsKeys.bySalon(salonId),
        });

        const previous = queryClient.getQueryData(reviewsKeys.bySalon(salonId));

        queryClient.setQueryData(
          reviewsKeys.bySalon(salonId),
          (old: { data: Review[]; meta: PaginatedReviewsResponse["meta"] } | undefined) => {
            if (!old) return old;
            return {
              ...old,
              data: old.data.filter((r) => r.id !== reviewId),
              meta: { ...old.meta, total: old.meta.total - 1 },
            };
          },
        );

        return { previous };
      },

      onError: (_err, _vars, ctx) => {
        if (ctx?.previous) {
          queryClient.setQueryData(reviewsKeys.bySalon(salonId), ctx.previous);
        }
      },

      onSettled: () => {
        queryClient.invalidateQueries({
          queryKey: reviewsKeys.bySalon(salonId),
        });
      },
    });
  }
