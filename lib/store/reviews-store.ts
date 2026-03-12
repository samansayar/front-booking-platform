// features/reviews/store/use-reviews-store.ts

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Review, ReviewsFilters } from "../types/reviews.types";

interface ReviewsState {
  // ─── Filters ─────────────────────────────────────────────
  filters: ReviewsFilters;

  // ─── Modal & Dialog State ─────────────────────────────────
  isCreateModalOpen: boolean;
  isDeleteDialogOpen: boolean;
  isEditModalOpen: boolean;
  selectedReview: Review | null;

  // ─── Actions: Filters ─────────────────────────────────────
  setSelectedSalonId: (salonId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setRatingFilter: (rating: number | null) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;

  // ─── Actions: Modals ──────────────────────────────────────
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openDeleteDialog: (review: Review) => void;
  closeDeleteDialog: () => void;
  openEditModal: (review: Review) => void;
  closeEditModal: () => void;
  clearSelectedReview: () => void;
}

const DEFAULT_FILTERS: ReviewsFilters = {
  selectedSalonId: null,
  searchQuery: "",
  ratingFilter: null,
  page: 1,
  limit: 20,
};

export const useReviewsStore = create<ReviewsState>()(
  devtools(
    (set) => ({
      // ─── Initial State ──────────────────────────────────────
      filters: DEFAULT_FILTERS,
      isCreateModalOpen: false,
      isDeleteDialogOpen: false,
      isEditModalOpen: false,
      selectedReview: null,

      // ─── Filter Actions ──────────────────────────────────────
      setSelectedSalonId: (salonId) =>
        set(
          (state) => ({
            filters: { ...state.filters, selectedSalonId: salonId, page: 1 },
          }),
          false,
          "reviews/setSelectedSalonId",
        ),

      setSearchQuery: (query) =>
        set(
          (state) => ({
            filters: { ...state.filters, searchQuery: query, page: 1 },
          }),
          false,
          "reviews/setSearchQuery",
        ),

      setRatingFilter: (rating) =>
        set(
          (state) => ({
            filters: { ...state.filters, ratingFilter: rating, page: 1 },
          }),
          false,
          "reviews/setRatingFilter",
        ),

      setPage: (page) =>
        set(
          (state) => ({
            filters: { ...state.filters, page },
          }),
          false,
          "reviews/setPage",
        ),

      resetFilters: () =>
        set(
          { filters: DEFAULT_FILTERS },
          false,
          "reviews/resetFilters",
        ),

      // ─── Modal Actions ───────────────────────────────────────
      openCreateModal: () =>
        set({ isCreateModalOpen: true }, false, "reviews/openCreateModal"),

      closeCreateModal: () =>
        set({ isCreateModalOpen: false }, false, "reviews/closeCreateModal"),

      openDeleteDialog: (review) =>
        set(
          { isDeleteDialogOpen: true, selectedReview: review },
          false,
          "reviews/openDeleteDialog",
        ),

      closeDeleteDialog: () =>
        set(
          { isDeleteDialogOpen: false, selectedReview: null },
          false,
          "reviews/closeDeleteDialog",
        ),

      openEditModal: (review) =>
        set(
          { isEditModalOpen: true, selectedReview: review },
          false,
          "reviews/openEditModal",
        ),

      closeEditModal: () =>
        set(
          { isEditModalOpen: false, selectedReview: null },
          false,
          "reviews/closeEditModal",
        ),

      clearSelectedReview: () =>
        set({ selectedReview: null }, false, "reviews/clearSelectedReview"),
    }),
    { name: "ReviewsStore" },
  ),
);
