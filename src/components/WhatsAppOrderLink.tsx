"use client";
import { trackBookPurchaseClick } from "@/lib/analyticsClient";

const ORDER_PHONE = "923316663291";

export function WhatsAppOrderLink({ title, price, className, children }: { title: string; price: number; className?: string; children: React.ReactNode }) {
  const message = `Assalam-o-Alaikum, mujhe "${title}" order karni hai (PKR ${price.toLocaleString()}).`;
  const href = `https://wa.me/${ORDER_PHONE}?text=${encodeURIComponent(message)}`;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className} onClick={() => trackBookPurchaseClick({ title })}>
      {children}
    </a>
  );
}
