export default function ShippingAddressCard({ customer }) {
  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Shipping to</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {customer.fullName}<br />
        {customer.address}<br />
        {customer.city}, {customer.postalCode}<br />
        {customer.email}
      </p>
    </section>
  );
}
