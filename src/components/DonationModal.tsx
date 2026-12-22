"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Heart, Shield, Zap, X } from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import PhoneNumberInput, { getLocalPhoneLength, buildFullPhoneNumber } from "@/components/ui/phone-number-input";
import { useLanguage } from "@/context/LanguageContext";
import { fillCopy } from "@/lib/ui-copy";

// ArifPay is the only gateway, so it is shown as a logo rather than as a choice.
const PROVIDER = "ARIFPAY";

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAmount?: string;
}

export default function DonationModal({ isOpen, onClose, initialAmount = "100" }: DonationModalProps) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState("100");
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [countryCode, setCountryCode] = useState("ET");
  const [localNumber, setLocalNumber] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const finalAmount = customAmount || amount;

  React.useEffect(() => {
    if (isOpen) {
      setSuccess(false);
      setPaymentError("");
      if (initialAmount && initialAmount !== "custom") {
        const presets = ["50", "100", "500", "1000", "2000"];
        if (presets.includes(initialAmount.toString())) {
          setAmount(initialAmount.toString());
          setCustomAmount("");
        } else {
          setAmount("");
          setCustomAmount(initialAmount.toString());
        }
      } else if (initialAmount === "custom") {
        setAmount("");
        setCustomAmount("");
      }
    }
  }, [isOpen, initialAmount]);

  const maxPhoneLength = getLocalPhoneLength(countryCode);
  const isPhoneInvalid = localNumber.trim() !== "" && localNumber.length !== maxPhoneLength;

  const handleDonate = async () => {
    setPaymentError("");
    
    if (localNumber.length !== maxPhoneLength) {
      setPaymentError(`Please enter a valid ${maxPhoneLength}-digit local phone number.`);
      return;
    }
    const normalizedPhone = buildFullPhoneNumber(countryCode, localNumber).replace(/\D/g, "");
    const normalizedName = donorName.trim().replace(/\s+/g, " ");
    const [firstPart, ...restParts] = normalizedName ? normalizedName.split(" ") : ["Anonymous", "Donor"];
    const firstName = firstPart || "Anonymous";
    const lastName = normalizedName ? restParts.join(" ") : "Donor";

    setLoading(true);
    try {
      const res = await api.post("/payment/initiate", {
        amount: parseFloat(finalAmount),
        currency: "ETB",
        provider: PROVIDER,
        payer_phone: normalizedPhone,
        email: "donor@redcrosseth.org",
        first_name: firstName,
        last_name: lastName,
        purpose: "DONATION",
      });
      if (res.data?.payment_url) {
        setSuccess(true);
        window.location.href = res.data.payment_url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err) {
      console.error("ArifPay checkout failed", err);
      setPaymentError("Unable to start ArifPay checkout. Please try again.");
      setLoading(false);
    }
  };

  // Lock body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />
          
          {/* Scrollable Container */}
          <div className="absolute inset-0 overflow-y-auto py-10 px-4 flex justify-center items-start pointer-events-none">
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[28px] shadow-2xl overflow-hidden border border-gray-100 pointer-events-auto my-auto"
            >
              {/* Close Button */}
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-gray-50 text-gray-400 hover:text-black hover:bg-gray-100 transition-all z-20 group"
              >
                <X className="h-4 w-4 group-hover:rotate-90 transition-transform duration-300" />
              </button>

              {success ? (
                <div className="p-10 text-center space-y-5">
                  <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto text-green-500 shadow-inner"
                  >
                      <CheckCircle2 className="w-10 h-10" />
                  </motion.div>
                  <h1 className="text-3xl font-black text-black tracking-tighter">{t.donatePage.redirecting}</h1>
                  <p className="text-sm text-gray-500 font-medium leading-relaxed">{fillCopy(t.donatePage.redirectingDesc, { amount: finalAmount })}</p>
                  <div className="flex justify-center gap-2 pb-4">
                      <div className="w-1.5 h-1.5 bg-[#ED1C24] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-1.5 h-1.5 bg-[#ED1C24] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1.5 h-1.5 bg-[#ED1C24] rounded-full animate-bounce"></div>
                  </div>
                </div>
              ) : (
                <div className="p-6 sm:p-8">
                  <div className="mb-5 space-y-0.5">
                     <img src="/PaymentProviders/ArifPay.png" alt="ArifPay" className="h-7 w-auto mb-3 object-contain" />
                     <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-[#ED1C24] rounded-full text-[8px] font-black uppercase tracking-[0.15em]">
                         <Heart className="h-2 w-2 fill-current" /> {t.donatePage.support}
                     </div>
                     <h2 className="text-2xl font-black text-black tracking-tighter">
                        {t.donatePage.empowerImpact}
                     </h2>
                  </div>

                  <div className="space-y-5">
                    {/* Amount Selection */}
                    <div className="space-y-3">
                        <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-black/30 ml-1">{t.donatePage.chooseAmount}</Label>
                        <div className="grid grid-cols-5 gap-1.5">
                            {["50", "100", "500", "1000", "2000"].map((val) => (
                                <button
                                    key={val}
                                    onClick={() => { setAmount(val); setCustomAmount(""); }}
                                    className={cn(
                                        "h-12 rounded-xl border font-black transition-all relative overflow-hidden group",
                                        amount === val && !customAmount
                                            ? "bg-black text-white border-black shadow-md scale-[1.02] z-10"
                                            : "bg-gray-50/50 text-gray-500 border-transparent hover:border-gray-200"
                                    )}
                                >
                                    <span className={cn(
                                        "relative z-10 uppercase text-[7px] font-black block",
                                        amount === val && !customAmount ? "text-white opacity-60" : "text-gray-400 opacity-60"
                                    )}>ETB</span>
                                    <span className="relative z-10 text-base">{val}</span>
                                    {amount === val && !customAmount && (
                                        <motion.div 
                                            layoutId="activeAmount-modal" 
                                            className="absolute inset-0 bg-gradient-to-br from-[#ED1C24] to-red-600"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                        
                        <div className="relative group/input">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold tracking-widest text-[8px] z-10 group-focus-within/input:text-black transition-colors uppercase">{t.donatePage.customEtb}</span>
                            <Input 
                                type="text"
                                inputMode="decimal"
                                placeholder="0.00" 
                                className="h-12 pl-24 pr-4 rounded-xl bg-gray-50 border-none font-black text-base text-black focus-visible:ring-1 focus-visible:ring-red-500/20 transition-all text-right placeholder:text-gray-200"
                                value={customAmount}
                                onChange={(e) => {
                                  const raw = e.target.value.replace(/[^0-9.]/g, '');
                                  const parts = raw.split('.');
                                  const clean = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : raw;
                                  setCustomAmount(clean);
                                }}
                                onFocus={() => setAmount("")}
                            />
                        </div>
                    </div>

                  <div className="space-y-2">
                    <Label htmlFor="donor-name" className="text-[9px] font-black uppercase tracking-[0.2em] text-black/30 ml-1">
                      {t.donatePage.nameOptional} <span className="text-black/20">{t.donatePage.optional}</span>
                    </Label>
                    <Input
                      id="donor-name"
                      type="text"
                      placeholder={t.donatePage.anonymous}
                      maxLength={100}
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="h-12 px-4 rounded-xl bg-gray-50 border-none text-sm font-bold text-black placeholder:text-gray-300 focus-visible:ring-1 focus-visible:ring-red-500/20 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-black/30 ml-1">{t.donatePage.phoneNumber}</Label>
                    <PhoneNumberInput
                      countryCode={countryCode}
                      onCountryChange={setCountryCode}
                      localNumber={localNumber}
                      onLocalNumberChange={setLocalNumber}
                      className={cn(
                        "h-12 rounded-xl bg-gray-50 border-none font-bold transition-all",
                        isPhoneInvalid && "border border-red-500 bg-red-50/50"
                      )}
                      inputClassName="text-sm font-bold text-black placeholder:text-gray-300"
                    />
                  </div>

                    {/* Summary and Pay */}
                    <div className="space-y-4 pt-2">
                        {paymentError && (
                          <p className="text-xs font-bold text-red-600 bg-red-50 rounded-xl p-3">{paymentError}</p>
                        )}
                        <div className="flex items-center justify-between px-4 py-3 bg-gray-50/50 rounded-xl border border-gray-100/50">
                           <div className="space-y-0">
                              <span className="text-[8px] font-black uppercase tracking-[0.15em] text-black/30">{t.donatePage.total}</span>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-black text-black tabular-nums">{finalAmount}</span>
                                <span className="text-xs font-black text-[#ED1C24]">ETB</span>
                              </div>
                           </div>
                           <Shield className="w-4 h-4 text-black/10" />
                        </div>

                        <Button 
                            className="w-full h-14 text-lg font-black bg-[#ED1C24] hover:bg-black rounded-xl shadow-lg shadow-red-500/10 transition-all flex items-center justify-center gap-2 relative overflow-hidden group" 
                            onClick={handleDonate}
                            disabled={loading || !finalAmount}
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                   <div className="w-1 h-3 bg-white/20 rounded-full animate-pulse"></div>
                                   <div className="w-1 h-3 bg-white/40 rounded-full animate-pulse [animation-delay:-0.15s] "></div>
                                   <div className="w-1 h-3 bg-white rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                                   <span className="text-sm">{t.donatePage.processing}</span>
                                </div>
                            ) : (
                                <>
                                  <Zap className="h-4 w-4 fill-current text-white/50" />
                                  <span>{t.donatePage.donateNow}</span>
                                </>
                            )}
                        </Button>

                        <div className="flex items-center justify-center gap-4 text-[7px] font-black uppercase tracking-[0.2em] text-black/30">
                           <div className="flex items-center gap-1">
                              <Shield className="h-2 w-2" /> Secure
                           </div>
                           <div className="w-0.5 h-0.5 bg-black/10 rounded-full"></div>
                           <div className="flex items-center gap-1">
                              <Zap className="h-2 w-2" /> Instant
                           </div>
                        </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
