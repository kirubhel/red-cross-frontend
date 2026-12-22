import { defaultFooterInvolvedLinks, defaultFooterMissionLinks, defaultFooterSocialLinks } from "./footer-links";
import { uiCopy } from "./ui-copy";

export type Language = 'en' | 'am' | 'om';

const baseTranslations = {
  en: {
    nav: {
      about: "About",
      services: "Services",
      impact: "Impact",
      news: "News",
      organizations: "Volunteer Request",
      portal: "Log in",
      join: "Join Membership",
      joinVolunteer: "Join as Volunteer",
      becomeMember: "Become a Member",
      backToHome: "Back to Home"
    },
    auth: {
      backToHome: "Back to home",
      brandTitle: "Be a Member, Volunteer and Red Cross Family",
      brandSubtitle: "Access the Ethiopian Red Cross Society portal to manage memberships, volunteer assignments, and humanitarian impact.",
      secureAccess: "Secure Access",
      secureAccessDesc: "Industry standard encryption for all data.",
      internalPortal: "Internal Portal",
      internalPortalDesc: "Authorized personnel and volunteers only.",
      welcomeBack: "Welcome back.",
      signInSubtitle: "Sign in to your account",
      identifierLabel: "Phone number, email, or member ID",
      passwordLabel: "Password",
      noPasswordLabel: "Login without password (requires Member ID)",
      forgotPassword: "Forgot Password?",
      signInButton: "Sign In",
      signingIn: "Signing in...",
      noAccount: "Don't have an account?",
      joinMember: "Join as Member",
      joinVolunteer: "Join as Volunteer",
      enterOtp: "Two-Factor Authentication",
      otpSubtitle: "Enter the 6-digit verification code sent to your phone",
      verifyOtp: "Verify & Continue",
      resendOtp: "Resend SMS Code"
    },
    hero: {
      tagline: "75 Years of Service",
      title1: "Saving Lives",
      title2: "Changing",
      title3: "Minds.",
      subtitle: "Join the Ethiopian Red Cross Society (ERCS) to make a difference in your community. We believe in the power of humanity to overcome any challenge.",
      ctaPrimary: "Get Started",
      ctaSecondary: "Donate Now",
      ctaVolunteer: "Join as Volunteer",
      ctaMembership: "Membership",
      ctaDonate: "Donate",
      ctaDownloadApp: "Download App",
      appDownloadUrl: "",
      pathwaysLabel: "Choose your path to help:",
      volunteers: "Volunteers",
      anniversary: "Celebrating 90 Years of Humanitarian Excellence",
      imageUrl: "https://redcrosseth.org/wp-content/uploads/2025/06/90-AMET-COVER-for-website-1200-by-700.png",
      imageUrls: ["https://redcrosseth.org/wp-content/uploads/2025/06/90-AMET-COVER-for-website-1200-by-700.png"]
    },
    stats: {
      volunteers: "Volunteers",
      branches: "Regional Branches",
      impact: "Humanitarian Impact",
      founded: "Founded",
      impactValue: "High"
    },
    whoWeAre: {
      badge: "Who We Are",
      title: "Leading humanitarian organization in Ethiopia",
      storyTitle: "Our Story",
      storyText1: "The Ethiopian Red Cross Society has been at the forefront of humanitarian action in Ethiopia for decades. As part of the International Red Cross and Red Crescent Movement, we are committed to preventing and alleviating human suffering.",
      storyText2: "We work tirelessly to protect life and health, ensure respect for human beings, and prevent and alleviate human suffering. Guided by the seven Fundamental Principles.",
      missionTitle: "Our Mission",
      missionText: "To prevent and alleviate human suffering, protect life and health, and ensure respect for the human being, without any discrimination.",
      visionTitle: "Our Vision",
      visionText: "To be a leading, strong, and self-reliant humanitarian organization that provides effective and efficient services to the vulnerable.",
      valuesTitle: "Our Values",
      valuesText: "Guided by the 7 Principles: Humanity, Impartiality, Neutrality, Independence, Voluntary Service, Unity, and Universality.",
      imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1200",
      historyLink: "/history",
      historyLinkLabel: "Read Full History",
      showLess: "Show Less"
    },
    services: {
      badge: "What we do",
      title: "Our Core Service Areas.",
      items: [
        {
          id: "drm",
          title: "Disaster Risk Management (DRM)",
          desc: "Emergency preparedness and response; Disaster risk reduction (DRR); Early warning systems and community resilience building; Relief distribution (food, shelter, non-food items)",
          icon: "ShieldCheck",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "health",
          title: "Health and Care Services",
          desc: "First aid training and emergency medical services; Community-based health and nutrition programs; Epidemic prevention and response; Maternal and child health support",
          icon: "Activity",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "wash",
          title: "Water, Sanitation and Hygiene (WASH)",
          desc: "Provision of safe drinking water; Sanitation facility construction and promotion; Hygiene awareness campaigns; Emergency WASH interventions",
          icon: "Droplets",
          color: "text-blue-500",
          bg: "bg-blue-50"
        },
        {
          id: "volunteer",
          title: "Volunteer and Youth Engagement",
          desc: "Recruitment, training, and deployment of volunteers; Youth programs and community service initiatives; Capacity building and retention strategies",
          icon: "Users",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "rfl",
          title: "Restoring Family Links (RFL)",
          desc: "Tracing and reunification of separated family members; Support for migrants, refugees, and internally displaced persons; Communication services between families",
          icon: "Heart",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "food",
          title: "Food Security and Livelihoods",
          desc: "Support to vulnerable households; Livelihood diversification programs; Cash and voucher assistance; Climate resilience initiatives",
          icon: "Plus",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "blood",
          title: "Blood Services",
          desc: "Blood donation campaigns; Blood bank support and management; Promotion of voluntary, non-remunerated blood donation",
          icon: "Activity",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "values",
          title: "Humanitarian Values and Principles",
          desc: "Promotion of Red Cross principles (humanity, neutrality, impartiality, independence, voluntary service, unity, universality); Community awareness and advocacy",
          icon: "Globe",
          color: "text-ercs-red",
          bg: "bg-red-50"
        }
      ],
      learnMore: "Learn more"
    },
    membership: {
      badge: "Stronger Together",
      title: "Become a Life Member.",
      desc: "Join millions of Ethiopians who sustain our humanitarian mission permanently. As a member, you gain voting rights and help decide the direction of our society.",
      features: [
        "Participate in General Assemblies",
        "Support Sustainable Aid Operations",
        "Receive Official Membership Credentials",
        "A Voice in National Humanitarian Decisions"
      ],
      cta: "Join Membership",
      activeMembers: "Active Members",
      tiersLabel: "Membership Tiers",
      tiers: {
        individual: [
          { name: "Regular Member", price: "50-999 ETB" },
          { name: "Individual Lifetime", price: "1000-1999 ETB" },
          { name: "Family Lifetime", price: "≥ 2000 ETB" }
        ],
        corporate: [
          { name: "Regular Corporate", price: "5,000 ETB" },
          { name: "High Corporate", price: "25,000 ETB" },
          { name: "Special Corporate", price: "≥ 50,000 ETB" }
        ]
      }
    },
    news: {
      badge: "News & Media",
      title: "Latest From The Field",
      viewAll: "View All News",
      readStory: "Read Story"
    },
    donation: {
      badge: "Immediate Action",
      title: "Your Gift Saves Lives.",
      customCta: "Custom Donation",
      customTitle: "Want to give a custom amount?",
      customDesc: "Every contribution, no matter the size, makes a difference.",
      selectGift: "Select Gift",
      tiers: [
        { amount: "100", label: "Medical Supplies", desc: "Provides essential first-aid kits for emergency responders." },
        { amount: "500", label: "Clean Water", desc: "Supports community WASH projects in drought-affected areas." },
        { amount: "2000", label: "Blood Drive", desc: "Funds regional blood center operations for one day." }
      ]
    },
    ctaBanner: {
      title: "Together We Can Make Humanity Stronger.",
      volunteer: "Volunteer Today",
      membership: "Join Membership",
      supporter: "Lifetime Supporter"
    },
    footer: {
      desc: "Alleviating human suffering and protecting life, health and dignity through our dedicated network across the nation since 1935.",
      mission: "Our Mission",
      involved: "Get Involved",
      location: "Headquarters Location",
      rights: "Alleviating Human Suffering Since 1935.",
      socialLinks: defaultFooterSocialLinks,
      missionLinks: defaultFooterMissionLinks,
      involvedLinks: defaultFooterInvolvedLinks,
      facebook: "https://www.facebook.com/EthiopianRedCrossSociety",
      twitter: "https://twitter.com/EthioRedCross",
      instagram: "https://instagram.com",
      linkedin: "https://www.linkedin.com/company/ethiopian-red-cross-society",
      phone: "+251-115-18-01-80",
      email: "info@redcrosseth.org"
    },
    programsSection: {
      title: "Membership and Donation Payments",
      content: "Membership and donation provide a valuable opportunity to strengthen and build upon the local support for our organization and its causes. By introducing structured membership tiers, we can better segment our donors, enabling more targeted engagement and more efficient relationship management. These programs also equip us with effective tools to encourage advocacy, empowering supporters to actively promote our mission and campaigns. Furthermore, a well-designed membership system helps generate a more predictable and sustainable revenue stream, ensuring continuity in delivering our services and achieving our organizational goals.\n\nERCS has designed this powerful system which enables us to generate income so as to execute and facilitate these underlying mandates. Below are the only two sources of our financial income:",
      sources: ["Annual Membership Payment", "Money Donations"],
      membershipTitle: "Membership Payment",
      membershipContent: "ERCS membership allows you to easily pay your annual dues digitally and instantly. Our new system eliminates paperwork, saving time and energy while providing a seamless online registration process.",
      donationTitle: "Donation Payment",
      donationContent: "Your donation helps us reach millions affected by conflicts and natural disasters. As a neutral body, we access hard-to-reach areas to save lives. Join our mission to mobilize resources, support victims, and provide urgent relief through our secure platform.",
      donationFooter: "YOUR DONATION GOES WHERE IT IS NEEDED MOST"
    },
    volunteerSection: {
      title: "Voluntary Services",
      content: "Volunteering is the heart of ERCS. Tens of thousands of our volunteers drive vital humanitarian efforts—from disaster response and health initiatives to food security. Together, we empower communities across Ethiopia to build resilience and create lasting change.",
      cta: "CREATE LASTING CHANGE THROUGH VOLUNTEERING"
    },
    contactSection: {
      title: "Contact Us",
      address: "Stadium Addis Ababa, ETHIOPIA",
      email: "info@redcrosseth.org",
      tel: "+251-115-18-01-80, +251-115-18-01-82",
      mobile: "+251-911-90-79-78, +251-913-79-88-80",
      fax: "+251-115-15-00-99"
    },
    faq: {
      badge: "FAQ",
      title: "Frequently Asked Questions",
      subtitle: "Find answers to common questions about volunteering, membership, and supporting the Ethiopian Red Cross Society.",
      items: [
        {
          id: "faq-1",
          question: "How do I become a volunteer?",
          answer: "If you would like to offer voluntary service, browse the current opportunities listed on our Volunteer Hub or visit https://member.redcrosseth.org/. Stay updated on new opportunities and news by following us on YouTube: @ethiopianredcross3516, x.com/EthioRedCross , tiktok.com/@ercs1935, https://www.linkedin.com/company/ethiopian-red-cross-society/"
        },
        {
          id: "faq-2",
          question: "What can I expect?",
          answer: "• A clear outline of your voluntary role and responsibilities\n• Specialized training, where required\n• Ongoing supervision, including regular check-ins with your supervisor\n• Opportunities for personal development"
        },
        {
          id: "faq-3",
          question: "What skills do I need?",
          answer: "Requirements vary depending on the role. Some positions call for specific skills, such as fluency in a particular language when supporting a specific community. If a role requires a particular skill, you should have it before being deployed."
        }
      ]
    },
    dashboard: {
      mainMenu: "Main Menu",
      dashboard: "Dashboard",
      myProfile: "My Profile",
      volunteering: "Volunteering",
      myDonations: "My Donations",
      impactHistory: "Impact History",
      signOut: "Sign Out",
      volunteerPortal: "Volunteer Portal",
      memberPortal: "Member Portal"
    }
  },
  am: {
    nav: {
      about: "ስለ እኛ",
      services: "አገልግሎቶች",
      impact: "ተጽዕኖ",
      news: "ዜናዎች",
      organizations: "የበጎ ፈቃድ ጥያቄ",
      portal: "ግባ",
      join: "አባል ይሁኑ",
      joinVolunteer: "በበጎ ፈቃደኝነት ይመዝገቡ",
      becomeMember: "አባል ይሁኑ",
      backToHome: "ወደ ዋና ገጽ ተመለስ"
    },
    auth: {
      backToHome: "ወደ ዋና ገጽ ተመለስ",
      brandTitle: "አባል፣ በጎ ፈቃደኛ እና የቀይ መስቀል ቤተሰብ ይሁኑ",
      brandSubtitle: "የአባልነት፣ የበጎ ፈቃድ አገልግሎቶችን እና የሰብአዊ ድጋፍ ስራዎችን ለማስተዳደር የኢትዮጵያ ቀይ መስቀል ማህበር ፖርታል ይግቡ።",
      secureAccess: "ደህንነቱ የተጠበቀ መዳረሻ",
      secureAccessDesc: "ለሁሉም መረጃዎች ደረጃውን የጠበቀ ምስጠራ።",
      internalPortal: "የውስጥ ፖርታል",
      internalPortalDesc: "ለተፈቀደላቸው ሰራተኞች እና በጎ ፈቃደኞች ብቻ።",
      welcomeBack: "እንኳን ደህና መጡ።",
      signInSubtitle: "ወደ መለያዎ ይግቡ",
      identifierLabel: "ስልክ ቁጥር፣ ኢሜይል ወይም የአባል መለያ (ID)",
      passwordLabel: "የይለፍ ቃል",
      noPasswordLabel: "ያለይለፍ ቃል ይግቡ (የአባል መለያ ቁጥር ያስፈልጋል)",
      forgotPassword: "የይለፍ ቃል ረሱ?",
      signInButton: "ይግቡ",
      signingIn: "በመግባት ላይ...",
      noAccount: "መለያ የለዎትም?",
      joinMember: "በአባልነት ይመዝገቡ",
      joinVolunteer: "በበጎ ፈቃደኝነት ይመዝገቡ",
      enterOtp: "ባለሁለት ደረጃ ማረጋገጫ (2FA)",
      otpSubtitle: "ወደ ስልክዎ የተላከውን ባለ 6 አሃዝ ማረጋገጫ ኮድ ያስገቡ",
      verifyOtp: "አረጋግጥ እና ቀጥል",
      resendOtp: "የኤስኤምኤስ ኮድ በድጋሚ ላክ"
    },
    hero: {
      tagline: "የ75 ዓመት አገልግሎት",
      title1: "ሕይወትን ማዳን",
      title2: "አመለካከትን",
      title3: "መለወጥ፡፡",
      subtitle: "በማህበረሰቡ ውስጥ ለውጥ ለማምጣት የኢትዮጵያ ቀይ መስቀል ማህበርን ይቀላቀሉ። ማንኛውንም ፈተና ለማሸነፍ በሰው ልጅ ኃይል እናምናለን።",
      ctaPrimary: "ይጀምሩ",
      ctaSecondary: "አሁን ይለግሱ",
      ctaVolunteer: "በጎ ፈቃደኛ ይሁኑ",
      ctaMembership: "አባልነት",
      ctaDonate: "ልገሳ",
      ctaDownloadApp: "መተግበሪያውን ያውርዱ",
      appDownloadUrl: "",
      pathwaysLabel: "ለመርዳት መንገድዎን ይምረጡ፡",
      volunteers: "በጎ ፈቃደኞች",
      anniversary: "የ90 ዓመታት የሰብአዊ አገልግሎት ልቀት በዓል",
      imageUrl: "https://redcrosseth.org/wp-content/uploads/2025/06/90-AMET-COVER-for-website-1200-by-700.png",
      imageUrls: ["https://redcrosseth.org/wp-content/uploads/2025/06/90-AMET-COVER-for-website-1200-by-700.png"]
    },
    stats: {
      volunteers: "በጎ ፈቃደኞች",
      branches: "የክልል ቅርንጫፎች",
      impact: "ሰብአዊ ተጽዕኖ",
      founded: "የተመሰረተበት",
      impactValue: "ከፍተኛ"
    },
    whoWeAre: {
      badge: "እኛ ማን ነን",
      title: "በኢትዮጵያ ቀዳሚው ሰብአዊ ድርጅት",
      storyTitle: "የእኛ ታሪክ",
      storyText1: "የኢትዮጵያ ቀይ መስቀል ማህበር ለበርካታ አስርት ዓመታት በኢትዮጵያ የሰብአዊ እርምጃ ግንባር ቀደም ሆኖ ቆይቷል. የዓለም አቀፉ ቀይ መስቀል እና ቀይ ጨረቃ ንቅናቄ አካል በመሆን የሰውን ልጅ ስቃይ ለመከላከል እና ለማቃለል ቆርጠን ተነስተናል.",
      storyText2: "ሕይወትንና ጤናን ለመጠበቅ፣ ለሰው ልጆች መከባበርን ለማረጋገጥ እና የሰውን ልጅ ስቃይ ለመከላከልና ለማቃለል ደከመኝ ሰለቸኝ ሳይሉ እንሰራለን። በሰባቱ የቀይ መስቀል ንቅናቄ መርሆዎች የሚመራ።",
      missionTitle: "የእኛ ተልዕኮ",
      missionText: "የሰውን ልጅ ስቃይ መከላከልና ማቃለል፣ ሕይወትንና ጤናን መጠበቅ፣ ያለ ምንም አድልዎ ሰብአዊነትን ማክበር",
      visionTitle: "የእኛ ራዕይ",
      visionText: "ለተጎዱ ወገኖች ውጤታማ ድጋፍ የሚሰጥ ጠንካራ እና ራሱን የቻለ ድርጅት መሆን",
      valuesTitle: "እሴቶቻችን",
      valuesText: "በ7ቱ መርሆች የሚመራ፡ ሰብአዊነት፣ አድልዎ አለማድረግ፣ ገለልተኝነት፣ ነጻነት፣ የበጎ ፈቃድ አገልግሎት፣ አንድነት እና አለምአቀፋዊነት።",
      imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1200",
      historyLink: "/history",
      historyLinkLabel: "ሙሉ ታሪኩን ያንብቡ",
      showLess: "ያነሰ አሳይ"
    },
    services: {
      badge: "የምንሰራቸው ስራዎች",
      title: "ዋና ዋና የአገልግሎት ዘርፎቻችን።",
      items: [
        {
          id: "drm",
          title: "የአደጋ ስጋት ስራ አመራር (DRM)",
          desc: "የአደጋ ዝግጁነት እና ምላሽ፣ የአደጋ ስጋት ቅነሳ (DRR)፣ የቀድሞ ማስጠንቀቂያ ስርዓቶች እና የማህበረሰብ ፅናት ግንባታ፣ የእርዳታ ስርጭት (ምግብ፣ መጠለያ፣ ምግብ ነክ ያልሆኑ ቁሳቁሶች)",
          icon: "ShieldCheck",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "health",
          title: "የጤና እና ክብካቤ አገልግሎቶች",
          desc: "የመጀመሪያ እርዳታ ስልጠና እና ድንገተኛ የህክምና አገልግሎቶች፣ በማህበረሰብ ላይ የተመሰረቱ የጤና እና የተመጣጠነ ምግብ ፕሮግራሞች፣ ወረርሽኝ መከላከል እና ምላሽ፣ የእናቶች እና ህጻናት ጤና ድጋፍ",
          icon: "Activity",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "wash",
          title: "ውሃ፣ ሳኒቴሽን እና ንጽህና (WASH)",
          desc: "ንጹህ የመጠጥ ውሃ አቅርቦት፣ የሳኒቴሽን ተቋማት ግንባታ እና ማስተዋወቅ፣ የንጽህና ግንባታ ዘመቻዎች፣ የአደጋ ጊዜ የWASH ጣልቃ ገብነቶች",
          icon: "Droplets",
          color: "text-blue-500",
          bg: "bg-blue-50"
        },
        {
          id: "volunteer",
          title: "የበጎ ፈቃደኞች እና የወጣቶች ተሳትፎ",
          desc: "የበጎ ፈቃደኞች ምልመላ፣ ስልጠና እና ስምሪት፣ የወጣቶች ፕሮግራሞች እና የማህበረሰብ አገልግሎት ተነሳሽነቶች፣ የአቅም ግንባታ እና የማቆያ ስልቶች",
          icon: "Users",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "rfl",
          title: "ለተለያዩ ቤተሰቦች ግንኙነት መመለስ (RFL)",
          desc: "የተለያዩ የቤተሰብ አባላትን መፈለግ እና ማገናኘት፣ ለስደተኞች፣ ለተፈናቃዮች እና ለሚሰደዱ ሰዎች ድጋፍ፣ በቤተሰቦች መካከል የግንኙነት አገልግሎቶች",
          icon: "Heart",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "food",
          title: "የምግብ ዋስትና እና ኑሮ ማሻሻል",
          desc: "ለተጋላጭ ቤተሰቦች ድጋፍ፣ የኑሮ አማራጭ ማሻሻያ ፕሮግራሞች፣ የገንዘብ እና የቫውቸር እርዳታ፣ የአየር ንብረት ለውጥ መቋቋሚያ ተነሳሽነቶች",
          icon: "Plus",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "blood",
          title: "የደም አገልግሎት",
          desc: "የደም ልገሳ ዘመቻዎች፣ የደም ባንክ ድጋፍ እና አስተዳደር፣ በፈቃደኝነት ላይ የተመሰረተ የደም ልገሳ ማስተዋወቅ",
          icon: "Activity",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "values",
          title: "የሰብአዊነት እሴቶች እና መርሆዎች",
          desc: "የቀይ መስቀል መርሆዎችን (ሰብአዊነት፣ አድልዎ የለሽነት፣ ገለልተኝነት፣ ነፃነት፣ በጎ ፈቃደኝነት፣ አንድነት፣ ሁለንተናዊነት) ማስተዋወቅ፣ የማህበረሰብ ግንባታ እና ቅስቀሳ",
          icon: "Globe",
          color: "text-ercs-red",
          bg: "bg-red-50"
        }
      ],
      learnMore: "ተጨማሪ ያንብቡ"
    },
    membership: {
      badge: "አንድ ላይ ስንሆን እንበረታለን",
      title: "የዕድሜ ልክ አባል ይሁኑ።",
      desc: "የእኛን ሰብአዊ ተልዕኮ በቋሚነት የሚደግፉ በሚሊዮን የሚቆጠሩ ኢትዮጵያውያንን ይቀላቀሉ። እንደ አባል የመምረጥ መብት ያገኛሉ እና የማህበራችንን አቅጣጫ ለመወሰን ይረዳሉ።",
      features: [
        "በጠቅላላ ጉባኤዎች ላይ መሳተፍ",
        "ዘላቂ የርዳታ ስራዎችን መደገፍ",
        "ኦፊሴላዊ የአባልነት መታወቂያ ማግኘት",
        "በሀገራዊ ሰብአዊ ውሳኔዎች ላይ ድምጽ ማግኘት"
      ],
      cta: "አባልነትን ይቀላቀሉ",
      activeMembers: "ንቁ አባላት",
      tiersLabel: "የአባልነት ደረጃዎች",
      tiers: {
        individual: [
          { name: "መደበኛ አባል", price: "50-999 ETB" },
          { name: "የግል የህይወት ዘመን", price: "1000-1999 ETB" },
          { name: "የቤተሰብ የህይወት ዘመን", price: "≥ 2000 ETB" }
        ],
        corporate: [
          { name: "መደበኛ ድርጅታዊ", price: "5,000 ETB" },
          { name: "ከፍተኛ ድርጅታዊ", price: "25,000 ETB" },
          { name: "ልዩ ድርጅታዊ", price: "≥ 50,000 ETB" }
        ]
      }
    },
    news: {
      badge: "ዜና እና ሚዲያ",
      title: "የቅርብ ጊዜ ክስተቶች",
      viewAll: "ሁሉንም ዜናዎች ይመልከቱ",
      readStory: "ታሪኩን ያንብቡ"
    },
    donation: {
      badge: "አፋጣኝ እርምጃ",
      title: "የእርስዎ ስጦታ ሕይወትን ያድናል!",
      customCta: "የራስዎን ይለግሱ",
      customTitle: "የተወሰነ መጠን መለገስ ይፈልጋሉ?",
      customDesc: "እያንዳንዱ መዋጮ መጠኑ ምንም ይሁን ምን ለውጥ ያመጣል።",
      selectGift: "ስጦታውን ይምረጡ",
      tiers: [
        { amount: "100", label: "የህክምና አቅርቦቶች", desc: "ለድንገተኛ ጊዜ ሰራተኞች የመጀመሪያ እርዳታ መስጫ ቁሳቁሶችን ያቀርባል." },
        { amount: "500", label: "ንጹህ ውሃ", desc: "በድርቅ ለተጎዱ አካባቢዎች የማህበረሰብ የንጹህ ውሃ ፕሮጀክቶችን ይደግፋል." },
        { amount: "2000", label: "የደም ልገሳ", desc: "ለአንድ ቀን የክልል የደም ማእከል ስራዎችን በገንዘብ ይደግፋል." }
      ]
    },
    ctaBanner: {
      title: "አንድ ላይ በመሆን የሰው ልጅን እናጠናክራለን።",
      volunteer: "ዛሬ በጎ ፈቃደኛ ይሁኑ",
      membership: "አባልነትን ይቀላቀሉ",
      supporter: "የህይወት ዘመን ደጋፊ"
    },
    programsSection: {
      title: "የአባልነት እና የልገሳ ክፍያዎች",
      content: "የአባልነት እና ልገሳ ለድርጅታችን እና ለዓላማዎቹ ያለውን አካባቢያዊ ድጋፍ ለማጠናከር እና ለመገንባት ጠቃሚ ዕድል ይሰጣል።",
      sources: ["ዓመታዊ የአባልነት ክፍያ", "የገንዘብ ልገሳዎች"],
      membershipTitle: "የአባልነት ክፍያ",
      membershipContent: "የኢ.ቀ.መ.ማ አባልነት ዓመታዊ የአባልነት ክፍያዎችን በቀላሉ እና በቅጽበት በዲጂታል መንገድ እንዲከፍሉ ያስችልዎታል። አዲሱ ስርዓታችን ወረቀቶችን በማስወገድ ጊዜ እና ጉልበትን ይቆጥባል እንዲሁም ምቹ የኦንላይን ምዝገባን ያቀርባል።",
      donationTitle: "የልገሳ ክፍያ",
      donationContent: "ልገሳዎ በግጭቶች እና ተፈጥሮ አደጋዎች ለተጎዱ በሚሊዮን የሚቆጠሩ ወገኖች እንድንደርስ ይረዳናል። በገለልተኝነት ህይወትን ለማዳን አስቸጋሪ ቦታዎች ላይ እንገባለን። የሕይወት አድን ስራዎቻችንን በልገሳዎ ይደግፉ።",
      donationFooter: "የእርስዎ ልገሳ በጣም በሚያስፈልግበት ቦታ ይውላል"
    },
    volunteerSection: {
      title: "የበጎ ፈቃድ አገልግሎቶች",
      content: "በጎ ፈቃደኝነት የኢትዮጵያ ቀይ መስቀል ማህበር የጀርባ አጥንት ነው። በአስር ሺዎች የሚቆጠሩ በጎ ፈቃደኞቻችን በአደጋ ምላሽ እና ጤና ዙሪያ አስፈላጊ የሆኑ ሰብአዊ ስራዎችን ያከናውናሉ። በማህበረሰቡ ውስጥ ዘላቂ ለውጥ ለማምጣት ይቀላቀሉን።",
      cta: "በበጎ ፈቃደኝነት ዘላቂ ለውጥ ይፍጠሩ"
    },
    contactSection: {
      title: "ያግኙን",
      address: "ስታዲየም አዲስ አበባ ፣ ኢትዮጵያ",
      email: "info@redcrosseth.org",
      tel: "+251-115-18-01-80, +251-115-18-01-82",
      mobile: "+251-911-90-79-78, +251-913-79-88-80",
      fax: "+251-115-15-00-99"
    },
    faq: {
      badge: "ተደጋጋሚ ጥያቄዎች",
      title: "ተደጋግመው የሚጠየቁ ጥያቄዎች (FAQ)",
      subtitle: "ስለ በጎ ፈቃደኝነት፣ አባልነት እና የኢትዮጵያ ቀይ መስቀል ማህበር ድጋፍ የተለመዱ ጥያቄዎች እና ምላሾች።",
      items: [
        {
          id: "faq-1",
          question: "እንዴት በጎ ፈቃደኛ መሆን እችላለሁ?",
          answer: "የበጎ ፈቃድ አገልግሎት ለመስጠት ከፈለጉ በእኛ የበጎ ፈቃደኞች ማዕከል የተዘረዘሩትን ወቅታዊ ዕድሎች ይመልከቱ ወይም https://member.redcrosseth.org/ ይጎብኙ። አዳዲስ መረጃዎችን እና ዜናዎችን በዩቲዩብ፡ @ethiopianredcross3516፣ x.com/EthioRedCross፣ tiktok.com/@ercs1935፣ https://www.linkedin.com/company/ethiopian-red-cross-society/ በመከተል ያግኙ።"
        },
        {
          id: "faq-2",
          question: "ምን እጠብቃለሁ?",
          answer: "• የበጎ ፈቃድ ሚናዎ እና ኃላፊነቶችዎ ግልጽ መግለጫ\n• እንደ አስፈላጊነቱ ልዩ ስልጠና\n• ቀጣይነት ያለው ክትትል፣ ከአስተዳዳሪዎ ጋር መደበኛ ግንኙነትን ጨምሮ\n• የግል እድገት እና ክህሎት ማዳበርያ እድሎች"
        },
        {
          id: "faq-3",
          question: "ምን አይነት ክህሎቶች ያስፈልጉኛል?",
          answer: "መስፈርቶቹ እንደየሥራው ይለያያሉ። አንዳንድ ቦታዎች የተወሰኑ ክህሎቶችን ይጠይቃሉ፤ ለምሳሌ የተወሰነ ማህበረሰብን ሲደግፉ የተወሰነ ቋንቋ አቀላጥፎ መናገር። አንድ ሚና የተለየ ክህሎት የሚፈልግ ከሆነ፣ ከመሰማራቱ በፊት ሊኖርዎት ይገባል።"
        }
      ]
    },
    footer: {
      desc: "ከ1935 ጀምሮ በአገር አቀፍ ደረጃ ባለን የቁርጠኝነት መረብ አማካኝነት የሰውን ልጅ ስቃይ ማቃለል እና ሕይወትን፣ ጤናን እና ክብርን መጠበቅ።",
      mission: "ተልዕኳችን",
      involved: "ይሳተፉ",
      location: "የዋናው መሥሪያ ቤት ቦታ",
      rights: "ከ1935 ጀምሮ የሰውን ልጅ ስቃይ ማቃለል።",
      socialLinks: defaultFooterSocialLinks,
      missionLinks: defaultFooterMissionLinks,
      involvedLinks: defaultFooterInvolvedLinks,
      facebook: "https://www.facebook.com/EthiopianRedCrossSociety",
      twitter: "https://twitter.com/EthioRedCross",
      instagram: "https://instagram.com",
      linkedin: "https://www.linkedin.com/company/ethiopian-red-cross-society",
      phone: "+251-115-18-01-80",
      email: "info@redcrosseth.org"
    },
    dashboard: {
      mainMenu: "ዋና ማውጫ",
      dashboard: "ዳሽቦርድ",
      myProfile: "የእኔ መገለጫ",
      volunteering: "በጎ ፈቃደኝነት",
      myDonations: "የእኔ ልገሳዎች",
      impactHistory: "የተጽዕኖ ታሪክ",
      signOut: "ውጣ",
      volunteerPortal: "የበጎ ፈቃደኛ መግቢያ",
      memberPortal: "የአባል መግቢያ"
    }
  },
  om: {
    nav: {
      about: "Waa'ee Keenya",
      services: "Tajaajila",
      impact: "Dhiibbaa",
      news: "Oduu",
      organizations: "Gaaffii Tajaajilaa",
      portal: "Seeni",
      join: "Miseensa Ta'aa",
      joinVolunteer: "Fedhaan-Hojjataa Ta'aa",
      becomeMember: "Miseensa Ta'aa",
      backToHome: "Gara Fuula Jalqabaatti Deebi'aa"
    },
    auth: {
      backToHome: "Gara Fuula Jalqabaatti Deebi'aa",
      brandTitle: "Miseensa, Fedhaan-Hojjataa fi Maatii Fannoo Diimaa Ta'aa",
      brandSubtitle: "Miseensummaa, ergama fedhaan-laattummaa fi dhiibbaa namoomaa bulchuuf poortaalii Waldaa Fannoo Diimaa Itoophiyaa seenaa.",
      secureAccess: "Seensa Eegumsa Qabu",
      secureAccessDesc: "Odeeffannoo hundaaf eegumsa sadarkaa olaanaa.",
      internalPortal: "Poortaalii Keessaa",
      internalPortalDesc: "Hojjettoota fi fedhaan-laattota hayyamameef qofa.",
      welcomeBack: "Baga Nagaan Dhuftan.",
      signInSubtitle: "Gara herrega keessaniitti seenaa",
      identifierLabel: "Lakkoofsa bilbilaa, e-meeyilii ykn adda-baasaa miseensaa",
      passwordLabel: "Jecha Iccitii",
      noPasswordLabel: "Jecha iccitii malee seenaa (ID Miseensaa barbaada)",
      forgotPassword: "Jecha darbaa dagattanii?",
      signInButton: "Seenaa",
      signingIn: "Seenaa jira...",
      noAccount: "Herrega hin qabdanii?",
      joinMember: "Miseensa Ta'aa",
      joinVolunteer: "Fedhaan-Hojjataa Ta'aa",
      enterOtp: "Mirkaneessa Sadarkaa Lammaffaa (2FA)",
      otpSubtitle: "Koodii mirkaneessaa dijiitii 6 bilbila keessanitti ergame galchaa",
      verifyOtp: "Mirkaneessi & Itti Fufi",
      resendOtp: "Koodii SMS Irra Deebi'ii Ergi"
    },
    hero: {
      tagline: "Waggaa 75 Tajaajilaa",
      title1: "Lubbuu Baraaruu",
      title2: "Ilaalcha",
      title3: "Jijjiiruu.",
      subtitle: "Hawaasa keessatti jijjiirama fiduuf Waldaa Fannoo Diimaa Itiyoophiyaa (ERCS) tti makamaa. Nuti humna namoomaa kanaan qormaata kamiyyuu mo'achuu ni dandeenya jennee amanna.",
      ctaPrimary: "Eegali",
      ctaSecondary: "Amma Arjoomi",
      ctaVolunteer: "Fedheen Hojjedhu",
      ctaMembership: "Miseensummaa",
      ctaDonate: "Arjooma",
      ctaDownloadApp: "Appilikeeshinii Buufadhu",
      appDownloadUrl: "",
      pathwaysLabel: "Gargaaruuf karaa keessan filadhaa:",
      volunteers: "Tajaajiltoota",
      anniversary: "Baga Waggaa 90ffaa Milkaa'ina Namoomaa Geessan",
      imageUrl: "https://redcrosseth.org/wp-content/uploads/2025/06/90-AMET-COVER-for-website-1200-by-700.png",
      imageUrls: ["https://redcrosseth.org/wp-content/uploads/2025/06/90-AMET-COVER-for-website-1200-by-700.png"]
    },
    stats: {
      volunteers: "Tajaajiltoota",
      branches: "Dameewwan Naannoo",
      impact: "Dhiibbaa Namoomaa",
      founded: "Kan Hundeeffame",
      impactValue: "Olaana"
    },
    whoWeAre: {
      badge: "Eenyu Nu'i",
      title: "Dhaabbata namoomaa jalqabaa Itiyoophiyaa",
      storyTitle: "Seenaa Keenya",
      storyText1: "Waldaan Fannoo Diimaa Itiyoophiyaa waggoota kurnan hedduuf Itiyoophiyaa keessatti tarkaanfii namoomaa irratti shoora guddaa taphachaa jira.",
      storyText2: "Lubbuu fi fayyaa eeguuf, namoota kabajuu mirkaneessuuf, akkasumas dhiphuu namoomaa ittisuu fi hir'isuuf jabaannee hojjenna. Qajeeltoo 7n Fannoo Diimaatiin geggeeffama.",
      missionTitle: "Ergama Keenya",
      missionText: "Dhiphuu namoomaa ittisuu fi hir'isuu, lubbuu fi fayyaa eeguu, akkasumas korniyaa fi loogii malee nama kabajuu.",
      visionTitle: "Mul'ata Keenya",
      visionText: "Dhaabbata namoomaa cimaa fi of danda'e ta'anii tajaajila bu'a qabeessa kennuu",
      valuesTitle: "Gatataa Keenya",
      valuesText: "Qajeelfama torban kanaan qajeelfama: Namummaa, Wal-caalmaa dhabuu, Giddu-galeessummaa, Bilisummaa, Tajaajila Fedhii, Tokkummaa fi Addunyaa hundaa.",
      imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1200",
      historyLink: "/history",
      historyLinkLabel: "Seenaa Guutuu Dubbisi",
      showLess: "Gabaabsi"
    },
    services: {
      badge: "Maal Hojjenna",
      title: "Bakka Tajaajila Keenya Ijoo.",
      items: [
        {
          id: "drm",
          title: "Bulchiinsa Sodaa Balaa (DRM)",
          desc: "Qophaa''ummaa fi deebii ariifachiisaa balaa, hir''isuu sodaa balaa (DRR), sirna akeekkachiisa duraa fi ijaarsa danda''amummaa hawaasaa, raabsawwan gargaarsaa",
          icon: "ShieldCheck",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "health",
          title: "Tajaajila Fayyaa fi Kunuunsaa",
          desc: "Leenjii gargaarsa jalqabaa fi tajaajila wal''aansa ariifachiisaa, sagantaalee fayyaa fi soorataa hawaasa irratti hundaa''an, ittisa fi deebii dhibee daddarbaa",
          icon: "Activity",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "wash",
          title: "Bishaan, Saaniteeshinii fi Qulqullina (WASH)",
          desc: "Dhiyeessii bishaan dhugaatii qulqulluu, ijaarsa fi beeksisa tajaajila saaniteeshinii, duula hubannoo qulqullinaa, gidduu-seensa WASH ariifachiisaa",
          icon: "Droplets",
          color: "text-blue-500",
          bg: "bg-blue-50"
        },
        {
          id: "volunteer",
          title: "Fedhaan-laattotaa fi Hirmaanna Dargaggootaa",
          desc: "Miseensomsuu, leenjisuu fi bobbaasuu fedhaan-laattotaa, sagantaalee dargaggootaa fi tabaqaalee tajaajila hawaasaa, ijaarsa dandeettii",
          icon: "Users",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "rfl",
          title: "Wal-qunnamsiisuu Miseensota Maatii (RFL)",
          desc: "Barbaaduu fi wal-qunnamsiisuu miseensota maatii addaan galanii, deeggarsa godaantotaa, baqattootaa fi namoota biyya keessatti buqa''aniif",
          icon: "Heart",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "food",
          title: "Wabii Nyaataa fi Jireenyaa",
          desc: "Deeggarsa maatiiwwan miidhamoo ta''aniif, sagantaalee bal''ina jireenyaa, gargaarsa maallaqaa fi voocherii, tabaqaalee danda''amummaa qilleensaa",
          icon: "Plus",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "blood",
          title: "Tajaajila Dhiigaa",
          desc: "Duulota dhiiga arjoomuu, deeggarsa fi bulchiinsa baankii dhiigaa, beeksisa fedhaan dhiiga arjoomuu",
          icon: "Activity",
          color: "text-ercs-red",
          bg: "bg-red-50"
        },
        {
          id: "values",
          title: "Gatattowwan fi Qajeeltoowwan Namoomaa",
          desc: "Beeksisa qajeeltoowwan Fannoo Diimaa (namooma, wal-qixxummaa, giddu-galeessummaa, of-danda''uu, fedhaan tajaajiluu, tokkummaa)",
          icon: "Globe",
          color: "text-ercs-red",
          bg: "bg-red-50"
        }
      ],
      learnMore: "Bal'inaan Dubbisi"
    },
    membership: {
      badge: "Tokkummaan Ni Jabaanna",
      title: "Miseensa Dhaabbataa Ta'aa.",
      desc: "Miliyoonaan lakkaa'aman lammiilee Itiyoophiyaa ergama namoomaa keenya dhaabbataan deeggaran tti makamaa. Akka miseensaatti mirga sagalee kennuu ni qabaattu.",
      features: [
        "Yaa'ii Walii Galaa irratti hirmaachuu",
        "Hojii gargaarsaa ittifufiinsa qabu deeggaruun",
        "Waraqaa eenyummaa miseensummaa fudhachuun",
        "Murteewwan namoomaa biyyaalessaa irratti sagalee qabaachuu"
      ],
      cta: "Miseensummaan Makami",
      activeMembers: "Miseensota Sosocho'an",
      tiersLabel: "Sadarkaa Miseensummaa",
      tiers: {
        individual: [
          { name: "Miriitii Idilee", price: "50-999 ETB" },
          { name: "Umrii Guutuu Dhuunfaa", price: "1000-1999 ETB" },
          { name: "Umrii Guutuu Maatii", price: "≥ 2,000 ETB" }
        ],
        corporate: [
          { name: "Dhaabbata Idilee", price: "5,000 ETB" },
          { name: "Dhaabbata Olaanaa", price: "25,000 ETB" },
          { name: "Dhaabbata Addaa", price: "≥ 50,000 ETB" }
        ]
      }
    },
    news: {
      badge: "Oduu & Miidiyaa",
      title: "Wanta Haaraa",
      viewAll: "Oduu Hunda Ilaali",
      readStory: "Sheekkoo Dubbisi"
    },
    donation: {
      badge: "Tarkaanfii Ariifachiisaa",
      title: "Kennaan Keessan Lubbuu Baraara.",
      customCta: "Arjooma Addaa",
      customTitle: "Hamma addaa arjoomuu barbaadduu?",
      customDesc: "Gargaarsi kamiyyuu, hamma isaa irratti hundaa'uun jijjiirama ni fida.",
      selectGift: "Kennaa Filadhu",
      tiers: [
        { amount: "100", label: "Wantoota Fayyaa", desc: "Namoota deebii ariifachiisaa kennaniif meeshaalee jalqabaa kenna." },
        { amount: "500", label: "Bishaan Qulqulluu", desc: "Naannolee hongeen miidhamaniif pirojeektii bishaan hawaasaa deeggara." },
        { amount: "2000", label: "Dhiiga Arjoomuu", desc: "Guyyaa tokkoof socho''ii gidduu gala dhiigaa naannoo deeggara." }
      ]
    },
    ctaBanner: {
      title: "Waliin Ta'uun Namooma Ni Jabeessina.",
      volunteer: "Har'a Fedheen Hojjedhu",
      membership: "Itooma itti makami",
      supporter: "Deggartuu Umrii Guutuu"
    },
    programsSection: {
      title: "Kaffaltii Miseensummaafi Kennataa",
      content: "Miseensummaafi kennatni deeggarsa naannoo dhaabbata keenyaafi dhimmoota isaatiif qabu cimsuufi irratti ijaaruuf carraaqqii guddaa dha.",
      sources: ["Kaffaltii Miseensummaa Waggaa", "Kennata Maallaqaa"],
      membershipTitle: "Kaffaltii Miseensummaa",
      membershipContent: "Miseensummaan ERCS kaffaltii miseensummaa waggaa karaa dijitaalaatiin salphaatti akka kaffaltan isin dandeessisa. Sirni keenya haaraan yeroofi humna qusachuun galmee onlaayinii mijeessa.",
      donationTitle: "Kaffaltii Kennataa",
      donationContent: "Arjoomni keessan namoota miiliyoonaan lakkaa'aman rakkoo uumamaafi walitti bu'iinsaan miidhaman bira akka geenyu nu gargaara. Addunyaa kana keessatti deeggarsa ariifachiisaa dhiyeessuuf nu waliin ta'aa.",
      donationFooter: "KENNATNI KEESSAN IDDOO HUNDA CAALAA BARBAACHISUTTI OOLA"
    },
    volunteerSection: {
      title: "Tajaajila Fedhii",
      content: "Fedhiin tajaajiluu wiirtuu sochii Sosayeti Qaxxaamura Diimaa Itoophiyaati. Tajaajiltoonni keenya kumaatamatti lakkaa'aman hojii namoomaa murteessaa ta'e ni hojjetu. Waliin ta'uun hawaasa ni cimsinna.",
      cta: "TAJAAJILA FEDHIITIIN JIJJIIRAMA HIN BADNE FIKKERSAA"
    },
    contactSection: {
      title: "Nu Quunnamaa",
      address: "Istadiyeemii Finfinnee, ITOOPHIYAA",
      email: "info@redcrosseth.org",
      tel: "+251-115-18-01-80, +251-115-18-01-82",
      mobile: "+251-911-90-79-78, +251-913-79-88-80",
      fax: "+251-115-15-00-99"
    },
    faq: {
      badge: "Gaaffilee Yeroo Baay'ee",
      title: "Gaaffilee Yeroo Baay'ee Gaafataman (FAQ)",
      subtitle: "Waa'ee tajaajila fedhii, miseensummaa fi arjoomaa ilaalchisee gaaffilee beekamoo fi deebiiwwan isaanii.",
      items: [
        {
          id: "faq-1",
          question: "Akkamitti fedhaan-laattuu ta'uu danda'a?",
          answer: "Tajaajila fedhii kennuu yoo barbaaddan, carraawwan Wiirtuu Fedhaan-laattotaa keenya irratti tarreeffaman ilaalaa ykn https://member.redcrosseth.org/ daawwadhaa. Odeeffannoo dabalataaf YouTube: @ethiopianredcross3516, x.com/EthioRedCross , tiktok.com/@ercs1935, https://www.linkedin.com/company/ethiopian-red-cross-society/ irratti nu hordofaa."
        },
        {
          id: "faq-2",
          question: "Maal eeguu danda'a?",
          answer: "• Ibsa ifa ta'e kan gahee fi itti gaafatamummaa tajaajila fedhii keessanii\n• Leenjii addaa, yoo barbaachise\n• Hordoffii walitti fufaa, hoggantoota waliin walqunnamtii idilee dabalatee\n• Carraawwan guddina dhuunfaa"
        },
        {
          id: "faq-3",
          question: "Dandeettii akkamiitu na barbaachisa?",
          answer: "Ulaagaaleen akkaataa gahee hojiitiin garaagarummaa qabu. Bakka tokko tokko dandeettii addaa barbaadu, fakkeenyaaf afaan tokko sirriitti dubbachuu. Yoo gaheen sun dandeettii addaa barbaade, bobba'uu dura qabaachuu qabdu."
        }
      ]
    },
    footer: {
      desc: "Waggaa 1935 jalqabee guutuu biyyattiitti networkii keenya kanaan dhiphuu namoomaa hir'isuu fi lubbuu, fayyaa fi ulfina namaa eeguu.",
      mission: "Ergama Keenya",
      involved: "Hirmaadhaa",
      location: "Bakka Waajjira Ol-aanaa",
      rights: "Waggaa 1935 jalqabee dhiphuu namoomaa hir'isuu.",
      socialLinks: defaultFooterSocialLinks,
      missionLinks: defaultFooterMissionLinks,
      involvedLinks: defaultFooterInvolvedLinks,
      facebook: "https://www.facebook.com/EthiopianRedCrossSociety",
      twitter: "https://twitter.com/EthioRedCross",
      instagram: "https://instagram.com",
      linkedin: "https://www.linkedin.com/company/ethiopian-red-cross-society",
      phone: "+251-115-18-01-80",
      email: "info@redcrosseth.org"
    },
    dashboard: {
      mainMenu: "Baafata Guddaa",
      dashboard: "Daashboordii",
      myProfile: "Pirofaayilii Koo",
      volunteering: "Tajaajila Fedhii",
      myDonations: "Arjooma Koo",
      impactHistory: "Seenaa Dhiibbaa",
      signOut: "Ba'i",
      volunteerPortal: "Poortaalii Fedhaan Hojjetaa",
      memberPortal: "Poortaalii Miseensaa"
    }
  }
};

function mergeLocale<T extends typeof baseTranslations.en>(base: T, extra: typeof uiCopy.en) {
  return {
    ...base,
    ...extra,
    auth: { ...base.auth, ...extra.auth },
    dashboard: { ...base.dashboard, ...extra.dashboard },
  };
}

export const translations = {
  en: mergeLocale(baseTranslations.en, uiCopy.en),
  am: mergeLocale(baseTranslations.am, uiCopy.am),
  om: mergeLocale(baseTranslations.om, uiCopy.om),
};
