import { createBooking } from "@/lib/booking-db";
import {
  buildBookingEmail,
  parseBookingPayload,
} from "@/lib/booking-inquiry";
import { buildBookingReceivedCustomerEmail } from "@/lib/booking-status-email";
import { sendEmail } from "@/lib/send-email";
import { business } from "@/lib/site";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = parseBookingPayload(body);

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid form data." },
        { status: 400 },
      );
    }

    const booking = await createBooking(payload);

    try {
      const adminEmail = buildBookingEmail(payload);
      const to = process.env.CONTACT_TO_EMAIL?.trim() || business.email;
      await sendEmail({
        to,
        replyTo: payload.email,
        subject: adminEmail.subject,
        text: adminEmail.text,
        html: adminEmail.html,
      });

      const customerEmail = buildBookingReceivedCustomerEmail(booking);
      await sendEmail({
        to: booking.email,
        replyTo: business.email,
        subject: customerEmail.subject,
        text: customerEmail.text,
        html: customerEmail.html,
      });
    } catch (emailError) {
      console.error("Booking email error:", emailError);
    }

    return NextResponse.json({ ok: true, id: booking.id });
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Failed to submit booking." },
      { status: 500 },
    );
  }
}
