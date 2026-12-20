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

export const STATUS_BADGE_STYLES = {
  REQUESTED: "bg-muted text-muted-foreground border border-border",
  APPROVED: "bg-accent text-accent-foreground border border-primary/30",
  REJECTED: "bg-destructive/15 text-destructive border border-destructive/30",
  SCHEDULED: "bg-accent text-primary border border-primary/30",
  COLLECTED:
    "bg-success-container text-on-success-container border border-success/30",
  AWAITING_PAYMENT:
    "bg-warning-container text-on-warning-container border border-warning/30",
  PAID: "bg-success-container text-on-success-container border border-success/30",
  COMPLETED:
    "bg-success-container text-on-success-container border border-success/30",
  CANCELLED: "bg-destructive/15 text-destructive border border-destructive/30",
  UNPAID:
    "bg-warning-container text-on-warning-container border border-warning/30",
  PENDING:
    "bg-warning-container text-on-warning-container border border-warning/30",
  FAILED: "bg-destructive/15 text-destructive border border-destructive/30",
};
