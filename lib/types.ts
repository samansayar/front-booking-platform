// features/reviews/types/reviews.types.ts

import { onboardingData } from "./onboarding-data";

export interface RawReview {
    id: string;
    userId: string;
    salonId: string;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
    user?: {
      id: string;
      name: string;
      avatar?: string;
    };
  }

  export interface Review {
    id: string;
    userId: string;
    salonId: string;
    rate: number;
    comment: string;
    createdAt: Date;
    updatedAt: Date;
    user?: {
      id: string;
      mobile: string;
      avatar?: string;
    };
  }

  export interface CreateReviewDto {
    rate: number;
    comment: string;
  }

  export interface UpdateReviewDto {
    rate?: number;
    comment?: string;
  }

  export interface ReviewsFilters {
    selectedSalonId: string | null;
    searchQuery: string;
    ratingFilter: number | null;
    page: number;
    limit: number;
  }

  export interface ReviewsModalState {
    isCreateModalOpen: boolean;
    isDeleteDialogOpen: boolean;
    selectedReview: Review | null;
  }

  export interface PaginatedReviewsResponse {
    data: RawReview[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }


  // features/subscriptions/types/subscriptions.types.ts

export type SubscriptionStatus = "active" | "expired" | "cancelled" | "pending";
export type BillingCycle = "monthly" | "yearly" | "quarterly";

export interface RawSubscription {
  id: number;
  salon_id: number;
  plan_id: number;
  status: SubscriptionStatus;
  billing_cycle: BillingCycle;
  starts_at: string;
  ends_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  plan?: RawPlan;
}

export interface RawPlan {
  id: number;
  name: string;
  price: number;
  features: string[];
  max_staff: number;
  max_services: number;
}

export interface Subscription {
  id: number;
  salonId: number;
  planId: number;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  startsAt: Date;
  endsAt: Date | null;
  cancelledAt: Date | null;
  plan?: Plan;
}

export interface Plan {
  id: number;
  name: string;
  price: number;
  features: string[];
  maxStaff: number;
  maxServices: number;
}

export interface CreateSubscriptionPayload {
  salon_id: number;
  plan_id: number;
  billing_cycle: BillingCycle;
}

export interface UpdateSubscriptionPayload {
  plan_id?: number;
  billing_cycle?: BillingCycle;
  status?: SubscriptionStatus;
}

export interface SubscriptionsListResponse {
  data: RawSubscription[];
  meta?: {
    total: number;
    page: number;
    per_page: number;
    last_page: number;
  };
}

export type OnboardingStep = (typeof onboardingData.steps)[number];

export type StepId = OnboardingStep["id"];

export type StepType = OnboardingStep["type"];

/*
  تعیین نوع جواب هر step بر اساس type
  single_select → string | null
  multi_select → string[]
*/
export type AnswerValue<T extends StepType> =
  T extends "multi_select" ? string[] : string | null;

/*
  ساخت type کامل answers از steps
*/
export type OnboardingAnswers = {
  [K in StepId]?: string | string[] | null;
};

// types/notification.ts
export interface Notification {
    id: string
    title: string
    body: string
    isRead: boolean
    createdAt: string
    type: NotificationType
    // داده اضافه برای انواع مختلف
    metadata?: {
      invitationId?: string
      salonId?: string
      salonName?: string
    }
  }

export interface NotificationsResponse {
    data: Notification[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

// types/salon.types.ts
export interface Salon {
    id: string;
    username?: string;
    name: string;
    description?: string;
    profileImageUrl?: string;
    bannerImageUrl?: string;
    phone?: string;
    address?: string;
    city?: string;
    lat?: number;
    lng?: number;
    isActive: boolean;
    averageRating: number;
    reviewCount: number;
    services: Service[];
    workingDays: WorkingDay[];
    priceRange: 'budget' | 'moderate' | 'premium';
    distance?: number;
    isOpen?: boolean;
  }

  export interface Service {
    id: string;
    name: string;
    description?: string;
    durationMinutes: number;
    price: number;
    isActive: boolean;
  }

  export interface WorkingDay {
    id: string;
    dayOfWeek: number;
    workingHours: WorkingHour[];
  }

  export interface WorkingHour {
    startTime: string;
    endTime: string;
  }

  export interface ExploreFilters {
    searchQuery: string;
    city?: string;
    priceRange?: string[];
    rating?: number;
    services?: string[];
    sortBy: 'popular' | 'nearest' | 'rating' | 'price';
    isOpenNow?: boolean;
  }


  // src/types/staff.types.ts

export enum InvitationStatus {
    PENDING = 'PENDING',
    ACCEPTED = 'ACCEPTED',
    REJECTED = 'REJECTED',
  }

  export enum StaffPermission {
    MANAGE_APPOINTMENTS = 'MANAGE_APPOINTMENTS',
    MANAGE_SERVICES = 'MANAGE_SERVICES',
    MANAGE_STAFF = 'MANAGE_STAFF',
    VIEW_REPORTS = 'VIEW_REPORTS',
    MANAGE_CUSTOMERS = 'MANAGE_CUSTOMERS',
  }

  export interface InviteStaffDto {
    mobile: string
    title: string
    salonId: string
    permissions?: StaffPermission[]
  }

  export interface RespondInvitationDto {
    status: InvitationStatus.ACCEPTED | InvitationStatus.REJECTED
  }

  export interface UpdatePermissionsDto {
    permissions: StaffPermission[]
  }

  export interface StaffInvitation {
    id: string
    salonId: string
    salonName: string
    salonImage?: string
    invitedBy: string
    status: InvitationStatus
    createdAt: string
    updatedAt: string
  }

  export interface StaffMember {
    id: string
    userId: string
    salonId: string
    fullName: string
    mobile: string
    avatar?: string
    permissions: StaffPermission[]
    joinedAt: string
  }

  export enum NotificationType {
    GENERAL = 'GENERAL',
    STAFF_INVITATION = 'STAFF_INVITATION',
    APPOINTMENT = 'APPOINTMENT',
    SYSTEM = 'SYSTEM',
  }
