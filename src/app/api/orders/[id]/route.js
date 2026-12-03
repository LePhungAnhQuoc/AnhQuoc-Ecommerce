import { NextResponse } from 'next/server';
import { validateEmail } from '../../../Utilities';
import { getOrderForCustomer } from '../../../../lib/orders';

export async function GET(request, { params }) {
  const { id } = await params;
  const email = new URL(request.url).searchParams.get('email');

  if (!id || !email || !validateEmail(email)) {
    return NextResponse.json(
      { success: false, error: 'A valid order ID and account email are required.' },
      { status: 400 }
    );
  }

  try {
    const order = await getOrderForCustomer(id, email);
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to load this order.' },
      { status: 500 }
    );
  }
}
