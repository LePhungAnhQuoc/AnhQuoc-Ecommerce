"use client";

import { useEffect, useState } from "react";
import * as Utilities from "../../Utilities";
import InformationCard from "../../../components/InformationCard";
import SaleSummaryTable from "../../../components/SaleSummaryTable";
import AdminAccessRequired from "../../../components/AdminAccessRequired";
import { useAdminOrders } from "../../hooks/useAdminOrders";
import { OrderStatus } from "../../Enum";
import { useAuth } from '../../../context/AuthContext';

export default function SalesSummary({ initialPeriod = "30d" }) {
  const { user, isLoading: authLoading } = useAuth();
  const [period, setPeriod] = useState(initialPeriod);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { orders, isLoading: ordersLoading, error: ordersError, reloadOrders } = useAdminOrders();

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/sales-summary?period=${encodeURIComponent(period)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Failed to load sales summary");
        const orderSeries = await res.json();

        // Convert "30d" to 30
        let periodByDays = Utilities.convertStringToNumber(period);
        const currentRevenue = Utilities.calculateTotalRevenueByPeriod(orders, periodByDays);

        let startDate = Utilities.getDateDaysAgo(periodByDays * 2);
        let endDate = Utilities.getDateDaysAgo(periodByDays);
        const priorRevenue = Utilities.calculateTotalRevenueWithinDate(orders, startDate, endDate);

        const totalOrders = Utilities.getOrdersByPeriod(orders, periodByDays);
        const priorOrders = Utilities.getOrdersWithinDate(orders, startDate, endDate);

        const kpis = Utilities.buildSalesKpis({
          currentRevenue,
          currentOrders: totalOrders,
          previousRevenue: priorRevenue,
          previousOrders: priorOrders,
        });

        const data = {
          series: orderSeries.series,
          period,
          kpis,
        };

        if (!controller.signal.aborted) {
          setData(data);
        }
      } catch (err) {
        // Ignore abort errors triggered by fast filter switching
        if (err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSummary();
    return () => {
      controller.abort();
    };
  }, [period, orders]);

  const combinedError = error || ordersError;
  const isBusy = loading || ordersLoading;

  if (!user || user.email !== Utilities.ADMIN_EMAIL) {
    return <AdminAccessRequired />;
  }

  return (
    <section className="space-y-6 text-base">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Sales Summary</h2>
          <p className="text-base text-gray-500">Performance overview for paid orders</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reloadOrders}
            className="rounded-lg border px-3.5 py-2.5 text-sm font-medium hover:bg-gray-50"
          >
            Refresh orders
          </button>

          <select
            aria-label="Select time range"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-lg border px-4 py-2.5 text-base"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {combinedError && (
        <p className="rounded-lg bg-red-50 p-4 text-base text-red-700">{combinedError}</p>
      )}

      {isBusy ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-32 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-32 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-32 animate-pulse rounded-lg bg-gray-100" />
        </div>
      ) : !data?.kpis?.totalOrders ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-base text-gray-500">
          No completed sales found for this period.
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <InformationCard
              label="Total Revenue"
              value={Utilities.formatCurrency(data.kpis.totalRevenue)}
              hint={Utilities.formatDelta(data.kpis.revenueChangePct)}
            />
            <InformationCard
              label="Orders"
              value={data.kpis.totalOrders}
              hint={Utilities.formatDelta(data.kpis.ordersChangePct)}
            />
            <InformationCard
              label="Average Order Value"
              value={Utilities.formatCurrency(data.kpis.avgOrderValue)}
              hint={Utilities.formatDelta(data.kpis.aovChangePct)}
            />
          </div>
          <SaleSummaryTable items={data.series} />
        </>
      )}
    </section>
  );
}