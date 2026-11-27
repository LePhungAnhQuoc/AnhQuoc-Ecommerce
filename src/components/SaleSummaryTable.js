import { formatCurrency, formatDelta } from '../app/Utilities';

export default function SaleSummaryTable({ items }) {
    return (
        <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-base">
                <thead className="border-b bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Orders</th>
                        <th className="px-4 py-3 font-semibold">Revenue</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((row) => (
                        <tr key={row.date} className="border-b last:border-b-0">
                            <td className="px-4 py-3">{row.date}</td>
                            <td className="px-4 py-3">{row.orders}</td>
                            <td className="px-4 py-3">{formatCurrency(row.revenue)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
