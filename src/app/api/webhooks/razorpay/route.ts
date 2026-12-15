import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/server/razorpay";
import {
  markOrderPaid,
  markOrderPaymentFailed,
} from "@/server/services/checkout-service";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    const payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = payload.event;
    const paymentEntity = payload.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id;
    const razorpayPaymentId = paymentEntity?.id;

    if (!razorpayOrderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (event === "payment.captured" && razorpayPaymentId) {
      await markOrderPaid({
        razorpayOrderId,
        razorpayPaymentId,
        rawWebhook: payload as object,
      });
    } else if (event === "payment.failed") {
      await markOrderPaymentFailed({
        razorpayOrderId,
        razorpayPaymentId,
        rawWebhook: payload as object,
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
