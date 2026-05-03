import {fmtIDR} from "@/libs/format";

export default function PaymentBreakdown({price, code, discount = 0}: {
  price: number;
  code?: string;
  discount?: number
}) {
  const total = +price - +discount;
  return (
    <>
      <div className="font-semibold">Rincian Pembayaran</div>
      <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
          <div className="text-gray-500 dark:text-white/60">Harga Produk</div>
          <div id="payPrice" className="mt-1 font-semibold">{fmtIDR(+price)}</div>
        </div>
        <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
          <div className="text-gray-500 dark:text-white/60">Kode Voucher</div>
          <div id="payFee" className="mt-1 font-semibold">{code ? code : "-"}</div>
        </div>
        <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
          <div className="text-gray-500 dark:text-white/60">Harga Diskon</div>
          <div id="payDisc" className="mt-1 font-semibold">{fmtIDR(discount)}</div>
        </div>
        <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
          <div className="text-gray-500 dark:text-white/60">Total Bayar</div>
          <div id="payTotal" className="mt-1 text-lg font-semibold">{fmtIDR(total)}</div>
        </div>
      </div>
    </>
  );
}
