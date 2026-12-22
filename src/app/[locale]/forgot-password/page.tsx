"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  CheckCircle, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Copy, 
  Check, 
  QrCode,
  KeyRound,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import Header from "@/components/layout/Header";
import PhoneNumberInput, { buildFullPhoneNumber } from "@/components/ui/phone-number-input";
import api from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { fillCopy } from "@/lib/ui-copy";

type RecoveryAccount = { user_id: string; role: string; email: string; ercs_id: string };

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [step, setStep] = useState(1); // 1: Enter Phone, 2: Enter OTP & New Password, 3: Success Card
  const [country, setCountry] = useState("ET");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [recoveredErcsId, setRecoveredErcsId] = useState("");
  const [copied, setCopied] = useState(false);
  const [accounts, setAccounts] = useState<RecoveryAccount[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");

  const fullPhone = buildFullPhoneNumber(country, phoneNumber);

  // Active cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Step 1: Request OTP
  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 8) {
      setError(t.forgot.invalidPhone);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.post("/public/forgot-password/request-otp", {
        phone_number: fullPhone
      });

      if (res.data?.success) {
        const foundAccounts: RecoveryAccount[] = res.data.accounts || [];
        setAccounts(foundAccounts);
        setSelectedUserId(foundAccounts.length === 1 ? foundAccounts[0].user_id : "");
        setSuccessMsg(res.data.message || t.forgot.otpSent);
        setResendCooldown(60);
        if (res.data?.ercs_id) {
          setRecoveredErcsId(res.data.ercs_id);
        }
        setStep(2);
      }
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.retry_after_seconds) {
        setResendCooldown(data.retry_after_seconds);
      }
      setError(data?.message || data?.error || err.message || t.forgot.accountNotFound);
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP with cooldown
  const handleResendOTP = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setError("");
    try {
      const res = await api.post("/public/forgot-password/request-otp", {
        phone_number: fullPhone
      });

      if (res.data?.success) {
        const foundAccounts: RecoveryAccount[] = res.data.accounts || [];
        setAccounts(foundAccounts);
        setSelectedUserId(foundAccounts.length === 1 ? foundAccounts[0].user_id : selectedUserId);
        setSuccessMsg(res.data.message || t.forgot.otpResent);
        setResendCooldown(60);
      }
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.retry_after_seconds) {
        setResendCooldown(data.retry_after_seconds);
      }
      setError(data?.message || data?.error || err.message || t.forgot.resendFailed);
    } finally {
      setResending(false);
    }
  };

  // Step 2: Verify OTP & Update Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setError(t.forgot.otpRequired);
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError(t.forgot.passwordMin);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.forgot.passwordsMismatch);
      return;
    }
    if (accounts.length > 1 && !selectedUserId) {
      setError(t.forgot.selectAccountError);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.post("/public/forgot-password/reset-password", {
        phone_number: fullPhone,
        user_id: selectedUserId,
        otp: otp,
        new_password: newPassword
      });

      if (res.data?.success) {
        if (res.data.ercs_id) {
          setRecoveredErcsId(res.data.ercs_id);
        }
        setStep(3);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data || t.forgot.resetFailed);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden text-left">
      <Header minimal={true} />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-xl">
          
          {/* Header Back Button */}
          <div className="mb-6">
            <Link href={`/${lang}/login`} className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black/40 hover:text-[#ED1C24] transition-colors">
              <ArrowLeft className="h-4 w-4" /> {t.forgot.backToLogin}
            </Link>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-white p-8 rounded-[32px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] border border-gray-100"
          >
            <div className="text-left mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-[#ED1C24] rounded-full text-[9px] font-black uppercase tracking-widest mb-3">
                <KeyRound className="h-3 w-3" /> {t.forgot.badge}
              </div>
              <h1 className="text-3xl font-black text-black tracking-tight uppercase">
                {t.forgot.title}
              </h1>
              <p className="text-xs text-black/60 font-medium mt-1">
                {t.forgot.subtitle}
              </p>
              <div className="mt-4 h-1 w-12 bg-[#ED1C24] rounded-full" />
            </div>

            <AnimatePresence mode="wait">
              {/* STEP 1: Enter Phone Number */}
              {step === 1 && (
                <motion.form 
                  key="step1" 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleRequestOTP} 
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-black/60 ml-1">
                      {t.forgot.phoneLabel} <span className="text-[#ED1C24]">*</span>
                    </Label>
                    <PhoneNumberInput
                      countryCode={country}
                      onCountryChange={(code) => {
                        setCountry(code);
                        setPhoneNumber("");
                      }}
                      localNumber={phoneNumber}
                      onLocalNumberChange={(val) => setPhoneNumber(val)}
                      required
                    />
                    <p className="text-[10px] font-bold text-black/40 ml-1">
                      {t.forgot.phoneHint}
                    </p>
                  </div>

                  {error && (
                    <div className="bg-red-50 text-[#ED1C24] p-4 rounded-2xl text-xs font-bold text-center border border-red-100 italic">
                      {error}
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full h-14 bg-[#ED1C24] hover:bg-black text-white rounded-2xl text-base font-black shadow-lg shadow-red-500/15 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    {loading ? t.forgot.verifyingPhone : t.forgot.sendOtp}
                  </Button>
                </motion.form>
              )}

              {/* STEP 2: Enter OTP & New Password */}
              {step === 2 && (
                <motion.form 
                  key="step2" 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleResetPassword} 
                  className="space-y-6"
                >
                  <div className="bg-green-50 text-green-700 p-4 rounded-2xl text-xs font-bold border border-green-100 flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                    <div>
                      <div>{successMsg}</div>
                      <div className="text-[10px] opacity-75 mt-0.5">{t.forgot.enterOtpHint}</div>
                    </div>
                  </div>

                  {accounts.length > 1 && (
                    <div className="space-y-2">
                      <Label htmlFor="recovery-account" className="text-[10px] font-black uppercase tracking-widest text-black/60 ml-1">{t.forgot.accountToReset}</Label>
                      <select id="recovery-account" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} required className="w-full h-14 px-4 bg-gray-50 rounded-2xl text-sm font-bold text-black">
                        <option value="">{t.forgot.selectAccount}</option>
                        {accounts.map((account) => (
                          <option key={account.user_id} value={account.user_id}>
                            {account.role.replace(/^ROLE_/, "").replaceAll("_", " ")} — {account.email || account.ercs_id || account.user_id}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-[10px] font-black uppercase tracking-widest text-black/60 ml-1">
                      {t.forgot.otpLabel} <span className="text-[#ED1C24]">*</span>
                    </Label>
                    <Input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="000 000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="h-14 text-center font-black text-xl tracking-[0.4em] bg-gray-50 border-none rounded-2xl text-black"
                      required
                    />
                    <div className="flex items-center justify-between text-xs px-1 pt-1">
                      <span className="text-black/50 font-bold text-[11px]">{t.forgot.didntReceive}</span>
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={resendCooldown > 0 || resending}
                        className={`inline-flex items-center gap-1.5 text-xs font-black transition-all ${
                          resendCooldown > 0 || resending
                            ? "text-black/30 cursor-not-allowed"
                            : "text-[#ED1C24] hover:underline cursor-pointer active:scale-95"
                        }`}
                      >
                        <RefreshCw className={`h-3 w-3 ${resending ? "animate-spin" : ""}`} />
                        {resending
                          ? t.auth.sending
                          : resendCooldown > 0
                          ? fillCopy(t.forgot.resendIn, { seconds: resendCooldown })
                          : t.forgot.resendCode}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="newPassword" className="text-[10px] font-black uppercase tracking-widest text-black/60 ml-1">
                        {t.forgot.newPassword} <span className="text-[#ED1C24]">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="h-12 pl-4 pr-10 rounded-xl bg-gray-50 border-none font-bold text-sm text-black"
                          required
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-black/30 hover:text-black">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-[10px] font-black uppercase tracking-widest text-black/60 ml-1">
                        {t.forgot.confirmPassword} <span className="text-[#ED1C24]">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="h-12 pl-4 pr-10 rounded-xl bg-gray-50 border-none font-bold text-sm text-black"
                          required
                        />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-black/30 hover:text-black">
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 text-[#ED1C24] p-4 rounded-2xl text-xs font-bold text-center border border-red-100 italic">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={() => setStep(1)} 
                      disabled={loading}
                      className="h-14 font-black px-6 text-black/40 hover:text-black"
                    >
                      {t.forgot.back}
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={loading}
                      className="flex-1 h-14 bg-[#ED1C24] hover:bg-black text-white rounded-2xl text-base font-black shadow-lg shadow-red-500/15 transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      {loading ? t.forgot.resetting : t.forgot.reset}
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* STEP 3: Success & Member ID Display */}
              {step === 3 && (
                <motion.div 
                  key="step3" 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6 text-center py-4"
                >
                  <div className="mx-auto h-20 w-20 bg-green-50 rounded-[32px] flex items-center justify-center shadow-inner relative">
                    <CheckCircle className="h-10 w-10 text-green-500" strokeWidth={3} />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-black tracking-tight uppercase">{t.forgot.successTitle}</h2>
                    <p className="text-black/60 font-bold text-sm max-w-sm mx-auto">
                      {t.forgot.successBody}
                    </p>
                  </div>

                  {/* ERCS Member ID Card */}
                  {recoveredErcsId && (
                    <div className="bg-gradient-to-br from-black via-zinc-950 to-zinc-900 text-white rounded-[28px] p-6 text-left shadow-2xl relative overflow-hidden border border-white/10 my-6">
                      <div className="absolute top-0 right-0 p-6 opacity-10">
                        <ShieldCheck className="h-32 w-32 text-white" />
                      </div>
                      
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-lg bg-[#ED1C24] flex items-center justify-center font-black text-white text-xs">
                              ✚
                            </div>
                            <span className="text-[10px] font-black tracking-widest text-white/60 uppercase">{t.forgot.officialMemberId}</span>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => copyToClipboard(recoveredErcsId)} 
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-bold text-white transition-all border border-white/10"
                          >
                            {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                            {copied ? t.forgot.copied : t.forgot.copyId}
                          </button>
                        </div>

                        <div className="space-y-1 pt-2">
                          <div className="text-[9px] font-black text-white/40 uppercase tracking-widest">{t.forgot.memberIdNumber}</div>
                          <div className="text-2xl font-black tracking-wider text-[#ED1C24] font-mono">
                            {recoveredErcsId}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-white/10 flex justify-between items-center text-[10px] font-bold text-white/60">
                          <span>{t.forgot.phone}: {fullPhone}</span>
                          <QrCode className="h-6 w-6 text-white/30" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button 
                      type="button" 
                      onClick={() => router.push(`/${lang}/login?identifier=${encodeURIComponent(recoveredErcsId || fullPhone)}`)}
                      className="w-full h-14 bg-[#ED1C24] hover:bg-black text-white rounded-2xl text-base font-black shadow-lg shadow-red-500/15 transition-all flex items-center justify-center gap-2"
                    >
                      {t.forgot.loginNow} <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      <footer className="relative z-10 px-6 py-8 text-center border-t border-gray-50 mt-10">
        <p className="text-[10px] font-black text-black/20 uppercase tracking-[0.4em]">
          {t.forgot.footer}
        </p>
      </footer>
    </div>
  );
}
