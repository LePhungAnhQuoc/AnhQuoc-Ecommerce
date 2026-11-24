import { NextResponse } from 'next/server';
import { validateEmail } from '../../Utilities';
import { getOrdersForCustomer } from '../../../lib/orders';
import { getFieldValueOfAURL } from '../../Utilities';

export async function GET(request) {
  const email = getFieldValueOfAURL(request, 'email');
  if (!email || !validateEmail(email)) {
    return NextResponse.json(
      { success: false, error: 'A valid account email is required.' },
      { status: 400 }
    );
  }

  try {
    return NextResponse.json({
      success: true,
      orders: await getOrdersForCustomer(email),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to load orders.' },
      { status: 500 }
    );
  }
}
