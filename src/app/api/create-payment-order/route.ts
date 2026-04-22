import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
    const { plan } = await request.json();

    // Define plan prices (in paisa - 1 INR = 100 paisa)
    const plans = {
      'ai-basic': {
        amount: 900, // ₹9 in paisa
        name: 'AI Basic Plan',
      },
      'ai-pro': {
        amount: 1900, // ₹19 in paisa
        name: 'AI Pro Plan',
      },
    };

    const selectedPlan = plans[plan as keyof typeof plans];
    if (!selectedPlan) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const options = {
      amount: selectedPlan.amount,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        plan: selectedPlan.name,
      },
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Payment order creation failed:', error);
    return NextResponse.json({ error: 'Failed to create payment order' }, { status: 500 });
  }
}