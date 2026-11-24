import { NextResponse } from 'next/server';
import { createOrder, OrderValidationError } from '../../../lib/orders';

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid request body.' },
        { status: 400 }
      );
    }
    const order = await createOrder(body);
    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Something went wrong while placing your order.' },
      { status: error instanceof OrderValidationError || error instanceof SyntaxError ? 400 : 500 }
    );
  }
}
