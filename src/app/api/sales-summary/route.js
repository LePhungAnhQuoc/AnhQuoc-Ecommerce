import { NextResponse } from "next/server";
import { db } from "../../../prisma/db";
import * as Utilities from "../../Utilities"
import { OrderStatus } from "../../Enum";
import { getDeliveredOrdersInRange } from "../../../lib/queries/orders";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "30d";
    const days = Utilities.convertStringToNumber(period) ?? 30;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    // Query matching orders via db.orm.public.Order
    const orders = await getDeliveredOrdersInRange({ startDate, endDate });

    if (orders == null) {
      throw new Error('Can not load order data');
    }
    
    console.log(orders);

    // Group by local YYYY-MM-DD date into { date, revenue, orders }
    const seriesMap = new Map();

    for (const order of orders) {
      const key = Utilities.formatDate(order.createdAt);
      const current = seriesMap.get(key) ?? {
        date: key,
        revenue: 0,
        orders: 0,
      };

      current.revenue += Number(order.total ?? 0);
      current.orders += 1;
      seriesMap.set(key, current);
    }

    const series = Array.from(seriesMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    return NextResponse.json({ series });
  } catch (error) {
    console.error("Error building sales summary series:", error);
    return NextResponse.json(
      { error: "Failed to load sales summary" },
      { status: 500 }
    );
  }
}