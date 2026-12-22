"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import Header from "@/components/layout/Header";
import { useLanguage } from "@/context/LanguageContext";

interface ReceiptCheck {
  tx_ref: string;
  status: "SUCCESS" | "PENDING" | "FAILED";
  purpose?: string;
  amount?: number;
  currency?: string;
  payer_name?: string;
}

export default function ReceiptVerificationPage() {
  const { ref } = useParams();
  const { t } = useLanguage();
  const txRef = Array.isArray(ref) ? ref[0] : ref;
  const purposeLabel: Record<string, string> = {
    MEMBERSHIP: t.receiptVerify.membership,
    MEMBERSHIP_RENEWAL: t.receiptVerify.renewal,
    MEMBERSHIP_UPGRADE: t.receiptVerify.upgrade,
    DONATION: t.receiptVerify.donation,
    ORG_REQUEST: t.receiptVerify.orgRequest,
  };
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ReceiptCheck | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!txRef) return;
    (async () => {
      try {
        const res = await api.get(`/payment/verify/${encodeURIComponent(txRef)}`);
        setData(res.data);
      } catch (err: any) {
        if (err.response?.status === 404) setNotFound(true);
        else setFailed(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [txRef]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 border-4 border-red-100 border-t-red-600 rounded-full animate-spin" />
          <p className="text-xs font-black uppercase tracking-widest text-gray-400">{t.receiptVerify.verifying}</p>
        </div>
      </div>
    );
  }

  const paid = data?.status === "SUCCESS";
  const pending = data?.status === "PENDING" && !notFound && !failed;
  const invalid = notFound || failed || data?.status === "FAILED";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header minimal={true} />
      <div className="flex flex-1 items-center justify-center p-6 py-20">
      <div className="max-w-xl w-full space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
            <Image src="/logo.png" alt="ERCS" width={48} height={48} unoptimized />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-black tracking-tight uppercase">{t.verify.society}</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">{t.receiptVerify.portal}</p>
          </div>
        </div>

        <div className="bg-white rounded-[48px] overflow-hidden shadow-2xl shadow-gray-200 border border-gray-100">
          <div className={cn("p-6 text-white flex items-center justify-center gap-3", paid ? "bg-green-500" : pending ? "bg-amber-500" : "bg-red-600")}>
            {paid ? <CheckCircle2 className="h-6 w-6" /> : pending ? <Clock className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
            <span className="text-sm font-black uppercase tracking-widest">
              {paid ? t.receiptVerify.genuine : pending ? t.receiptVerify.pending : notFound ? t.receiptVerify.notFound : failed ? t.receiptVerify.couldNotVerify : t.receiptVerify.failed}
            </span>
          </div>

          <div className="p-10 space-y-6">
            {invalid && !data?.payer_name ? (
              <p className="text-center text-gray-500">
                {notFound
                  ? t.receiptVerify.notFoundBody
                  : failed
                    ? t.receiptVerify.failedBody
                    : t.receiptVerify.paymentFailedBody}
              </p>
            ) : (
              <dl className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-6 rounded-[32px] space-y-1">
                  <dt className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.receiptVerify.amount}</dt>
                  <dd className="font-black text-gray-900">{data?.amount ? `${data.amount.toLocaleString()} ${data.currency || "ETB"}` : t.verify.na}</dd>
                </div>
                <div className="bg-gray-50 p-6 rounded-[32px] space-y-1">
                  <dt className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.receiptVerify.purpose}</dt>
                  <dd className="font-black text-gray-900">{purposeLabel[data?.purpose || ""] || data?.purpose || t.verify.na}</dd>
                </div>
                <div className="bg-gray-50 p-6 rounded-[32px] space-y-1 col-span-2">
                  <dt className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.receiptVerify.paidBy}</dt>
                  <dd className="font-black text-gray-900">{data?.payer_name || t.receiptVerify.anonymous}</dd>
                </div>
                <div className="bg-gray-50 p-6 rounded-[32px] space-y-1 col-span-2">
                  <dt className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.receiptVerify.reference}</dt>
                  <dd className="font-mono text-xs font-bold text-gray-900 break-all">{data?.tx_ref}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

        <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          © {new Date().getFullYear()} {t.verify.society} • {t.verify.rights}
        </p>
      </div>
      </div>
    </div>
  );
}
