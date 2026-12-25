"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  CheckCircle, 
  Heart, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Star,
  Plus,
  Minus,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Check,
  Globe
} from "lucide-react";
import PhoneNumberInput, { buildFullPhoneNumber, ALL_COUNTRIES } from "@/components/ui/phone-number-input";
import DateOfBirthPicker from "@/components/ui/date-of-birth-picker";
import RegistrationDateDisplay from "@/components/ui/registration-date-display";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { REGIONS, REGION_MAP_VALUE_TO_ID, GENDER_OPTIONS, ETHIOPIA_LOCATION_DATA, ZONE_WOREDA_DATA, getWoredasForZone, zonelessZoneId } from "@/lib/constants";
import { EDUCATION_OTHER, educationToSave, isEducationLevelField } from "@/lib/education";
import { useLanguage } from "@/context/LanguageContext";
import { fieldLabel, fieldPlaceholder, optionLabel } from "@/lib/form-i18n";
import { fillCopy } from "@/lib/ui-copy";

const ENGAGEMENT_AREAS = [
  "First Aid Service",
  "Ambulance service",
  "Community Health Promotion Services",
  "ERCS Community Health Services",
  "Lonely, elderly, and disabled people's support services",
  "Emergency response and stand-by services",
  "Restoring Family Link(RFL) Services",
  "Disaster Risk Reduction activities like terracing and reforestation",
  "Dissemination and Membership Drive Services",
  "Fundraising activities",
  "Office Services",
  "Technical Services",
  "Volunteer planning, implementation, and coordination services",
  "Focal point services for other volunteer activities",
  "Other Services"
];

import Header from "@/components/layout/Header";

const PROFESSIONS = [
  "Farmer", "Business Person", "Civil Servant", "House Wife", "Military",
  "NGO", "Self Employed", "Student", "Police", "Diplomat", "Others",
];

const VOLUNTEER_TYPES = ["General", "Youth", "Professional", "Leadership", "School club", "Youth club", "Other"];

const CLASSIFICATIONS = ["General", "Youth", "Professional", "Leadership"];

/** Applies the current volunteer form rules on top of whatever the saved config says. */
function withVolunteerProfileFields(fields: any[]) {
  // Volunteer type replaces the separate youth / professional / leadership questions.
  const next = fields
    .filter((field) => !["youth", "professional", "leadership"].includes(field.id))
    .map((field) => {
      if (field.id === "grandfatherName" || field.id === "volunteerType") return { ...field, required: false };
      if (field.id === "occupation" || field.id === "profession") {
        return {
          ...field,
          id: field.id || "occupation",
          label: "Profession",
          type: "select",
          placeholder: "Select profession",
          options: field.options?.length ? field.options : PROFESSIONS.map((value) => ({ label: value, value })),
        };
      }
      return field;
    });
  if (!next.some((field) => field.id === "volunteerType")) {
    const at = next.findIndex((field) => field.id === "occupation" || field.id === "profession");
    const volunteerType = {
      id: "volunteerType",
      label: "Volunteer type",
      type: "select",
      required: false,
      placeholder: "Select volunteer type",
      options: VOLUNTEER_TYPES.map((value) => ({ label: value, value })),
    };
    if (at >= 0) next.splice(at + 1, 0, volunteerType);
    else next.push(volunteerType);
  }
  // Educational background is mandatory and sits right after educational level.
  const current = next.findIndex((field) => field.id === "educationalBackground");
  const background = current >= 0
    ? next.splice(current, 1)[0]
    : { id: "educationalBackground", label: "Educational Background", type: "text", placeholder: "e.g. Nursing, Accounting" };
  const level = next.findIndex(isEducationLevelField);
  next.splice(level >= 0 ? level + 1 : next.length, 0, { ...background, required: true });
  return next;
}

function i18nField(field: any) {
  if (field?.id === "profession") return { ...field, id: "professional" };
  return field;
}

export default function VolunteerJoinPage() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [step, setStep] = useState(1); // 1: Personal, 2: Engagement/Skills, 3: Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formConfig, setFormConfig] = useState<any[]>([]);
  const [membershipPlans, setMembershipPlans] = useState<any[]>([]);
  const [formData, setFormData] = useState<any>({
    password: "",
    confirmPassword: "",
    region: "REGION_addis_ababa",
    skills: "",
    interests: "",
    engagementAreas: [],
    otherEngagementArea: "",
    country: "ET",
    phoneNumber: "",
    registerOnBehalf: false,
    payerCountry: "ET",
    payerPhone: "",
    internationalAddress: "",
    registrationDate: new Date().toISOString().split("T")[0],
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [checkingPhone, setCheckingPhone] = useState(false);
  const [phoneExists, setPhoneExists] = useState(false);
  const [zones, setZones] = useState<any[]>([]);
  const [woredas, setWoredas] = useState<any[]>([]);

  const handlePhoneBlur = async () => {
    if (!formData.phoneNumber || formData.phoneNumber.length < 8) {
      setPhoneExists(false);
      return;
    }
    const fullPhone = buildFullPhoneNumber(formData.country || "ET", formData.phoneNumber);
    setCheckingPhone(true);
    try {
      const res = await api.get(`/public/check-phone?phone=${encodeURIComponent(fullPhone)}`);
      if (res.data?.exists) {
        setPhoneExists(true);
        setError(t.join.phoneRegisteredLogin);
      } else {
        setPhoneExists(false);
        if (error === t.join.phoneRegisteredLogin) {
          setError("");
        }
      }
    } catch (err) {
      console.error("Error checking phone number:", err);
    } finally {
      setCheckingPhone(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [configRes, plansRes] = await Promise.all([
          api.get("/config/form?type=VOLUNTEER"),
          api.get("/config/membership")
        ]);
        
        const fields = JSON.parse(configRes.data.fields_json);
        // Grandfather name is optional everywhere, whatever an older saved config says.
        setFormConfig(withVolunteerProfileFields(fields));
        setMembershipPlans(plansRes.data);
        
        const initialData: any = { ...formData };
        fields.forEach((f: any) => {
           if (initialData[f.id] === undefined) initialData[f.id] = "";
        });
        setFormData(initialData);
      } catch (err) {
        console.error("Failed to load data:", err);
      }
    };
    fetchData();
  }, []);

  // Fetch Zones
  useEffect(() => {
    if (formData.region && formData.country === "ET") {
      const regionId = REGION_MAP_VALUE_TO_ID[formData.region];
      const internalZone = zonelessZoneId(regionId);
      if (internalZone) {
        // No zonal branch: skip the zone question, keep one internal zone_id for storage.
        setZones(ETHIOPIA_LOCATION_DATA[formData.region]?.zones || []);
        setFormData((prev: any) => (prev.zone === internalZone ? prev : { ...prev, zone: internalZone, woreda: "" }));
        return;
      }
      api.get(`/location/zones?region_id=${regionId}`).then(res => {
        if (res.data?.zones && res.data.zones.length > 0) {
          setZones(res.data.zones);
        } else {
          setZones(ETHIOPIA_LOCATION_DATA[formData.region]?.zones || []);
        }
      }).catch(err => {
        console.error("Failed to fetch zones:", err);
        setZones(ETHIOPIA_LOCATION_DATA[formData.region]?.zones || []);
      });
    } else {
      setZones([]);
    }
  }, [formData.region, formData.country]);

  // Fetch Woredas
  useEffect(() => {
    if (formData.zone && formData.country === "ET") {
      api.get(`/location/woredas?zone_id=${formData.zone}`).then(res => {
        if (res.data?.woredas && res.data.woredas.length > 0) {
          setWoredas(res.data.woredas);
        } else {
          setWoredas(getWoredasForZone(formData.zone));
        }
      }).catch(err => {
        console.error("Failed to fetch woredas:", err);
        setWoredas(getWoredasForZone(formData.zone));
      });
    } else {
      setWoredas([]);
    }
  }, [formData.zone, formData.country]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    const newData: any = { ...formData, [id]: value };
    
    // Cascading resets
    if (id === "country" && value !== "ET") {
        newData.region = "";
        newData.zone = "";
        newData.woreda = "";
    } else if (id === "region") {
        newData.zone = "";
        newData.woreda = "";
    } else if (id === "zone") {
        newData.woreda = "";
    }
    
    setFormData(newData);
  };

  const toggleEngagementArea = (area: string) => {
    const current = formData.engagementAreas;
    if (current.includes(area)) {
       setFormData({ ...formData, engagementAreas: current.filter((a: string) => a !== area) });
    } else {
       setFormData({ ...formData, engagementAreas: [...current, area] });
    }
  };

  const isOptionalVolunteerField = (field: any) => {
    const fid = (field.id || "").toLowerCase().replace(/[^a-z0-9]/g, "");

    if (
        fid.includes("phone") ||
        fid.includes("first") ||
        fid.includes("father") ||
        fid.includes("grand") ||
        fid === "name" ||
        fid.includes("gender") ||
        fid.includes("education") ||
        fid.includes("registration") ||
        fid.includes("birth") ||
        fid.includes("dob") ||
        fid.includes("password") ||
        fid.includes("region") ||
        fid.includes("country") ||
        fid.includes("zone") ||
        fid.includes("woreda")
    ) {
        return false;
    }

    if (
        fid.includes("occupation") ||
        fid.includes("profession") ||
        fid.includes("kebele") ||
        fid.includes("house") ||
        fid.includes("area") ||
        fid.includes("language") ||
        fid.includes("email") ||
        fid.includes("classification") ||
        fid.includes("general") ||
        fid.includes("youth") ||
        fid.includes("leadership") ||
        fid.includes("professional") ||
        fid.includes("organization") ||
        fid.includes("orgname")
    ) {
        return true;
    }

    return !field.required;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (step === 1) {
        if (!formData.phoneNumber) {
            setError(t.join.phoneRequired);
            return;
        }

        const missingFields = formConfig.filter(f => {
            // Fields in "Add More Details (Optional)" never block progression
            if (isOptionalVolunteerField(f)) return false;

            if (f.required && !formData[f.id] && f.type !== 'tel') {
                // If country is not Ethiopia, don't require region fields
                if (formData.country !== 'ET' && (f.dataSource === 'REGIONS' || f.id === 'region')) {
                    return false;
                }
                return true;
            }
            return false;
        });

        if (formData.country !== 'ET' && !formData.internationalAddress) {
            setError(t.join.internationalAddressRequired);
            return;
        }

        if (missingFields.length > 0) {
            setError(fillCopy(t.join.pleaseFill, { fields: missingFields.map(f => fieldLabel(i18nField(f), t)).join(", ") }));
            return;
        }

        const eduField = formConfig.find((f: any) => {
            const fid = (f.id || "").toLowerCase();
            const flab = (f.label || "").toLowerCase();
            return (fid.includes("education") || flab.includes("education")) && !fid.includes("background") && !flab.includes("background") && !fid.includes("study") && !flab.includes("study");
        });
        const eduId = eduField ? eduField.id : "educationLevel";
        if (formData[eduId] === EDUCATION_OTHER && !String(formData[`${eduId}Other`] || "").trim()) {
            setError(t.fields.placeholders.educationOther);
            return;
        }
        // "Other" is saved as the text the person typed.
        const eduVal = educationToSave(String(formData[eduId] || ""), String(formData[`${eduId}Other`] || ""));
        if (eduVal && !/below primary|primary school|none|illiterate/i.test(eduVal)) {
            const studyField = formConfig.find((f: any) => {
                const fid = (f.id || "").toLowerCase();
                const flab = (f.label || "").toLowerCase();
                return fid.includes("study") || flab.includes("study") || fid.includes("background") || flab.includes("background") || fid.includes("fieldof");
            });
            const studyVal = studyField ? String(formData[studyField.id] || "").trim() : "";
            // Only require it when the form actually shows a Field of Study input
            if (studyField && !studyVal) {
                setError(fillCopy(t.join.fieldOfStudy, {
                    label: studyField ? fieldLabel(i18nField(studyField), t) : t.join.educationalBackground,
                    education: optionLabel(eduVal, t),
                }));
                return;
            }
        }

        if (formData.password !== formData.confirmPassword) {
            setError(t.join.passwordsMismatch);
            return;
        }
        setStep(2);
    } else {
        const chosen: string[] = formData.engagementAreas || [];
        if (formData.general !== "YES" && chosen.length === 0) {
            setError(t.join.engagementRequired);
            return;
        }

        // The admin registry filters classifications by engagement area, so the volunteer type goes in too.
        const otherArea = String(formData.otherEngagementArea || "").trim();
        const finalAreas = Array.from(new Set([
            ...(formData.general === "YES" ? ["General"] : []),
            ...(CLASSIFICATIONS.includes(formData.volunteerType) ? [formData.volunteerType] : []),
            ...chosen.map((area) => (area === "Other Services" && otherArea ? `Other Services: ${otherArea}` : area)),
        ]));

        setLoading(true);
        try {
            const regionId = formData.country === "ET" ? (REGION_MAP_VALUE_TO_ID[formData.region] || 1) : 14;

            const fullPhone = buildFullPhoneNumber(
                formData.country || "ET",
                formData.phoneNumber
            );

            // Collect dynamic metadata fields
            const metadataObj: any = {
                country: formData.country,
                international_address: formData.country === 'ET' ? "" : formData.internationalAddress,
                zone_id: formData.zone,
                woreda_id: formData.woreda
            };

            // Loop through all custom form fields to add non-standard fields into metadata
            if (Array.isArray(formConfig)) {
                const standardFields = ['firstName', 'fatherName', 'grandfatherName', 'email', 'phone', 'gender', 'region', 'country', 'password', 'confirmPassword'];
                formConfig.forEach((field: any) => {
                    if (!standardFields.includes(field.id)) {
                        metadataObj[field.id] = formData[field.id];
                    }
                });
            }

            const educationField = Array.isArray(formConfig) ? formConfig.find(isEducationLevelField) : undefined;
            const educationId = educationField ? educationField.id : "educationLevel";
            const educationValue = educationToSave(String(formData[educationId] || ""), String(formData[`${educationId}Other`] || ""));
            if (formData[educationId] !== undefined) metadataObj[educationId] = educationValue;
            delete metadataObj[`${educationId}Other`];

            const interests = [];
            if (formData.area) interests.push(`Area:${formData.area}`);
            if (educationValue) interests.push(`Education:${educationValue}`);
            if (formData.organizationName) interests.push(`OrgName:${formData.organizationName}`);
            if (formData.organizationType) interests.push(`OrgType:${formData.organizationType}`);

            const dobField = formConfig.find((f: any) => {
                const fid = (f.id || "").toLowerCase();
                const flab = (f.label || "").toLowerCase();
                return fid.includes("birth") || fid.includes("dob") || flab.includes("birth") || flab.includes("dob") || f.type === "date";
            });
            const extractedDOB = dobField ? (formData[dobField.id] || "") : (formData.dateOfBirth || formData.dob || "");
            const regDate = formData.registrationDate || new Date().toISOString().split("T")[0];
            metadataObj.registration_date = regDate;
            metadataObj.date_of_birth = extractedDOB;
            if (formData.volunteerType) metadataObj.volunteer_type = formData.volunteerType;
            if (formData.occupation) metadataObj.profession = formData.occupation;
            if (formData.registerOnBehalf && formData.payerPhone) {
                metadataObj.on_behalf = true;
                metadataObj.registered_by_phone = buildFullPhoneNumber(formData.payerCountry || "ET", formData.payerPhone);
            }

            // Register User
            const res = await api.post("/auth/register/volunteer", {
                first_name: formData.firstName,
                father_name: formData.fatherName,
                grandfather_name: formData.grandfatherName,
                email: formData.email,
                phone_number: fullPhone,
                password: formData.password,
                region: regionId,
                role: 5, // ROLE_volunteer
                skills: formData.languages ? formData.languages.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
                interests: interests,
                engagement_areas: finalAreas,
                gender: formData.gender,
                date_of_birth: extractedDOB,
                registration_date: regDate,
                profession: formData.occupation || "",
                address: formData.kebele || "",
                country: formData.country === "ET" ? "Ethiopia" : (formData.country || ""),
                metadata: JSON.stringify(metadataObj)
            });

            // Save session
            if (res.data.access_token || res.data.accessToken) {
                const tokenVal = res.data.access_token || res.data.accessToken;
                localStorage.setItem("token", tokenVal);
                localStorage.setItem("access_token", tokenVal);
                localStorage.setItem("user_role", "VOLUNTEER");
                const ercsIdVal = res.data.ercs_id || res.data.ercsId;
                if (ercsIdVal) localStorage.setItem("ercs_id", ercsIdVal);
            }

            setStep(3);
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || t.join.somethingWrong);
        } finally {
            setLoading(false);
        }
    }
  };

  const stepVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: 0.4 }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
      <Header minimal={true} />


       <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-7xl grid lg:grid-cols-[1fr_640px] gap-8 lg:gap-20 items-start pt-10">
            
            <div className="order-1 flex flex-col space-y-6 lg:sticky lg:top-20">
                <div className="hidden lg:block space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 text-[#ED1C24] rounded-full text-[9px] font-black uppercase tracking-[0.2em]">
                        <Star className="h-2.5 w-2.5 fill-current" /> {t.join.volunteerBadge}
                    </div>
                    <h1 className="text-6xl font-black text-black leading-[0.8] tracking-tighter">
                        {t.join.becomeForce} <br />
                        <span className="text-[#ED1C24]">{t.join.forceForGood}</span>
                    </h1>
                    <p className="text-lg text-black/60 font-medium max-w-sm">
                        {t.join.volunteerLead}
                    </p>
                </div>

                <div className="hidden lg:block space-y-6 pt-10 border-t border-gray-100">
                    {[
                        { icon: Heart, text: t.join.communityImpact },
                        { icon: Star, text: t.join.professionalExperience },
                        { icon: User, text: t.join.globalNetwork }
                    ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                                <item.icon className="h-5 w-5 text-[#ED1C24]" />
                            </div>
                            <span className="font-bold text-black/80">{item.text}</span>
                        </div>
                    ))}
                </div>

                <Button asChild className="w-full lg:max-w-sm h-12 rounded-xl bg-[#ED1C24] text-white font-black hover:bg-black gap-2">
                    <Link href={`/${lang}/login`}>{t.join.logIn} <ChevronRight className="h-4 w-4" /></Link>
                </Button>
            </div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full order-2 bg-white p-6 md:p-8 rounded-[32px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] border border-gray-100 h-fit"
            >
        <div className="w-full text-left mb-8"> {/* Increased space below the header block */}
  <h1 className="text-2xl md:text-3xl font-black text-black tracking-normal uppercase leading-none">
    {t.join.volunteerFormTitle}
</h1>
    <div className="mt-3 h-1 w-12 bg-[#ED1C24] rounded-full" /> {/* Added space above the accent line */}
</div>
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div key="step1" {...stepVariants}>
                            <div className="space-y-0.5 mb-6 text-left">
                                <h2 className="text-2xl font-black text-black tracking-tighter">{t.join.personalDetails}</h2>
                                <p className="text-black/60 font-black text-[9px] uppercase tracking-widest bg-gray-50 inline-block px-2 py-0.5 rounded-full border border-gray-100">{t.join.step1of2}</p>
                            </div>

                             <form onSubmit={handleSubmit} className="space-y-6 text-left">
                                  <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-4 space-y-3">
                                    <label className="flex items-start gap-3 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={!!formData.registerOnBehalf}
                                        onChange={(e) => setFormData((prev: any) => ({ ...prev, registerOnBehalf: e.target.checked }))}
                                        className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#ED1C24] focus:ring-[#ED1C24]"
                                      />
                                      <div className="space-y-0.5">
                                        <span className="text-xs font-black text-black block">{t.join.volunteerOnBehalf}</span>
                                        <span className="text-[11px] font-medium text-gray-500 block">{t.join.volunteerOnBehalfHint}</span>
                                      </div>
                                    </label>
                                    {formData.registerOnBehalf && (
                                      <div className="pt-1 space-y-1.5">
                                        <Label className="text-[9px] font-black uppercase tracking-widest text-black/50 ml-1">
                                          {t.join.representativePhone} <span className="text-[#ED1C24] text-xs">*</span>
                                        </Label>
                                        <PhoneNumberInput
                                          countryCode={formData.payerCountry || "ET"}
                                          onCountryChange={(code) => setFormData((prev: any) => ({ ...prev, payerCountry: code, payerPhone: "" }))}
                                          localNumber={formData.payerPhone || ""}
                                          onLocalNumberChange={(val) => setFormData((prev: any) => ({ ...prev, payerPhone: val }))}
                                          required
                                        />
                                      </div>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                      {(() => {
                                          const validFields = formConfig.filter((field: any) => 
                                              field.id !== 'password' && 
                                              field.id !== 'confirmPassword' && 
                                              field.id !== 'country' && 
                                              field.id !== 'zone' && 
                                              field.id !== 'woreda' && 
                                              field.dataSource !== 'COUNTRIES'
                                          );

                                          const primaryFields = validFields.filter(f => !isOptionalVolunteerField(f));
                                          const optionalFields = validFields.filter(f => isOptionalVolunteerField(f));

                                          const renderVolunteerFormField = (field: any) => {
                                              if (field.type === 'tel') {
                                                  return (
                                                      <div key={field.id} className="space-y-1 group md:col-span-1">
                                                          <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{fieldLabel(i18nField(field), t)} {field.required && <span className="text-[#ED1C24] text-xs">*</span>}</Label>
                                                          <div className="relative">
                                                              <PhoneNumberInput
                                                                  countryCode={formData.country || "ET"}
                                                                  onCountryChange={(code) =>
                                                                      setFormData((prev: any) => ({ ...prev, country: code, phoneNumber: "" }))
                                                                  }
                                                                  localNumber={formData.phoneNumber}
                                                                  onLocalNumberChange={(val) => {
                                                                      setFormData((prev: any) => ({ ...prev, phoneNumber: val }));
                                                                      if (phoneExists) setPhoneExists(false);
                                                                  }}
                                                                  onBlur={handlePhoneBlur}
                                                                  required={field.required}
                                                              />
                                                              {checkingPhone && (
                                                                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                                                                      <span className="text-[9px] font-bold text-black/40">{t.join.checking}</span>
                                                                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-[#ED1C24] border-t-transparent" />
                                                                  </div>
                                                              )}
                                                          </div>
                                                          {phoneExists && (
                                                              <div className="mt-1 flex flex-col gap-1.5 p-2.5 bg-red-50 rounded-lg border border-red-100 text-left">
                                                                  <span className="text-[10px] font-bold text-[#ED1C24]">{t.join.phoneRegistered}</span>
                                                                  <button
                                                                      type="button"
                                                                      onClick={() => router.push(`/${lang}/login`)}
                                                                      className="text-left text-[9px] font-black text-black hover:text-[#ED1C24] uppercase tracking-wider underline transition-colors"
                                                                  >
                                                                      {t.join.loginNow}
                                                                  </button>
                                                              </div>
                                                          )}
                                                      </div>
                                                  );
                                              }

                                              if (field.dataSource === 'REGIONS') {
                                                  return (
                                                      <>
                                                          <div key={`${field.id}-country`} className="space-y-1 group md:col-span-1">
                                                              <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{t.fields.labels.country} <span className="text-[#ED1C24] text-xs">*</span></Label>
                                                              <div className="relative">
                                                                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-black/20 group-focus-within:text-[#ED1C24] transition-colors">
                                                                      <Globe className="h-4 w-4" />
                                                                  </div>
                                                                  <select 
                                                                      id="country" 
                                                                      className="flex h-10 w-full rounded-lg bg-gray-50 border-none px-12 py-2 text-xs font-bold focus:ring-2 focus:ring-[#ED1C24]/10 appearance-none text-black"
                                                                      value={formData.country}
                                                                      onChange={handleChange}
                                                                  >
                                                                      {ALL_COUNTRIES.map(c => (
                                                                          <option key={c.code} value={c.code}>{c.name}</option>
                                                                      ))}
                                                                  </select>
                                                              </div>
                                                          </div>
                                                          
                                                          {formData.country === 'ET' && (
                                                              <div key={`${field.id}-region`} className="space-y-1 group md:col-span-1">
                                                                  <Label htmlFor={field.id} className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{fieldLabel(i18nField(field), t)} {field.required && !isOptionalVolunteerField(field) && <span className="text-red-500">*</span>}</Label>
                                                                  <div className="relative">
                                                                      <select 
                                                                          id={field.id} 
                                                                          required={field.required} 
                                                                          className="flex h-10 w-full rounded-lg bg-gray-50 border-none px-6 py-2 text-xs font-bold focus:ring-2 focus:ring-[#ED1C24]/10 appearance-none relative text-black"
                                                                          value={formData.region}
                                                                          onChange={handleChange}
                                                                      >
                                                                          <option value="" disabled>{fieldPlaceholder(i18nField(field), t)}</option>
                                                                          {REGIONS.map(r => (
                                                                              <option key={r.value} value={r.value}>{r.name}</option>
                                                                          ))}
                                                                      </select>
                                                                  </div>
                                                              </div>
                                                          )}
                                                          {formData.country === 'ET' && !formData.region && <div className="hidden md:block" />}

                                                          {formData.country === 'ET' && formData.region && !zonelessZoneId(REGION_MAP_VALUE_TO_ID[formData.region]) && (
                                                              <motion.div key={`${field.id}-zone`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-1 group md:col-span-1">
                                                                  <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{t.fields.labels.zone} <span className="text-[#ED1C24] text-xs">*</span></Label>
                                                                  <select 
                                                                      id="zone" 
                                                                      required
                                                                      className="flex h-10 w-full rounded-lg bg-gray-50 border-none px-6 py-2 text-xs font-bold focus:ring-2 focus:ring-[#ED1C24]/10 appearance-none text-black"
                                                                      value={formData.zone}
                                                                      onChange={handleChange}
                                                                  >
                                                                      <option value="">{t.fields.placeholders.zone}</option>
                                                                      {zones.map(z => (
                                                                          <option key={z.id} value={z.id}>{z.name}</option>
                                                                      ))}
                                                                  </select>
                                                              </motion.div>
                                                          )}
                                                          {formData.country === 'ET' && formData.region && !formData.zone && <div className="hidden md:block" />}

                                                          {formData.country === 'ET' && formData.zone && (
                                                              <motion.div key={`${field.id}-woreda`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-1 group md:col-span-1">
                                                                  <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{t.fields.labels.woreda} <span className="text-[#ED1C24] text-xs">*</span></Label>
                                                                  <select 
                                                                      id="woreda" 
                                                                      required
                                                                      className="flex h-10 w-full rounded-lg bg-gray-50 border-none px-6 py-2 text-xs font-bold focus:ring-2 focus:ring-[#ED1C24]/10 appearance-none text-black"
                                                                      value={formData.woreda}
                                                                      onChange={handleChange}
                                                                  >
                                                                      <option value="">{t.fields.placeholders.woreda}</option>
                                                                      {woredas.map(w => (
                                                                          <option key={w.id} value={w.id}>{w.name}</option>
                                                                      ))}
                                                                  </select>
                                                              </motion.div>
                                                          )}

                                                          {formData.country !== 'ET' && (
                                                              <div key={`${field.id}-intl`} className="space-y-1 group md:col-span-1">
                                                                  <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{t.fields.labels.internationalAddress} <span className="text-[#ED1C24] text-xs">*</span></Label>
                                                                  <Input 
                                                                      id="internationalAddress" 
                                                                      className="h-10 rounded-lg bg-gray-50 border-none font-bold placeholder:text-black/30 text-black focus:ring-2 focus:ring-[#ED1C24]/10 px-6 transition-all text-xs" 
                                                                      placeholder={t.fields.placeholders.internationalAddress} 
                                                                      value={formData.internationalAddress} 
                                                                      onChange={handleChange} 
                                                                      required
                                                                  />
                                                              </div>
                                                          )}
                                                      </>
                                                  );
                                              }

                                              const fieldIdLower = (field.id || "").toLowerCase();
                                              const fieldLabelLower = (field.label || "").toLowerCase();

                                              // Registration Date (Auto-captured, read-only)
                                              if (fieldIdLower.includes("registration") || fieldLabelLower.includes("registration")) {
                                                  return (
                                                      <RegistrationDateDisplay 
                                                          key={field.id} 
                                                          label={fieldLabel(i18nField(field), t)} 
                                                          dateStr={formData.registrationDate || new Date().toISOString().split("T")[0]} 
                                                      />
                                                  );
                                              }

                                              // Date of Birth (Day, Month, Year Date Picker)
                                              if (
                                                  fieldIdLower.includes("birth") || 
                                                  fieldIdLower.includes("dob") || 
                                                  fieldLabelLower.includes("birth") || 
                                                  fieldLabelLower.includes("dob") || 
                                                  field.type === "date"
                                              ) {
                                                  return (
                                                      <div key={field.id} className="space-y-1 group md:col-span-1">
                                                          <Label htmlFor={field.id} className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">
                                                              {fieldLabel(i18nField(field), t)} {field.required && <span className="text-red-500">*</span>}
                                                          </Label>
                                                          <DateOfBirthPicker 
                                                              id={field.id} 
                                                              value={formData[field.id] || ""} 
                                                              required={field.required} 
                                                              onChange={(val) => setFormData((prev: any) => ({ ...prev, [field.id]: val }))} 
                                                          />
                                                      </div>
                                                  );
                                              }

                                              return (
                                                  <div key={field.id} className="space-y-1 group md:col-span-1">
                                                      <Label htmlFor={field.id} className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{fieldLabel(i18nField(field), t)} {field.required && !isOptionalVolunteerField(field) && <span className="text-red-500">*</span>}</Label>
                                                      <div className="relative">
                                                          {field.type === 'select' ? (
                                                              <select 
                                                                  id={field.id} 
                                                                  required={field.required} 
                                                                  className="flex h-10 w-full rounded-lg bg-gray-50 border-none px-6 py-2 text-xs font-bold focus:ring-2 focus:ring-[#ED1C24]/10 appearance-none relative text-black"
                                                                  value={formData[field.id] || ""}
                                                                  onChange={handleChange}
                                                              >
                                                                  <option value="" disabled>{fieldPlaceholder(i18nField(field), t) || t.fields.placeholders.select}</option>
                                                                  {(
                                                                      (field.dataSource === 'GENDER' || (field.id || '').toLowerCase() === 'gender')
                                                                          ? GENDER_OPTIONS :
                                                                      ((field.id || '').toLowerCase() === 'area')
                                                                          ? [{ label: "URBAN", value: "URBAN" }, { label: "RURAL", value: "RURAL" }] :
                                                                      (field.options || [])
                                                                  ).map((opt: any, i: number) => (
                                                                      <option key={i} value={opt.value}>{optionLabel(opt, t)}</option>
                                                                  ))}
                                                              </select>
                                                          ) : (
                                                              <Input 
                                                                  id={field.id} 
                                                                  type={field.type} 
                                                                  required={field.required} 
                                                                  className="h-10 rounded-lg bg-gray-50 border-none font-bold placeholder:text-black/30 text-black focus:ring-2 focus:ring-[#ED1C24]/10 px-6 transition-all text-left text-xs" 
                                                                  placeholder={fieldPlaceholder(i18nField(field), t)} 
                                                                  value={formData[field.id] || ""} 
                                                                  onChange={handleChange} 
                                                              />
                                                          )}
                                                      </div>

                                                      {isEducationLevelField(field) && formData[field.id] === EDUCATION_OTHER && (
                                                        <Input
                                                          id={`${field.id}Other`}
                                                          required
                                                          className="mt-2 h-10 rounded-lg bg-gray-50 border-none font-bold placeholder:text-black/30 text-black focus:ring-2 focus:ring-[#ED1C24]/10 px-6 transition-all text-xs"
                                                          placeholder={t.fields.placeholders.educationOther}
                                                          value={formData[`${field.id}Other`] || ""}
                                                          onChange={handleChange}
                                                        />
                                                      )}
                                                  </div>
                                              );
                                          };

                                          return (
                                              <>
                                                  {/* Primary Fields */}
                                                  {primaryFields.map(renderVolunteerFormField)}

                                                  {/* Always display auto-captured Registration Date if not already in formConfig */}
                                                  {!formConfig.some((f: any) => 
                                                      (f.id || "").toLowerCase().includes("registration") || 
                                                      (f.label || "").toLowerCase().includes("registration")
                                                  ) && (
                                                      <RegistrationDateDisplay 
                                                          dateStr={formData.registrationDate || new Date().toISOString().split("T")[0]} 
                                                      />
                                                  )}

                                                  {/* Explicit Password Fields */}
                                                  <div className="space-y-1 group md:col-span-1">
                                                      <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{t.join.createPassword} <span className="text-[#ED1C24] text-xs">*</span></Label>
                                                      <div className="relative">
                                                          <Input id="password" type={showPassword ? "text" : "password"} required className="h-10 rounded-lg bg-gray-50 border-none font-bold text-black px-6 pr-12 focus:ring-2 focus:ring-[#ED1C24]/10 transition-all text-xs" placeholder="••••••••" value={formData.password} onChange={handleChange} />
                                                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-black/20 hover:text-black transition-colors">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                                                      </div>
                                                  </div>

                                                  <div className="space-y-1 group md:col-span-1">
                                                      <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1 group-focus-within:text-[#ED1C24] transition-colors">{t.join.confirmPassword} <span className="text-[#ED1C24] text-xs">*</span></Label>
                                                      <div className="relative">
                                                          <Input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} required className="h-10 rounded-lg bg-gray-50 border-none font-bold text-black px-6 pr-12 focus:ring-2 focus:ring-[#ED1C24]/10 transition-all text-xs" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} />
                                                          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-black/20 hover:text-black transition-colors">{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                                                      </div>
                                                  </div>

                                                  {/* Collapsible Additional Details for Volunteers */}
                                                  {optionalFields.length > 0 && (
                                                      <div className="md:col-span-2 pt-2">
                                                          <button
                                                              type="button"
                                                              onClick={() => setShowMoreDetails(!showMoreDetails)}
                                                              className={cn(
                                                                  "w-full flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 text-left cursor-pointer",
                                                                  showMoreDetails
                                                                      ? "bg-red-50/50 border-[#ED1C24]/30 shadow-sm"
                                                                      : "bg-white border-gray-200 hover:border-[#ED1C24]/40 hover:bg-gray-50/60"
                                                              )}
                                                          >
                                                              <div className="flex items-center gap-3">
                                                                  <div className={cn(
                                                                      "w-7 h-7 rounded-lg flex items-center justify-center transition-colors shrink-0",
                                                                      showMoreDetails ? "bg-[#ED1C24] text-white" : "bg-gray-100 text-gray-600"
                                                                  )}>
                                                                      {showMoreDetails ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                                                                  </div>
                                                                  <div>
                                                                      <div className="flex items-center gap-2">
                                                                          <span className="text-xs font-black uppercase tracking-wider text-black block">
                                                                              {showMoreDetails ? t.join.hideDetails : t.join.addDetails}
                                                                          </span>
                                                                          {!showMoreDetails && optionalFields.some(f => formData[f.id]) && (
                                                                              <span className="text-[9px] font-black uppercase bg-red-100 text-[#ED1C24] px-2 py-0.5 rounded-full">
                                                                                  {t.join.detailsEntered}
                                                                              </span>
                                                                          )}
                                                                      </div>
                                                                      <span className="text-[10px] text-gray-500 font-medium">
                                                                          {t.join.volunteerOptionalHint}
                                                                      </span>
                                                                  </div>
                                                              </div>
                                                              <ChevronDown className={cn(
                                                                  "h-4 w-4 text-gray-400 transition-transform duration-200 shrink-0",
                                                                  showMoreDetails && "rotate-180 text-[#ED1C24]"
                                                              )} />
                                                          </button>

                                                          <AnimatePresence>
                                                              {showMoreDetails && (
                                                                  <motion.div
                                                                      initial={{ opacity: 0, height: 0 }}
                                                                      animate={{ opacity: 1, height: "auto" }}
                                                                      exit={{ opacity: 0, height: 0 }}
                                                                      transition={{ duration: 0.25 }}
                                                                      className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 pt-4 overflow-hidden"
                                                                  >
                                                                      {optionalFields.map(renderVolunteerFormField)}
                                                                  </motion.div>
                                                              )}
                                                          </AnimatePresence>
                                                      </div>
                                                  )}
                                              </>
                                          );
                                      })()}
                                  </div>

                                  {error && <div className="bg-red-50 text-[#ED1C24] p-2 rounded-lg text-[10px] font-bold text-center border border-red-100 italic">{error}</div>}
                                  <Button type="submit" className="w-full h-12 bg-[#ED1C24] hover:bg-black text-white rounded-xl text-base font-black shadow-lg shadow-red-500/15 transition-all flex items-center justify-center gap-2">{t.join.continue} <ChevronRight className="h-4 w-4" /></Button>
                             </form>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="step2" {...stepVariants}>
                             <div className="space-y-0.5 mb-6 text-left">
                                <h2 className="text-2xl font-black text-black tracking-tighter">{t.join.engagementTitle}</h2>
                                <p className="text-black/60 font-black text-[9px] uppercase tracking-widest bg-gray-50 inline-block px-2 py-0.5 rounded-full border border-gray-100">{t.join.step2of2}</p>
                             </div>

                             <form onSubmit={handleSubmit} className="space-y-8 text-left">
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#ED1C24] ml-1">{t.join.engagementAreas} <span className="text-red-500">*</span></Label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {ENGAGEMENT_AREAS.map((area) => (
                                            <div key={area} onClick={() => toggleEngagementArea(area)} className={cn("flex items-center gap-2.5 p-3 rounded-xl border transition-all cursor-pointer group", formData.engagementAreas.includes(area) ? "bg-black border-black text-white shadow-md" : "bg-gray-50/50 border-gray-100 text-black/60 hover:border-black/10 hover:bg-white")}>
                                                <div className={cn("w-4 h-4 rounded flex items-center justify-center border-2 transition-all", formData.engagementAreas.includes(area) ? "border-white bg-white" : "border-gray-200")}>{formData.engagementAreas.includes(area) && <Check className="h-3 w-3 text-black" strokeWidth={4} />}</div>
                                                <span className="text-[11px] font-bold leading-tight">{(t.join.engagement as Record<string, string>)[area] || area}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {formData.engagementAreas.includes("Other Services") && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                            <div className="space-y-1">
                                                <Label className="text-[9px] font-black uppercase tracking-widest text-black/40 ml-1">{t.join.specifyInterest}</Label>
                                                <Input id="otherEngagementArea" placeholder={t.join.interestPlaceholder} className="h-10 rounded-lg bg-gray-50 border-none font-bold text-black px-6 focus:ring-2 focus:ring-[#ED1C24]/10 mt-1 text-xs" value={formData.otherEngagementArea} onChange={handleChange} />
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1"><Label htmlFor="skills" className="text-[9px] font-black uppercase tracking-widest ml-1 text-black/40">{t.join.keySkills}</Label><Input id="skills" placeholder={t.join.skillsPlaceholder} className="h-10 rounded-lg bg-gray-50 border-none font-bold placeholder:text-black/30 text-black px-6 focus:ring-2 focus:ring-[#ED1C24]/10 transition-all text-xs" value={formData.skills} onChange={handleChange} /></div>
                                    <div className="space-y-1"><Label htmlFor="interests" className="text-[9px] font-black uppercase tracking-widest ml-1 text-black/40">{t.join.primaryInterests}</Label><Input id="interests" placeholder={t.join.interestsPlaceholder} className="h-10 rounded-lg bg-gray-50 border-none font-bold placeholder:text-black/30 text-black px-6 focus:ring-2 focus:ring-[#ED1C24]/10 transition-all text-xs" value={formData.interests} onChange={handleChange} /></div>
                                </div>
                                {error && <div className="bg-red-50 text-[#ED1C24] p-3 rounded-xl text-xs font-bold text-center border border-red-100 italic">{error}</div>}
                                <div className="flex gap-3 pt-1">
                                    <Button type="button" variant="ghost" className="h-12 rounded-xl font-black px-6 text-black/40 hover:text-black text-sm" onClick={() => setStep(1)} disabled={loading}>{t.join.back}</Button>
                                    <Button type="submit" className="flex-1 h-12 bg-[#ED1C24] hover:bg-black text-white rounded-xl text-base font-black shadow-lg shadow-red-500/15 transition-all flex items-center justify-center gap-2" disabled={loading}>{loading ? t.join.processing : t.join.joinRedCross} <CheckCircle className="h-4 w-4 ml-1" /></Button>
                                 </div>
                             </form>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div key="step3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8 space-y-6">
                            <div className="mx-auto h-20 w-20 bg-green-50 rounded-[32px] flex items-center justify-center shadow-inner relative"><CheckCircle className="h-10 w-10 text-green-500" strokeWidth={3} /><div className="absolute -inset-2 rounded-[36px] border-2 border-green-100 animate-ping opacity-20" /></div>
                            <div className="space-y-3"><h2 className="text-3xl font-black text-black tracking-tighter">{t.join.welcomeVolunteer}</h2><p className="text-black/60 font-medium text-base leading-relaxed max-w-sm mx-auto">{t.join.volunteerSuccess}</p></div>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                              <Link href={`/${lang}/dashboard`}>
                                <Button className="h-14 bg-[#ED1C24] hover:bg-black text-white rounded-2xl px-8 text-base font-black shadow-xl shadow-red-500/20 transition-all flex items-center justify-center gap-2">
                                  {t.join.goToDashboard} <ChevronRight className="h-5 w-5" />
                                </Button>
                              </Link>
                              <Link href={`/${lang}/home`}>
                                <Button variant="outline" className="h-14 border-gray-200 hover:bg-gray-50 text-black rounded-2xl px-8 text-base font-black transition-all">
                                  {t.join.backToHome}
                                </Button>
                              </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
       </main>

       <footer className="relative z-10 px-6 py-10 text-center border-t border-gray-50 mt-10">
            <p className="text-[10px] font-black text-black/20 uppercase tracking-[0.4em]"> {t.join.footer} </p>
       </footer>
    </div>
  );
}
