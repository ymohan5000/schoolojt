"use client";
import { useState } from "react";

import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);


function StripeForm({ amount, onSuccess }: { amount: number; onSuccess?: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Payment failed");
      if (!stripe || !elements) throw new Error("Stripe not loaded");
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("Card element not found");
      const { error: paymentError, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });
      if (paymentError) throw new Error(paymentError.message);
      if (paymentIntent && paymentIntent.status === "succeeded") {
        setSuccess(true);
        if (onSuccess) onSuccess();
      } else {
        throw new Error("Payment failed");
      }
    } catch (err: any) {
      setError(err.message || "Payment error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md mt-8">
      <h2 className="text-2xl font-bold mb-4 text-center">Checkout</h2>
      <div className="mb-4">
        <label className="block text-gray-700 font-medium mb-2">Amount</label>
        <input
          type="text"
          value={`$${(amount / 100).toFixed(2)}`}
          readOnly
          className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 text-gray-700"
        />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700 font-medium mb-2">Card Details</label>
        <div className="border border-gray-300 rounded-md px-3 py-2 bg-white">
          <CardElement options={{ style: { base: { fontSize: '16px', color: '#32325d' } } }} />
        </div>
      </div>
      {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}
      {success && <div className="mb-4 text-green-600 text-sm">Payment successful!</div>}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        {loading ? "Processing..." : "Pay with Stripe"}
      </button>
    </form>
  );
}

export default function StripeCheckoutForm({ amount, onSuccess }: { amount: number; onSuccess?: () => void }) {
  return (
    <Elements stripe={stripePromise}>
      <StripeForm amount={amount} onSuccess={onSuccess} />
    </Elements>
  );
}
