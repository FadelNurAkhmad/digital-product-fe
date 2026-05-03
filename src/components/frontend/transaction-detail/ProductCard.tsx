import {capitalizeFirstWord, indonesianDateFormat} from "@/helper/helper";
import {PRODUCT_TYPE} from "@/constants/productType";
import moment from "moment";

export type Props = {
  trx: {
    id: number;
    user: {
      name: string;
      email: string;
    };
    product: {
      name: string;
      category: {
        name: string;
      };
      type: {
        code: string;
        name: string;
      };
      author: {
        name: string;
      },
      level: string;
      image: string;
      ebook_page_count: number;
      webinar_date: string;
      webinar_time: string;
      webinar_duration: string;
      total_sub_modules: number;
      total_modules: number;
    };
    payment: {
      payment_type: string;
      va_number: string;
      bank: string;
    };
    uuid: string;
    code: string;
    date: string;
    status: number;
    amount: number;
    discount_amount: number;
  }
};


export default function ProductCard({ trx }: Props) {
  const meta =
    trx.product.type.code === PRODUCT_TYPE.COURSE
      ? `${capitalizeFirstWord(trx.product.level)}`
      : trx.product.type.code === PRODUCT_TYPE.EBOOK
        ? `${trx.product.ebook_page_count} halaman • PDF`
        : `${indonesianDateFormat(trx.product.webinar_date, 'date')} ${moment(trx.product.webinar_time, "HH:mm:ss").format("HH:mm")} WIB` || "2025-10-12 19:30:00";

  const extras =
    trx.product.type.code === PRODUCT_TYPE.COURSE
      ? "Kelas akan terbuka dan materi dapat dipelajari setelah pembayaran terkonfirmasi."
      : trx.product.type.code === PRODUCT_TYPE.EBOOK
        ? "File e-book dapat diunduh setelah pembayaran terkonfirmasi."
        : "Link siaran akan tersedia setelah pembayaran terkonfirmasi.";

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative shrink-0">
        <img
          src={trx.product.image}
          alt="Cover produk"
          className="w-full sm:w-48 h-40 sm:h-32 rounded-xl object-cover ring-1 ring-black/5 dark:ring-white/10"
        />
        <span
          className={[
            "absolute -bottom-2 left-2 inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium shadow",
            trx.product.type.code === PRODUCT_TYPE.COURSE ? "bg-primary text-white" : trx.product.type.code === PRODUCT_TYPE.EBOOK ? "bg-grape text-white" : "bg-amber text-white",
          ].join(" ")}
        >
          {trx.product.type.code}
        </span>
      </div>

      <div className="min-w-0">
        <h2 className="text-lg sm:text-xl font-semibold truncate">{trx.product.name}</h2>
        <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
          <span>{trx.product.type.code === PRODUCT_TYPE.EBOOK ? `Penulis: ${trx.product.author.name}` : `Mentor: ${trx.product.author.name}`}</span> • <span>{meta}</span>
        </div>
        <div className="mt-3 text-xs text-gray-500 dark:text-white/60">{extras}</div>
      </div>
    </div>
  );
}
