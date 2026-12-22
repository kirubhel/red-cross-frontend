"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, 
  Users, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  LogOut,
  Send,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Briefcase,
  MessageSquare,
  Trash2,
  ExternalLink,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import api from "@/lib/api";

type VolunteerRequest = {
  id: string;
  organization_id: string;
  headcount: number;
  activities_skills: string;
  status: string;
  created_at: string;
  men_count: number;
  women_count: number;
  min_experience: number;
  qualifications: string;
  payment_amount: number;
  payment_status: string;
  activities: { name: string; count: number }[];
  payment_proof_url?: string;
  title?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  duration_days?: number;
  mou_url?: string;
  other_services?: string;
};

type Assignment = {
  id: string;
  volunteer_name: string;
  volunteer_id: string;
  status: string;
  assigned_at: string;
  hours_worked?: number;
  start_date?: string;
  end_date?: string;
  rated?: boolean;
  vol_first_name?: string;
  vol_father_name?: string;
  volFirstName?: string;
  volFatherName?: string;
};

function assignmentName(assignment: Assignment) {
  const first = assignment.vol_first_name || assignment.volFirstName || "";
  const father = assignment.vol_father_name || assignment.volFatherName || "";
  const combined = `${first} ${father}`.trim();
  return combined || assignment.volunteer_name || "Unknown Volunteer";
}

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

const StatusBadge = ({ status }: { status: string }) => {
  const styles = {
    PENDING: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    APPROVED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    REJECTED: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    COMPLETED: "bg-blue-500/10 text-blue-500 border-blue-500/20"
  };
  
  const icons = {
    PENDING: <Clock className="h-3 w-3" />,
    APPROVED: <CheckCircle2 className="h-3 w-3" />,
    REJECTED: <AlertCircle className="h-3 w-3" />,
    COMPLETED: <ShieldCheck className="h-3 w-3" />
  };

  const key = status.toUpperCase() as keyof typeof styles;
  
  return (
    <div className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${styles[key] || styles.PENDING}`}>
      {icons[key] || icons.PENDING}
      {status}
    </div>
  );
};

export default function OrganizationPortal() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<VolunteerRequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [headcount, setHeadcount] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [menCount, setMenCount] = useState("");
  const [womenCount, setWomenCount] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activities, setActivities] = useState<{ name: string; count: number }[]>([
    { name: "", count: 1 }
  ]);
  const [volunteerType, setVolunteerType] = useState("General Volunteer");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [otherServicesText, setOtherServicesText] = useState<string>("");
  const [mouUrl, setMouUrl] = useState<string>("");
  const [mouFileName, setMouFileName] = useState<string>("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [tempPayload, setTempPayload] = useState<any>(null);
  
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "requests" | "profile" | "support">("dashboard");

  // Organization Profile State
  const [profile, setProfile] = useState<any>(null);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Request Details State
  const [selectedRequest, setSelectedRequest] = useState<VolunteerRequest | null>(null);

  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState<VolunteerRequest | null>(null);
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [applications, setApplications] = useState<Assignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(false);

  // Volunteer Evaluation / Rating Modal State
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [evaluatingAssignment, setEvaluatingAssignment] = useState<Assignment | null>(null);
  const [evalPunctuality, setEvalPunctuality] = useState(5);
  const [evalSkills, setEvalSkills] = useState(5);
  const [evalTeamwork, setEvalTeamwork] = useState(5);
  const [evalConduct, setEvalConduct] = useState(5);
  const [evalOverall, setEvalOverall] = useState(5);
  const [evalHoursWorked, setEvalHoursWorked] = useState(8);
  const [evalOutcome, setEvalOutcome] = useState("EXCELLENT");
  const [evalFeedback, setEvalFeedback] = useState("");
  const [evalCertificateIssued, setEvalCertificateIssued] = useState(true);
  const [submittingEvaluation, setSubmittingEvaluation] = useState(false);

  // Support Messaging State
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [supportCategory, setSupportCategory] = useState("Volunteer Request Assistance");
  const [supportPriority, setSupportPriority] = useState("NORMAL");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportContent, setSupportContent] = useState("");
  const [sendingSupport, setSendingSupport] = useState(false);
  const [supportMessages, setSupportMessages] = useState<any[]>([
    {
      id: "msg-1",
      subject: "Volunteer Allocation Inquiry",
      category: "Volunteer Request Assistance",
      priority: "NORMAL",
      content: "Greetings Admin, we have submitted a request for 30 volunteers for Meskel Square First Aid. Kindly let us know once approved.",
      status: "ADMIN REVIEWING",
      created_at: "Aug 2, 2026 10:15 AM"
    }
  ]);

  const handleSendSupportMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject || !supportContent) return;
    setSendingSupport(true);
    try {
      const newMessage = {
        id: `msg-${Date.now()}`,
        subject: supportSubject,
        category: supportCategory,
        priority: supportPriority,
        content: supportContent,
        status: "OPEN",
        created_at: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
      };
      setSupportMessages([newMessage, ...supportMessages]);
      toast.success("Support message sent to ERCS Admin team!");
      setSupportSubject("");
      setSupportContent("");
      setShowSupportForm(false);
    } catch (err) {
      toast.error("Failed to send support message");
    } finally {
      setSendingSupport(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const role = localStorage.getItem("user_role");
    
    if (!token || (role !== "ORGANIZATION" && role !== "8" && role !== "MEMBER" && role !== "6")) {
      router.push("/login");
      return;
    }

    fetchPortalData();
    fetchProfile();
  }, []);

  useEffect(() => {
    const total = (Number(menCount) || 0) + (Number(womenCount) || 0);
    setHeadcount(total > 0 ? total.toString() : "");
  }, [menCount, womenCount]);

  useEffect(() => {
    if (showForm || selectedRequest) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; }
  }, [showForm, selectedRequest]);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/organizations/me");
      setProfile(res.data.organization);
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    }
  };

  const fetchPortalData = async () => {
    try {
      const res = await api.get("/organizations/requests");
      setRequests(res.data.requests || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      // toast.error("Failed to load portal data");
      setLoading(false);
    }
  };

  const calculateMissionDays = (start: string, end: string) => {
    if (!start || !end) return 1;
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 1;
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menCount || !womenCount || !qualifications) {
      toast.error("Please fill in men/women counts and qualifications");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Please specify both Start Date and End Date for the mission");
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      toast.error("End Date cannot be earlier than Start Date");
      return;
    }

    const activitiesSum = activities.reduce((acc, curr) => acc + (curr.count || 0), 0);
    if (activitiesSum > Number(headcount)) {
      toast.error(`Activity breakdown sum (${activitiesSum}) cannot exceed total headcount (${headcount})`);
      return;
    }

    const durationDays = calculateMissionDays(startDate, endDate);
    const ratePerDay = profile?.rate_per_volunteer || 500;
    const totalCost = Number(headcount) * ratePerDay * durationDays;

    const combinedActivities = selectedAreas.includes("Other Services") && otherServicesText.trim()
      ? [...selectedAreas.filter(a => a !== "Other Services"), `Other Services: ${otherServicesText.trim()}`].join(", ")
      : selectedAreas.join(", ");

    const payload = {
      headcount: Number(headcount),
      activities_skills: combinedActivities,
      other_services: otherServicesText.trim(),
      men_count: Number(menCount),
      women_count: Number(womenCount),
      min_experience: Number(minExperience),
      qualifications,
      activities,
      volunteer_type: volunteerType,
      title: title || combinedActivities || "Volunteer Mission",
      description,
      start_date: startDate,
      end_date: endDate,
      duration_days: durationDays,
      payment_amount: totalCost,
      mou_url: mouUrl
    };

    setTempPayload(payload);
    setShowConfirmModal(true);
  };

  const confirmSubmitRequest = async () => {
    if (!tempPayload) return;
    setSubmitting(true);
    try {
      await api.post("/organizations/requests", tempPayload);
      toast.success("Volunteer request created!");
      setShowForm(false);
      setShowConfirmModal(false);
      
      // Reset
      setHeadcount("");
      setQualifications("");
      setMenCount("");
      setWomenCount("");
      setMinExperience("");
      setStartDate("");
      setEndDate("");
      setVolunteerType("General Volunteer");
      setActivities([{ name: "", count: 1 }]);
      setSelectedAreas([]);
      setOtherServicesText("");
      setMouUrl("");
      setMouFileName("");
      setTitle("");
      setDescription("");
      
      fetchPortalData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEvaluation = (assignment: Assignment) => {
    setEvaluatingAssignment(assignment);
    setEvalOverall(5);
    setEvalPunctuality(5);
    setEvalSkills(5);
    setEvalTeamwork(5);
    setEvalConduct(5);
    setEvalHoursWorked(assignment.hours_worked || 8);
    setEvalOutcome("EXCELLENT");
    setEvalFeedback("");
    setEvalCertificateIssued(true);
    setShowEvaluationModal(true);
  };

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluatingAssignment || !selectedRequest) return;
    setSubmittingEvaluation(true);
    try {
      await api.put("/organizations/volunteers/evaluate", {
        assignment_id: evaluatingAssignment.id,
        volunteer_id: evaluatingAssignment.volunteer_id,
        request_id: selectedRequest.id,
        organization_id: profile?.id,
        hours_worked: Number(evalHoursWorked) || 8,
        punctuality: Number(evalPunctuality),
        skills: Number(evalSkills),
        teamwork: Number(evalTeamwork),
        conduct: Number(evalConduct),
        overall: Number(evalOverall),
        outcome: evalOutcome,
        feedback: evalFeedback,
        certificate_issued: evalCertificateIssued
      });
      toast.success("Volunteer performance evaluation submitted successfully!");
      setAssignments(prev => prev.map(a => a.id === evaluatingAssignment.id ? { ...a, status: "COMPLETED", rated: true } : a));
      setShowEvaluationModal(false);
      setEvaluatingAssignment(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit evaluation");
    } finally {
      setSubmittingEvaluation(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      await api.put("/organizations", profile);
      toast.success("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const addActivity = () => {
    setActivities([...activities, { name: "", count: 1 }]);
  };

  const removeActivity = (index: number) => {
    setActivities(activities.filter((_, i) => i !== index));
  };

  const updateActivity = (index: number, field: "name" | "count", value: string | number) => {
    const newActivities = [...activities];
    newActivities[index] = { ...newActivities[index], [field]: value };
    setActivities(newActivities);
  };

  const handleViewDetails = async (req: VolunteerRequest) => {
    setSelectedRequest(req);
    setLoadingAssignments(true);
    try {
      const [assignRes, appRes] = await Promise.all([
        api.get(`/organizations/requests/assignments?request_id=${req.id}`).catch(() => ({ data: { assignments: [] } })),
        api.get(`/organizations/requests/applications?request_id=${req.id}`).catch(() => ({ data: { assignments: [] } })),
      ]);
      setAssignments(assignRes.data.assignments || []);
      setApplications(appRes.data.assignments || []);
    } catch (err) {
      console.error("Failed to load assignments", err);
      setAssignments([]);
      setApplications([]);
    } finally {
      setLoadingAssignments(false);
    }
  };

  const handleSubmitPayment = async () => {
    if (!paymentRequest) return;
    setSubmittingPayment(true);
    try {
      // The server charges the amount stored on the request and returns the ArifPay checkout page.
      const response = await api.post("/organizations/requests/pay", { request_id: paymentRequest.id });
      const url = response?.data?.payment_url;
      if (!url) {
        toast.error("ArifPay did not return a checkout page. Please try again.");
        return;
      }
      window.location.href = url;
    } catch (err: any) {
      console.error("Payment initiation error:", err);
      const data = err?.response?.data;
      const message = typeof data === "string" ? data : data?.message || data?.error;
      toast.error(message?.trim() || "Could not start the ArifPay payment. Please try again.");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleOnboard = async (assignmentId: string) => {
    try {
      await api.put("/organizations/volunteers/onboard", {
        assignment_id: assignmentId
      });
      toast.success("Volunteer onboarded successfully!");
      setAssignments(assignments.map(a => a.id === assignmentId ? { ...a, status: "ONBOARDED" } : a));
    } catch (err) {
      toast.error("Failed to onboard volunteer");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360, scale: [1, 1.2, 1] }} 
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="relative"
        >
          <div className="h-16 w-16 border-t-4 border-r-4 border-[#ED1C24] rounded-full" />
          <Plus className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#ED1C24]" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col md:flex-row overflow-hidden">
      {/* Aesthetic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-[#ED1C24]/5 rounded-full blur-[120px] opacity-20" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] opacity-10" />
      </div>

      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 p-8 flex flex-col z-10">
        <div className="flex items-center gap-3 mb-16">
          <div className="bg-[#ED1C24] p-2 rounded-xl group hover:scale-110 transition-transform cursor-pointer">
            <Plus className="h-6 w-6 text-white" strokeWidth={4} />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xl tracking-tighter leading-none text-slate-900">ERCS PORTAL</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#ED1C24]">Organization Management</span>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center justify-between p-4 rounded-2xl font-black text-sm transition-all group ${activeTab === 'dashboard' ? 'bg-[#ED1C24] text-white shadow-lg shadow-[#ED1C24]/20' : 'text-slate-400 hover:bg-slate-50 hover:text-[#ED1C24]'}`}
          >
            <span className="flex items-center gap-3">
              <Layers className="h-5 w-5" /> Dashboard
            </span>
            <ChevronRight className={`h-4 w-4 transition-transform ${activeTab === 'dashboard' ? 'group-hover:translate-x-1' : 'opacity-0'}`} />
          </button>
          
          <button 
            onClick={() => setActiveTab("requests")}
            className={`w-full flex items-center justify-between p-4 rounded-2xl font-black text-sm transition-all group ${activeTab === 'requests' ? 'bg-[#ED1C24] text-white shadow-lg shadow-[#ED1C24]/20' : 'text-slate-400 hover:bg-slate-50 hover:text-[#ED1C24]'}`}
          >
            <span className="flex items-center gap-3">
              <Briefcase className="h-5 w-5" /> Manage Requests
            </span>
            <ChevronRight className={`h-4 w-4 transition-transform ${activeTab === 'requests' ? 'group-hover:translate-x-1' : 'opacity-0'}`} />
          </button>

          <button 
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center justify-between p-4 rounded-2xl font-black text-sm transition-all group ${activeTab === 'profile' ? 'bg-[#ED1C24] text-white shadow-lg shadow-[#ED1C24]/20' : 'text-slate-400 hover:bg-slate-50 hover:text-[#ED1C24]'}`}
          >
            <span className="flex items-center gap-3">
              <Building2 className="h-5 w-5" /> Profile Settings
            </span>
            <ChevronRight className={`h-4 w-4 transition-transform ${activeTab === 'profile' ? 'group-hover:translate-x-1' : 'opacity-0'}`} />
          </button>

          <button 
            onClick={() => setActiveTab("support")}
            className={`w-full flex items-center justify-between p-4 rounded-2xl font-black text-sm transition-all group ${activeTab === 'support' ? 'bg-[#ED1C24] text-white shadow-lg shadow-[#ED1C24]/20' : 'text-slate-400 hover:bg-slate-50 hover:text-[#ED1C24]'}`}
          >
            <span className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5" /> Support
            </span>
            <ChevronRight className={`h-4 w-4 transition-transform ${activeTab === 'support' ? 'group-hover:translate-x-1' : 'opacity-0'}`} />
          </button>
        </nav>

        <button 
          onClick={handleLogout}
          className="mt-8 flex items-center gap-3 p-4 text-rose-500 hover:bg-rose-500/10 rounded-2xl font-black text-sm transition-all group border border-transparent hover:border-rose-500/20"
        >
          <LogOut className="h-5 w-5 group-hover:-translate-x-1 transition-transform" /> Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto z-10 bg-[#F8F9FA]">
        <div className="max-w-6xl mx-auto space-y-12 pb-20">
          
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-2 text-slate-900">
                    Mission <span className="text-[#ED1C24]">Control</span>
                  </h1>
                  <p className="text-slate-400 font-bold">Manage your humanitarian volunteer requests and impact.</p>
                </div>
                <Button 
                  onClick={() => setShowForm(true)}
                  className="h-16 px-8 bg-[#ED1C24] hover:bg-slate-900 text-white rounded-2xl font-black tracking-widest uppercase text-xs flex items-center gap-2 group transition-all shadow-xl shadow-[#ED1C24]/20"
                >
                  <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform" /> New Volunteer Request
                </Button>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: "Active Requests", value: requests.filter(r => r.status === 'PENDING' || r.status === 'APPROVED').length, icon: <Clock className="text-amber-500" />, trend: "+2 this month" },
                  { label: "Total Missions", value: requests.length, icon: <TrendingUp className="text-emerald-500" />, trend: "Goal: 20" },
                  { label: "Volunteers Needed", value: requests.reduce((acc, r) => acc + (r.status === 'PENDING' ? r.headcount : 0), 0), icon: <Users className="text-[#ED1C24]" />, trend: "Across 4 regions" }
                ].map((stat, i) => (
                  <div key={i} className="bg-white border border-slate-200 p-8 rounded-[32px] group hover:border-[#ED1C24]/30 transition-all shadow-sm hover:shadow-xl hover:shadow-[#ED1C24]/5">
                    <div className="flex items-center justify-between mb-6">
                      <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-[#ED1C24]/10 transition-colors">
                        {stat.icon}
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">{stat.trend}</span>
                    </div>
                    <div className="text-4xl font-black tracking-tighter mb-1 text-slate-900">{stat.value}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent Requests Summary */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black tracking-tighter uppercase tracking-widest text-[#ED1C24]">Recent Requests</h3>
                  <Button variant="ghost" onClick={() => setActiveTab('requests')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-[#ED1C24]">View All</Button>
                </div>
                <div className="h-px bg-slate-200 w-full" />

                {requests.length === 0 ? (
                  <div className="bg-white border border-dashed border-slate-200 rounded-[40px] p-20 text-center shadow-sm">
                    <div className="h-20 w-20 bg-slate-50 rounded-3xl mx-auto flex items-center justify-center mb-6">
                      <Briefcase className="h-10 w-10 text-slate-200" />
                    </div>
                    <h4 className="text-2xl font-black tracking-tight mb-2 text-slate-900">No active requests</h4>
                    <p className="text-slate-400 font-medium max-w-sm mx-auto">You haven't submitted any volunteer requests yet.</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {requests.slice(0, 3).map((request) => (
                      <div key={request.id} className="bg-white border border-slate-100 p-6 rounded-[32px] flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-6">
                          <div className="h-12 w-12 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
                             <span className="text-lg font-black text-slate-900">{request.headcount}</span>
                          </div>
                          <div>
                            <StatusBadge status={request.status} />
                            <h4 className="font-black text-slate-900">{request.activities_skills}</h4>
                          </div>
                        </div>
                        <Button variant="outline" onClick={() => setActiveTab('requests')} className="rounded-xl font-black text-[10px] uppercase tracking-widest">Details</Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'requests' && (
             <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-4xl font-black tracking-tighter mb-2 text-slate-900">Volunteer <span className="text-[#ED1C24]">Requests</span></h1>
                    <p className="text-slate-400 font-bold">Track and manage your volunteer missions.</p>
                  </div>
                  <Button 
                    onClick={() => setShowForm(true)}
                    className="h-14 px-6 bg-[#ED1C24] text-white rounded-2xl font-black uppercase text-xs flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" /> New Request
                  </Button>
                </div>

                <div className="grid gap-6">
                   {requests.length === 0 ? (
                      <div className="bg-white border border-dashed border-slate-200 rounded-[40px] p-20 text-center shadow-sm">
                        <h4 className="text-2xl font-black tracking-tight mb-2 text-slate-900">No requests found</h4>
                        <p className="text-slate-400 font-medium">Click "New Request" to get started.</p>
                      </div>
                   ) : (
                     requests.map((request) => (
                       <div key={request.id} className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm hover:shadow-xl transition-all group">
                          <div className="flex flex-col md:flex-row justify-between gap-8">
                             <div className="flex-1 space-y-4">
                                <div className="flex items-center gap-3">
                                  <StatusBadge status={request.status} />
                                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{new Date(request.created_at).toLocaleDateString()}</span>
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 leading-tight">{request.activities_skills}</h3>
                                <div className="flex flex-wrap gap-4">
                                   <div className="bg-slate-50 px-4 py-2 rounded-xl flex items-center gap-2">
                                      <Users className="h-4 w-4 text-[#ED1C24]" />
                                      <span className="text-xs font-black">{request.headcount} Volunteers needed</span>
                                   </div>
                                   <div className="bg-slate-50 px-4 py-2 rounded-xl flex items-center gap-2">
                                      <ShieldCheck className="h-4 w-4 text-blue-500" />
                                      <span className="text-xs font-black">{request.min_experience}+ Years Experience</span>
                                   </div>
                                </div>
                                <div className="p-4 bg-slate-50/50 rounded-2xl">
                                   <p className="text-sm text-slate-600 font-medium italic">"{request.qualifications}"</p>
                                </div>
                             </div>
                             <div className="w-full md:w-64 space-y-3">
                                <div className="bg-slate-50 p-4 rounded-2xl">
                                   <div className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Gender Split</div>
                                   <div className="flex items-center justify-between">
                                      <div className="text-xs font-black">M: {request.men_count}</div>
                                      <div className="text-xs font-black">W: {request.women_count}</div>
                                   </div>
                                   <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden flex">
                                      <div className="h-full bg-blue-400" style={{ width: `${(request.men_count / (request.men_count + request.women_count || 1)) * 100}%` }} />
                                      <div className="h-full bg-pink-400" style={{ width: `${(request.women_count / (request.men_count + request.women_count || 1)) * 100}%` }} />
                                   </div>
                                </div>
                                {/* Financials */}
                                <div className="bg-slate-50 p-4 rounded-2xl flex flex-col gap-2">
                                    <div className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-1">Financials</div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm font-black text-slate-900">
                                        {(request.payment_amount || 0).toLocaleString()} ETB
                                      </span>
                                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                        request.payment_status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-600' :
                                        request.payment_status === 'SUBMITTED' ? 'bg-blue-100 text-blue-600' :
                                        'bg-amber-100 text-amber-600'
                                      }`}>
                                        {request.payment_status || "PENDING"}
                                      </span>
                                    </div>
                                    {request.status === 'APPROVED' && (!request.payment_status || request.payment_status === 'PENDING') && (
                                      <button
                                        onClick={() => { setPaymentRequest(request); setPaymentProofUrl(""); setShowPaymentModal(true); }}
                                        className="mt-1 w-full h-9 rounded-xl bg-[#ED1C24] text-white text-[10px] font-black uppercase tracking-widest hover:bg-black transition-colors"
                                      >
                                        💳 Submit Payment
                                      </button>
                                    )}
                                    {request.payment_status === 'SUBMITTED' && (
                                      <p className="text-[9px] text-blue-500 font-bold">Awaiting admin verification...</p>
                                    )}
                                </div>
                                <Button onClick={() => handleViewDetails(request)} className="w-full h-12 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#ED1C24] transition-colors">
                                   Manage Details
                                </Button>
                             </div>
                          </div>
                       </div>
                     ))
                   )}
                </div>
             </motion.div>
          )}

          {activeTab === 'profile' && profile && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-3xl mx-auto space-y-8">
               <div>
                  <h1 className="text-3xl font-extrabold tracking-tight mb-1 text-slate-900">Profile <span className="text-[#ED1C24]">Settings</span></h1>
                  <p className="text-slate-500 font-medium text-xs">Update your organization's public information.</p>
               </div>

               <form onSubmit={handleUpdateProfile} className="space-y-6 bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                  <div className="grid md:grid-cols-2 gap-5">
                     <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Organization Name</Label>
                        <Input 
                          value={profile.name}
                          onChange={(e) => setProfile({...profile, name: e.target.value})}
                          className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-sm text-slate-900"
                        />
                     </div>
                     <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Type</Label>
                        <Input 
                          value={profile.type}
                          onChange={(e) => setProfile({...profile, type: e.target.value})}
                          className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-sm text-slate-900"
                        />
                     </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                     <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Contact Person</Label>
                        <Input 
                          value={profile.contact_person}
                          onChange={(e) => setProfile({...profile, contact_person: e.target.value})}
                          className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-sm text-slate-900"
                        />
                     </div>
                     <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Phone Number</Label>
                        <Input 
                          value={profile.phone}
                          onChange={(e) => setProfile({...profile, phone: e.target.value})}
                          className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-sm text-slate-900"
                        />
                     </div>
                  </div>

                  <div className="space-y-1.5">
                     <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Email Address</Label>
                     <Input 
                        value={profile.email}
                        onChange={(e) => setProfile({...profile, email: e.target.value})}
                        className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-sm text-slate-900"
                     />
                  </div>

                  <div className="space-y-1.5">
                     <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Website</Label>
                     <Input 
                        value={profile.website}
                        onChange={(e) => setProfile({...profile, website: e.target.value})}
                        className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-sm text-slate-900"
                     />
                  </div>

                  <div className="space-y-1.5">
                     <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Description</Label>
                     <textarea 
                        value={profile.description}
                        onChange={(e) => setProfile({...profile, description: e.target.value})}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-sm min-h-[90px] outline-none focus:ring-2 focus:ring-[#ED1C24]/10 text-slate-900 resize-none"
                     />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={updatingProfile}
                    className="w-full h-11 bg-[#ED1C24] text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#ED1C24]/20 hover:bg-slate-900 transition-all"
                  >
                    {updatingProfile ? "Updating..." : "Save Changes"}
                  </Button>
               </form>
            </motion.div>
          )}

          {activeTab === 'support' && (
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
                   <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#ED1C24]/10 text-[#ED1C24] rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2">
                        <MessageSquare className="h-3.5 w-3.5" /> Direct Support Channel
                      </div>
                      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                        Admin <span className="text-[#ED1C24]">Support & Inquiries</span>
                      </h1>
                      <p className="text-slate-500 font-medium text-xs mt-1">
                        Send messages directly to the ERCS Administration Team regarding volunteer requests, payments, or platform assistance.
                      </p>
                   </div>
                   <Button 
                     onClick={() => setShowSupportForm(!showSupportForm)}
                     className="h-10 px-5 bg-slate-900 hover:bg-[#ED1C24] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                   >
                     <Plus className="h-4 w-4" /> {showSupportForm ? "View Ticket History" : "New Message"}
                   </Button>
                </div>

                {showSupportForm ? (
                  <form onSubmit={handleSendSupportMessage} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                    <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
                      Compose Support Message to ERCS Admin
                    </h3>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Inquiry Category *</Label>
                        <select 
                          value={supportCategory}
                          onChange={(e) => setSupportCategory(e.target.value)}
                          className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs text-slate-900 outline-none focus:ring-2 focus:ring-[#ED1C24]/10"
                        >
                          <option value="Volunteer Request Assistance">Volunteer Request Assistance</option>
                          <option value="Payment & ArifPay Gateway">Payment & ArifPay Gateway</option>
                          <option value="Organization Verification">Organization Verification</option>
                          <option value="Urgent Emergency Support">Urgent Emergency Support</option>
                          <option value="Other Inquiry">Other Inquiry</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Priority Level *</Label>
                        <div className="flex gap-2">
                          {["NORMAL", "URGENT"].map(level => (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setSupportPriority(level)}
                              className={`flex-1 h-10 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border ${supportPriority === level ? (level === 'URGENT' ? 'bg-[#ED1C24] text-white border-[#ED1C24]' : 'bg-slate-900 text-white border-slate-900') : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                            >
                              {level === 'URGENT' ? '🚨 URGENT' : 'NORMAL'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Subject *</Label>
                      <Input 
                        placeholder="e.g. Assistance needed for first aid volunteer matching"
                        value={supportSubject}
                        onChange={(e) => setSupportSubject(e.target.value)}
                        className="h-10 bg-slate-50 border-slate-200 rounded-xl font-medium text-xs text-slate-900"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Message to Admin *</Label>
                      <textarea 
                        placeholder="Detail your request or issue clearly for the ERCS admin team..."
                        value={supportContent}
                        onChange={(e) => setSupportContent(e.target.value)}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs text-slate-900 outline-none focus:ring-2 focus:ring-[#ED1C24]/10 min-h-[110px] resize-none"
                        required
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setShowSupportForm(false)}
                        className="h-11 px-6 rounded-xl font-bold text-xs uppercase tracking-wider border-slate-200 text-slate-600"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={sendingSupport || !supportSubject || !supportContent}
                        className="h-11 px-8 bg-[#ED1C24] hover:bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-md shadow-[#ED1C24]/20"
                      >
                        {sendingSupport ? "Sending..." : <>Send Message <Send className="h-4 w-4" /></>}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                     <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                           <div className="h-12 w-12 rounded-2xl bg-[#ED1C24]/10 flex items-center justify-center text-[#ED1C24] shrink-0">
                              <MessageSquare className="h-6 w-6" />
                           </div>
                           <div>
                              <h3 className="font-extrabold text-slate-900 text-sm">Need immediate assistance?</h3>
                              <p className="text-xs text-slate-500 font-medium">Send a direct message to ERCS admins or check ticket progress below.</p>
                           </div>
                        </div>
                        <Button 
                          onClick={() => setShowSupportForm(true)}
                          className="h-10 px-6 bg-[#ED1C24] hover:bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shrink-0"
                        >
                           Write Support Message
                        </Button>
                     </div>

                     <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Support Ticket History</h3>
                        {supportMessages.length === 0 ? (
                           <div className="bg-slate-50 p-8 rounded-2xl text-center border border-slate-100">
                              <p className="text-slate-400 font-semibold text-xs">No support messages sent yet.</p>
                           </div>
                        ) : (
                           supportMessages.map(msg => (
                              <div key={msg.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                                 <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                       <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${msg.priority === 'URGENT' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                                          {msg.priority}
                                       </span>
                                       <span className="text-xs font-extrabold text-slate-900">{msg.subject}</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-emerald-100">
                                       {msg.status}
                                    </span>
                                 </div>
                                 <p className="text-xs text-slate-600 font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    {msg.content}
                                 </p>
                                 <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold pt-1">
                                    <span>Category: {msg.category}</span>
                                    <span>Sent: {msg.created_at}</span>
                                 </div>
                              </div>
                           ))
                        )}
                     </div>
                  </div>
                )}
             </motion.div>
          )}
        </div>
      </main>

      {/* Create Request Modal Overlay */}
      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)} />
            
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 overflow-hidden max-h-[88vh] overflow-y-auto custom-scrollbar"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-[#ED1C24]" />
              
              <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">New <span className="text-[#ED1C24]">Volunteer Request</span></h2>
                  <p className="text-slate-500 font-medium text-xs mt-0.5">Specify your mission needs to find the right volunteers.</p>
                </div>
                <Button variant="ghost" onClick={() => setShowForm(false)} className="h-8 w-8 rounded-full p-0 hover:bg-slate-100">
                  <Plus className="h-5 w-5 rotate-45 text-slate-400" />
                </Button>
              </div>

              <form onSubmit={handleCreateRequest} className="space-y-6">
                {/* Title & Description */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Mission Title *</Label>
                    <Input 
                      placeholder="e.g. Emergency First Aid Support at Meskel Square"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="h-10 bg-slate-50 border-slate-200 rounded-xl font-semibold text-sm text-slate-900"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Volunteer Type</Label>
                    <div className="flex gap-2">
                      {["General Volunteer", "Professional Volunteer"].map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setVolunteerType(type)}
                          className={`flex-1 h-10 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border ${volunteerType === type ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-500 border-slate-200 hover:border-[#ED1C24]/30'}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Mission Description *</Label>
                  <textarea 
                    placeholder="Describe the mission details, expectations, and impact..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs min-h-[70px] outline-none focus:ring-2 focus:ring-[#ED1C24]/10 text-slate-900 resize-none"
                    required
                  />
                </div>

                {/* Mission Dates & Duration */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Mission Date Schedule & Duration *</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Start Date *</span>
                      <Input 
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="h-9 bg-white border-slate-200 rounded-xl font-bold text-sm text-slate-900"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">End Date *</span>
                      <Input 
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="h-9 bg-white border-slate-200 rounded-xl font-bold text-sm text-slate-900"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Calculated Duration</span>
                      <div className="h-9 px-3 bg-slate-100 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 flex items-center justify-between">
                        <span>{startDate && endDate ? `${calculateMissionDays(startDate, endDate)} Days` : "1 Day (Default)"}</span>
                        <Calendar className="h-4 w-4 text-[#ED1C24]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Numbers Grid: Men, Women, Total, Experience */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Headcount & Personnel Breakdown</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Men Count *</span>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={menCount}
                        onChange={(e) => setMenCount(e.target.value)}
                        className="h-9 bg-white border-slate-200 rounded-xl font-bold text-sm text-slate-900"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Women Count *</span>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={womenCount}
                        onChange={(e) => setWomenCount(e.target.value)}
                        className="h-9 bg-white border-slate-200 rounded-xl font-bold text-sm text-slate-900"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Total Headcount</span>
                      <Input 
                        type="number"
                        placeholder="Auto"
                        value={headcount}
                        readOnly
                        className="h-9 bg-slate-100 border-slate-200 rounded-xl font-bold text-sm text-slate-900 cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">Min Experience (Yrs)</span>
                      <Input 
                        type="number"
                        placeholder="e.g. 2"
                        value={minExperience}
                        onChange={(e) => setMinExperience(e.target.value)}
                        className="h-9 bg-white border-slate-200 rounded-xl font-semibold text-sm text-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Engagement Areas & Qualifications */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Engagement Areas *</Label>
                    <div className="grid grid-cols-1 gap-1.5 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar-small border border-slate-100 p-2 rounded-xl bg-slate-50/50">
                      {ENGAGEMENT_AREAS.map(area => (
                        <label key={area} className={`flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer ${selectedAreas.includes(area) ? 'bg-[#ED1C24]/5 border-[#ED1C24] text-[#ED1C24]' : 'bg-white border-slate-100 text-slate-600 hover:border-[#ED1C24]/30'}`}>
                          <input 
                            type="checkbox"
                            className="hidden"
                            checked={selectedAreas.includes(area)}
                            onChange={() => {
                              if (selectedAreas.includes(area)) {
                                setSelectedAreas(selectedAreas.filter(a => a !== area));
                              } else {
                                setSelectedAreas([...selectedAreas, area]);
                              }
                            }}
                          />
                          <div className={`h-4 w-4 rounded border flex items-center justify-center transition-colors shrink-0 ${selectedAreas.includes(area) ? 'bg-[#ED1C24] border-[#ED1C24]' : 'bg-white border-slate-300'}`}>
                            {selectedAreas.includes(area) && <CheckCircle2 className="h-3 w-3 text-white" />}
                          </div>
                          <span className="text-xs font-semibold leading-tight">{area}</span>
                        </label>
                      ))}
                    </div>
                    {selectedAreas.includes("Other Services") && (
                      <div className="mt-2 space-y-1 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200">
                        <Label className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1">
                          Specify Other Services *
                        </Label>
                        <Input 
                          placeholder="Describe the other specific services required..."
                          value={otherServicesText}
                          onChange={(e) => setOtherServicesText(e.target.value)}
                          className="h-8 bg-white border-amber-300 rounded-lg text-xs font-semibold text-slate-900"
                          required={selectedAreas.includes("Other Services")}
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24]">Specific Qualifications & Skills *</Label>
                    <textarea 
                      placeholder="e.g. Medical background, First Aid certified, Fluency in Amharic..."
                      value={qualifications}
                      onChange={(e) => setQualifications(e.target.value)}
                      className="w-full h-[140px] p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#ED1C24]/10 font-medium text-xs text-slate-900 outline-none transition-all resize-none"
                      required
                    />
                  </div>
                </div>

                {/* Specific Activities Breakdown */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                   <div className="flex items-center justify-between">
                     <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Specific Activities Breakdown (Optional)</Label>
                     <Button type="button" onClick={addActivity} variant="ghost" className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-[#ED1C24] hover:bg-[#ED1C24]/10 bg-[#ED1C24]/5 rounded-lg">
                       <Plus className="h-3 w-3 mr-1" /> Add Activity
                     </Button>
                   </div>
                   
                   <div className="grid md:grid-cols-2 gap-3">
                     {activities.map((activity, index) => (
                       <div key={index} className="flex gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                         <Input 
                           placeholder="Activity name..."
                           value={activity.name}
                           onChange={(e) => updateActivity(index, "name", e.target.value)}
                           className="h-9 bg-white border-slate-200 rounded-lg font-medium text-xs text-slate-900 flex-1"
                         />
                         <Input 
                           type="number"
                           placeholder="Qty"
                           value={activity.count}
                           onChange={(e) => updateActivity(index, "count", Number(e.target.value))}
                           className="h-9 w-16 bg-white border-slate-200 rounded-lg font-bold text-xs text-center text-slate-900"
                         />
                         {activities.length > 1 && (
                           <Button 
                             type="button" 
                             onClick={() => removeActivity(index)}
                             variant="ghost" 
                             className="h-9 w-9 p-0 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 shrink-0"
                           >
                             <Trash2 className="h-3.5 w-3.5" />
                           </Button>
                         )}
                       </div>
                     ))}
                   </div>
                </div>

                {/* MoU Attachment Section */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider text-[#ED1C24] flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" /> Memorandum of Understanding (MoU) Attachment (Optional)
                    </Label>
                    <span className="text-[9px] font-bold uppercase text-slate-400">PDF / Image / Doc</span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3 bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-600">Upload MoU Document</span>
                      <input 
                        type="file" 
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setMouFileName(file.name);
                            const reader = new FileReader();
                            reader.onload = () => {
                              setMouUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#ED1C24]/10 file:text-[#ED1C24] hover:file:bg-[#ED1C24]/20 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-600">Or Enter Document URL</span>
                      <Input 
                        type="url"
                        placeholder="https://..."
                        value={mouUrl.startsWith("data:") ? "" : mouUrl}
                        onChange={(e) => {
                          setMouUrl(e.target.value);
                          setMouFileName("");
                        }}
                        className="h-8 bg-white border-slate-200 rounded-lg text-xs font-semibold text-slate-900"
                      />
                    </div>
                  </div>
                  {mouUrl && (
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>MoU Document Ready: {mouFileName || "Attached"}</span>
                      {!mouUrl.startsWith("data:") && (
                        <a href={mouUrl} target="_blank" rel="noopener noreferrer" className="ml-auto text-[#ED1C24] underline text-[11px]">
                          Open Link
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="h-11 px-6 text-slate-600 font-bold uppercase tracking-wider text-xs border-slate-200 rounded-xl hover:bg-slate-100"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={submitting || selectedAreas.length === 0}
                    className="h-11 px-8 bg-[#ED1C24] hover:bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-[#ED1C24]/20 disabled:opacity-50 flex items-center gap-2"
                  >
                    {submitting ? "Processing..." : <>Publish Mission <Send className="h-4 w-4" /></>}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Request Details Modal */}
        {selectedRequest && !showForm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedRequest(null)} />
            
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 overflow-hidden max-h-[88vh] overflow-y-auto custom-scrollbar"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-900" />
              
              <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Request <span className="text-[#ED1C24]">Details</span></h2>
                  <p className="text-slate-500 font-medium text-xs mt-0.5">{selectedRequest.activities_skills}</p>
                </div>
                <Button variant="ghost" onClick={() => setSelectedRequest(null)} className="h-8 w-8 rounded-full p-0 hover:bg-slate-100">
                  <Plus className="h-5 w-5 rotate-45 text-slate-400" />
                </Button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Financial/Payment Section */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Payment Status</h3>
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-slate-500">Total Amount</span>
                      <span className="text-lg font-bold text-slate-900">{(selectedRequest.payment_amount || 0).toLocaleString()} ETB</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-slate-500">Status</span>
                      <StatusBadge status={selectedRequest.payment_status || "PENDING"} />
                    </div>
                    
                    {(!selectedRequest.payment_status || selectedRequest.payment_status === 'PENDING') && selectedRequest.status === 'APPROVED' && (
                      <div className="pt-3 border-t border-slate-200 mt-3">
                        <Button 
                          onClick={() => { setPaymentRequest(selectedRequest); setShowPaymentModal(true); }}
                          className="w-full h-10 bg-slate-900 hover:bg-[#ED1C24] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm"
                        >
                          <span>⚡</span> Pay via ArifPay Gateway
                        </Button>
                      </div>
                    )}

                    {(selectedRequest.payment_status === 'SUBMITTED' || selectedRequest.payment_status === 'VERIFIED') && (
                      <div className="pt-3 border-t border-slate-200 mt-3 space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          <span>Payment Receipt</span>
                          <span className="text-emerald-600 font-extrabold">{selectedRequest.payment_status}</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 text-xs font-black">
                              ✓
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">ArifPay Gateway</p>
                              <p className="text-[10px] text-slate-400 font-mono">Ref: TX-{selectedRequest.id.substring(0,8).toUpperCase()}</p>
                            </div>
                          </div>
                          <span className="text-sm font-extrabold text-slate-900">{(selectedRequest.payment_amount || 0).toLocaleString()} <span className="text-[10px] text-[#ED1C24]">ETB</span></span>
                        </div>
                        {selectedRequest.payment_proof_url && (
                          <a 
                            href={selectedRequest.payment_proof_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600 hover:underline pt-1"
                          >
                            <ExternalLink className="h-3 w-3" /> View Transaction Receipt
                          </a>
                        )}
                      </div>
                    )}

                    {selectedRequest.mou_url && (
                      <div className="pt-3 border-t border-slate-200 mt-3 space-y-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Memorandum of Understanding (MoU)</span>
                        <a 
                          href={selectedRequest.mou_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-[#ED1C24] border border-red-200 text-xs font-bold hover:bg-red-100 transition"
                        >
                          <FileText className="h-3.5 w-3.5" /> View Attached MoU
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Applied volunteers stay visible before payment matching creates assignments. */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Applied Volunteers</h3>
                  {loadingAssignments ? (
                    <div className="p-6 text-center text-slate-400 font-semibold text-xs animate-pulse">Loading...</div>
                  ) : applications.length === 0 ? (
                    <div className="bg-slate-50 p-6 rounded-2xl text-center border border-slate-100">
                      <p className="text-slate-400 font-medium text-xs">No volunteers have applied to this request yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {applications.map(a => (
                        <div key={a.id} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{assignmentName(a)}</p>
                            <p className="text-[10px] font-semibold text-slate-400">ID: {a.volunteer_id.substring(0,8)}</p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{a.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Volunteers/Assignments Section */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Assigned Volunteers</h3>
                  {loadingAssignments ? (
                    <div className="p-6 text-center text-slate-400 font-semibold text-xs animate-pulse">Loading...</div>
                  ) : assignments.length === 0 ? (
                    <div className="bg-slate-50 p-6 rounded-2xl text-center border border-slate-100">
                      <p className="text-slate-400 font-medium text-xs">No volunteers assigned yet. {selectedRequest.status !== 'APPROVED' ? "Wait for approval." : selectedRequest.payment_status !== "VERIFIED" ? "Wait for payment verification." : "Wait for matching."}</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {assignments.map(a => (
                        <div key={a.id} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{assignmentName(a)}</p>
                            <p className="text-[10px] font-semibold text-slate-400">ID: {a.volunteer_id.substring(0,8)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${a.status === 'ONBOARDED' ? 'text-emerald-500' : a.status === 'COMPLETED' ? 'text-blue-600' : 'text-slate-500'}`}>{a.status}</span>
                            {a.status === 'ASSIGNED' && (
                              <Button 
                                onClick={() => handleOnboard(a.id)}
                                className="h-7 px-3 bg-slate-900 hover:bg-[#ED1C24] text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
                              >
                                Onboard
                              </Button>
                            )}
                            {(a.status === 'ONBOARDED' || a.status === 'COMPLETED' || selectedRequest.status === 'COMPLETED' || selectedRequest.status === 'APPROVED') && (
                              <Button 
                                onClick={() => handleOpenEvaluation(a)}
                                className="h-7 px-3 bg-[#ED1C24] hover:bg-black text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1"
                              >
                                <ShieldCheck className="h-3 w-3" />
                                {a.status === 'COMPLETED' ? "Re-Evaluate" : "Rate & Evaluate"}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
        {showConfirmModal && tempPayload && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)} />
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 text-center"
            >
              <div className="h-14 w-14 bg-[#ED1C24]/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <AlertCircle className="h-7 w-7 text-[#ED1C24]" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight mb-2 text-slate-900">Confirm <span className="text-[#ED1C24]">Mission Request</span></h2>
              <p className="text-slate-500 font-medium text-xs mb-6">You are requesting {tempPayload.headcount} volunteers for {tempPayload.duration_days || 1} days. Please review the estimated costs below.</p>
              
              <div className="bg-slate-50 rounded-2xl p-4 mb-6 space-y-3 border border-slate-100 text-left">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                  <span>Volunteers Count</span>
                  <span className="text-slate-900 font-bold">{tempPayload.headcount} Volunteers</span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                  <span>Mission Dates</span>
                  <span className="text-slate-900 font-bold">{tempPayload.start_date} → {tempPayload.end_date}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                  <span>Calculated Duration</span>
                  <span className="text-slate-900 font-bold">{tempPayload.duration_days || 1} Days</span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                  <span>Rate per Volunteer</span>
                  <span className="text-slate-900 font-bold">{profile?.rate_per_volunteer || 500} ETB / Day</span>
                </div>
                {tempPayload.other_services && (
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                    <span>Other Services</span>
                    <span className="text-slate-900 font-bold truncate max-w-[200px]">{tempPayload.other_services}</span>
                  </div>
                )}
                {tempPayload.mou_url && (
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                    <span>MoU Document</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Attached
                    </span>
                  </div>
                )}
                <div className="h-px bg-slate-200" />
                <div className="flex justify-between items-center text-xs font-bold text-[#ED1C24]">
                  <span>Total Estimated Cost</span>
                  <span className="text-lg font-extrabold text-slate-900">{(tempPayload.payment_amount || (tempPayload.headcount * (profile?.rate_per_volunteer || 500) * (tempPayload.duration_days || 1))).toLocaleString()} ETB</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowConfirmModal(false)}
                  className="h-11 rounded-xl font-bold uppercase tracking-wider text-xs border-slate-200"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={confirmSubmitRequest}
                  disabled={submitting}
                  className="h-11 bg-[#ED1C24] hover:bg-black text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#ED1C24]/20"
                >
                  {submitting ? "Submitting..." : "Confirm & Send"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Volunteer Performance Evaluation Modal */}
        {showEvaluationModal && evaluatingAssignment && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowEvaluationModal(false)} />
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-lg bg-white rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto custom-scrollbar-small"
            >
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Evaluate <span className="text-[#ED1C24]">Volunteer Performance</span></h2>
                  <p className="text-slate-500 font-medium text-xs mt-0.5">Rating for <strong className="text-slate-900">{assignmentName(evaluatingAssignment)}</strong></p>
                </div>
                <Button variant="ghost" onClick={() => setShowEvaluationModal(false)} className="h-8 w-8 rounded-full p-0 hover:bg-slate-100">
                  <Plus className="h-5 w-5 rotate-45 text-slate-400" />
                </Button>
              </div>

              <form onSubmit={handleSubmitEvaluation} className="space-y-4">
                {/* Rating Criteria Grid */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Overall Performance Score</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setEvalOverall(star)}
                          className={`text-lg transition-transform hover:scale-125 ${star <= evalOverall ? 'text-amber-400' : 'text-slate-200'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-px bg-slate-200" />

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-500">Punctuality & Reliability</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setEvalPunctuality(star)}
                            className={`text-sm ${star <= evalPunctuality ? 'text-amber-400' : 'text-slate-200'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-slate-500">Skills & Task Execution</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setEvalSkills(star)}
                            className={`text-sm ${star <= evalSkills ? 'text-amber-400' : 'text-slate-200'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-slate-500">Teamwork & Collaboration</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setEvalTeamwork(star)}
                            className={`text-sm ${star <= evalTeamwork ? 'text-amber-400' : 'text-slate-200'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-slate-500">Conduct & ERCS Values</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setEvalConduct(star)}
                            className={`text-sm ${star <= evalConduct ? 'text-amber-400' : 'text-slate-200'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hours Worked & Outcome */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-slate-700">Hours Contributed *</Label>
                    <Input 
                      type="number"
                      value={evalHoursWorked}
                      onChange={(e) => setEvalHoursWorked(Number(e.target.value))}
                      min={1}
                      className="h-9 bg-slate-50 border-slate-200 rounded-xl font-bold text-sm text-slate-900"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-slate-700">Mission Outcome</Label>
                    <select
                      value={evalOutcome}
                      onChange={(e) => setEvalOutcome(e.target.value)}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-900 outline-none"
                    >
                      <option value="EXCELLENT">Excellent Contribution</option>
                      <option value="SUCCESSFUL">Successfully Completed</option>
                      <option value="SATISFACTORY">Satisfactory</option>
                      <option value="NEEDS_IMPROVEMENT">Needs Improvement</option>
                    </select>
                  </div>
                </div>

                {/* Feedback / Review Text */}
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-slate-700">Organization Feedback & Remarks</Label>
                  <textarea 
                    placeholder="Provide specific feedback on the volunteer's performance, strengths, or impact..."
                    value={evalFeedback}
                    onChange={(e) => setEvalFeedback(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs min-h-[80px] outline-none focus:ring-2 focus:ring-[#ED1C24]/10 text-slate-900 resize-none"
                  />
                </div>

                {/* Certificate Checkbox */}
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={evalCertificateIssued}
                    onChange={(e) => setEvalCertificateIssued(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#ED1C24] focus:ring-[#ED1C24]"
                  />
                  <span className="text-xs font-semibold text-slate-700">Recommend / Issue Certificate of Appreciation</span>
                </label>

                {/* Submit Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={() => setShowEvaluationModal(false)}
                    className="h-10 rounded-xl font-bold uppercase tracking-wider text-xs border-slate-200"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    disabled={submittingEvaluation}
                    className="h-10 bg-[#ED1C24] hover:bg-black text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#ED1C24]/20"
                  >
                    {submittingEvaluation ? "Saving..." : "Submit Evaluation"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Submission Modal */}
      <AnimatePresence>
        {showPaymentModal && paymentRequest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPaymentModal(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative z-10 bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="absolute top-4 right-4 h-8 w-8 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-full flex items-center justify-center transition-colors"
              >
                ✕
              </button>

              <div className="mb-8">
                <div className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#ED1C24] bg-red-50 px-2 py-1 rounded mb-2">
                  <span>🛡</span> VOLUNTEER REQUEST
                </div>
                <h3 className="text-3xl font-black tracking-tighter text-slate-900">
                  Pay <span className="text-[#ED1C24]">ERCS</span>
                </h3>
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  You will be taken to ArifPay to pay. Your volunteers are assigned as soon as the payment is confirmed.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Payment Merchant</div>
                  <div className="grid grid-cols-1 gap-3">
                    {/* Chapa and EthSwitch are intentionally disabled. */}
                    <div className="h-16 flex items-center gap-3 px-4 rounded-xl border-2 border-slate-900 bg-slate-50">
                      <div className="h-8 w-8 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-gray-100 bg-white">
                        <img src="/PaymentProviders/ArifPay.png" alt="ArifPay" className="w-full h-full object-contain p-1" />
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-bold text-slate-900">ArifPay</div>
                        <div className="text-[8px] font-black uppercase tracking-widest text-slate-400">Secure Ethiopian Gateway</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mission</span>
                      <span className="font-bold text-sm text-slate-900 max-w-[180px] truncate">{paymentRequest.activities_skills}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Volunteers</span>
                      <span className="font-black text-slate-900 text-sm">{paymentRequest.headcount}</span>
                    </div>
                </div>

                <div className="flex justify-between items-end border-t border-slate-100 pt-6">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Amount</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">{(paymentRequest.payment_amount || 0).toLocaleString()}</span>
                    <span className="text-sm font-bold text-[#ED1C24]">ETB</span>
                  </div>
                </div>

                <button
                  onClick={handleSubmitPayment}
                  disabled={submittingPayment}
                  className="w-full h-14 bg-black hover:bg-slate-800 text-white rounded-xl font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-4"
                >
                  <span className="text-lg">⚡</span>
                  {submittingPayment ? "Opening ArifPay..." : "Continue to ArifPay"}
                </button>
                
                <div className="flex items-center justify-center gap-4 text-[9px] font-black uppercase tracking-widest text-slate-400 mt-4">
                  <span className="flex items-center gap-1">🛡 Secure</span>
                  <span className="text-slate-200">•</span>
                  <span className="flex items-center gap-1">⚡ Instant</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
