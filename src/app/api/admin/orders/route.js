import { NextResponse } from 'next/server';
import { OrderStatus } from '../../../Enum';
import { hasAdminSession } from '../../../../lib/admin-auth';
import { getOrders, updateOrderStatus } from '../../../../lib/orders';

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: 'Admin access required.' },
    { status: 401 }
  );
}

export async function GET() {
  if (!(await hasAdminSession())) return unauthorizedResponse();

  try {
    return NextResponse.json({ success: true, orders: await getOrders() });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to load orders.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  if (!(await hasAdminSession())) return unauthorizedResponse();

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request body.' },
      { status: 400 }
    );
  }

  if (
    typeof body?.id !== 'string'
    || !Object.values(OrderStatus).includes(body.status)
  ) {
    return NextResponse.json(
      { success: false, error: 'A valid order ID and status are required.' },
      { status: 400 }
    );
  }

  try {
    const order = await updateOrderStatus(body.id, body.status);
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to update order status.' },
      { status: 500 }
    );
  }
}
