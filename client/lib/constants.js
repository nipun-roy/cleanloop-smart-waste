export const ROLES = {
  ADMIN: "ADMIN",
  OPERATOR: "OPERATOR",
  CUSTOMER: "CUSTOMER",
};

export function getDashboardPath(role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin/dashboard";
    case ROLES.OPERATOR:
      return "/operator/dashboard";
    case ROLES.CUSTOMER:
    default:
      return "/dashboard";
  }
}

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"];
