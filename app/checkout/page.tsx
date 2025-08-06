"use client";
import StripeCheckoutForm from "@/components/StripeCheckoutForm";

export default function CheckoutPage() {
  // Example: $49.99 (4999 cents)
  const amount = 4999;
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="w-full max-w-lg mx-auto mt-12">
        <h1 className="text-4xl font-bold text-center text-blue-700 mb-2">Stripe Checkout</h1>
        <p className="text-center text-gray-600 mb-8">Secure payment powered by Stripe</p>
        <StripeCheckoutForm amount={amount} />
      </div>
    </div>
  );
}
