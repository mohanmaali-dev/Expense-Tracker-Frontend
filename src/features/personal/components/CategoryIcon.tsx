import {
  Car,
  Circle,
  GraduationCap,
  HeartPulse,
  House,
  Popcorn,
  ReceiptText,
  ShoppingBag,
  Utensils,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  house: House,
  "shopping-bag": ShoppingBag,
  receipt: ReceiptText,
  "heart-pulse": HeartPulse,
  popcorn: Popcorn,
  book: GraduationCap,
  circle: Circle,
};

export function CategoryIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && icons[name]) || WalletCards;
  return <Icon className={className ?? "size-5"} aria-hidden="true" />;
}
