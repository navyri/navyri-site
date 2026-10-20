export const commissionTypeValues = [
    "Static emotes",
    "Animated emotes",
    "Normal badges",
    "Pixel badges",
    "Normal profile picture / icon",
    "Pixel profile picture / icon",
    "Normal PNGTuber",
    "Pixel PNGTuber",
    "YCH emotes",
    "Banner",
    "Stream overlay",
    "Stream panel",
    "Stream alert",
    "Character illustration",
    "Chibi illustration",
    "Custom request",
    "Other",
] as const;

export const replyMethodValues = [
    "Email",
    "Discord",
    "X (Twitter)",
    "Instagram",
    "TikTok",
    "Ko-fi",
    "VGen",
    "Other",
] as const;

export const budgetRangeValues = [
    "I’m not sure yet",
    "Under $15 USD",
    "$15–$30 USD",
    "$30–$50 USD",
    "$50–$75 USD",
    "$75–$100 USD",
    "$100+ USD",
    "Custom budget",
] as const;

export const deadlineOptionValues = [
    "I don’t have a deadline in mind",
    "Within 1 week",
    "Within 2 weeks",
    "Within 1 month",
    "More than 1 month from now",
    "I have a specific date",
] as const;

export type CommissionType = (typeof commissionTypeValues)[number];
export type ReplyMethod = (typeof replyMethodValues)[number];
export type BudgetRange = (typeof budgetRangeValues)[number];
export type DeadlineOption = (typeof deadlineOptionValues)[number];
