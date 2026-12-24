import { useStartPayment } from '@/features/checkout/hooks/use-payment';
import { useRouter } from 'next/navigation';

/** Goes straight to Stripe. The payment page is used for the demo card, or when Stripe did not open. */
export const usePay = () => {
  const router = useRouter();
  const start = useStartPayment();
  return {
    pay: (paymentId: string) =>
      start.mutate(paymentId, {
        onSuccess: ({ url }) => {
          if (url) window.location.assign(url);
          else router.push(`/pay/${paymentId}`);
        },
        onError: () => router.push(`/pay/${paymentId}`)
      }),
    paying: start.isPending || start.isSuccess
  };
};
