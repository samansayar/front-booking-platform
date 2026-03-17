import { onboardingData } from "./onboarding-data";

export type UserType = "customer" | "salon_owner" | "exploring" | null;

export function getVisibleSteps(userType: UserType) {
  return onboardingData.steps.filter((step) => {
    if (!step.show_if) return true;
    if (!userType) return false;
    return step.show_if.user_type.includes(userType);
  });
}
