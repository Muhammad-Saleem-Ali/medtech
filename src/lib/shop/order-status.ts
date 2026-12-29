export const orderStatuses = [
  { value: "ON_HOLD", label: "On hold" },
  { value: "PAYMENT_RECEIVED", label: "Payment received" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

export type OrderStatus = (typeof orderStatuses)[number]["value"];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return orderStatuses.some((status) => status.value === value);
}

export function orderStatusLabel(status: OrderStatus) {
  return orderStatuses.find((option) => option.value === status)?.label ?? "On hold";
}

export function orderStatusMessage(status: OrderStatus) {
  switch (status) {
    case "ON_HOLD": return "Your order is on hold while we wait for your bank transfer.";
    case "PAYMENT_RECEIVED": return "Your bank transfer has been received.";
    case "PROCESSING": return "Your order is being prepared.";
    case "SHIPPED": return "Your order has shipped.";
    case "COMPLETED": return "Your order is complete.";
    case "CANCELLED": return "This order has been cancelled.";
  }
}
