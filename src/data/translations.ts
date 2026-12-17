import { Language } from "../types";

export const TRANSLATIONS: Record<
  Language,
  {
    brandTagline: string;
    nav: {
      home: string;
      features: string;
      schemes: string;
      howItWorks: string;
      about: string;
      workspace: string;
      login: string;
    };
    hero: {
      headlinePart1: string;
      headlineHighlight: string;
      headlinePart2: string;
      subheadline: string;
      ctaPrimary: string;
      ctaSecondary: string;
    };
    featuresSection: {
      title: string;
      viewAll: string;
      cards: Array<{
        id: string;
        title: string;
        desc: string;
      }>;
    };
  }
> = {
  en: {
    brandTagline: "AI Credit Assistant for Small Businesses",
    nav: {
      home: "Home",
      features: "Features",
      schemes: "Schemes",
      howItWorks: "How it Works",
      about: "About",
      workspace: "Open Workspace",
      login: "Login",
    },
    hero: {
      headlinePart1: "From Handwritten Khata to ",
      headlineHighlight: "Loan-Ready",
      headlinePart2: " Documents",
      subheadline:
        "An agentic AI assistant that digitizes your business records, analyses finances, finds the right government schemes and helps you prepare complete loan applications.",
      ctaPrimary: "Get Started",
      ctaSecondary: "See How it Works",
    },
    featuresSection: {
      title: "Key Features",
      viewAll: "View All Features",
      cards: [
        {
          id: "khata",
          title: "Smart Khata Digitisation",
          desc: "Convert handwritten records and bills to digital ledger",
        },
        {
          id: "voice",
          title: "Voice Business Assistant",
          desc: "Interact in Kannada, Hindi or English",
        },
        {
          id: "analysis",
          title: "Financial Analysis",
          desc: "Get income, expense and cash flow insights",
        },
        {
          id: "analysis-overdue",
          title: "Overdue Payment Recovery",
          desc: "Identify pending payments and send reminder messages",
        },
        {
          id: "readiness",
          title: "Loan Readiness Assessment",
          desc: "Know your credit readiness and missing requirements",
        },
        {
          id: "schemes",
          title: "Government Scheme Matching",
          desc: "Find suitable schemes (MUDRA, PMEGP, etc.) with official sources",
        },
        {
          id: "gap-closer",
          title: "Application Gap-Closer",
          desc: "Detect missing documents and guide you to complete them",
        },
        {
          id: "recovery",
          title: "Rejection Recovery Agent",
          desc: "Understand rejection reasons and prepare a corrected application",
        },
      ],
    },
  },
  kn: {
    brandTagline: "ಸಣ್ಣ ಉದ್ಯಮಗಳಿಗೆ AI ಸಾಲ ಸಹಾಯಕ",
    nav: {
      home: "ಮುಖಪುಟ",
      features: "ವೈಶಿಷ್ಟ್ಯಗಳು",
      schemes: "ಯೋಜನೆಗಳು",
      howItWorks: "ಕಾರ್ಯವಿಧಾನ",
      about: "ನಮ್ಮ ಬಗ್ಗೆ",
      workspace: "ಕಾರ್ಯಸ್ಥಳ ತೆರೆಯಿರಿ",
      login: "ಲಾಗಿನ್",
    },
    hero: {
      headlinePart1: "ಕೈಬರಹದ ಖಾತಾ ಪುಸ್ತಕದಿಂದ ",
      headlineHighlight: "ಸಾಲಕ್ಕೆ-ಸಿದ್ಧ",
      headlinePart2: " ದಾಖಲೆಗಳವರೆಗೆ",
      subheadline:
        "ನಿಮ್ಮ ವ್ಯಾಪಾರ ದಾಖಲೆಗಳನ್ನು ಡಿಜಿಟಲ್ ಮಾಡುವ, ಹಣಕಾಸು ವಿಶ್ಲೇಷಿಸುವ, ಸೂಕ್ತ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕುವ ಮತ್ತು ಸಂಪೂರ್ಣ ಸಾಲ ಅರ್ಜಿ ಸಿದ್ಧಪಡಿಸುವ ಏಜೆಂಟಿಕ್ AI ಸಹಾಯಕ.",
      ctaPrimary: "ಪ್ರಾರಂಭಿಸಿ",
      ctaSecondary: "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ನೋಡಿ",
    },
    featuresSection: {
      title: "ಪ್ರಮುಖ ವೈಶಿಷ್ಟ್ಯಗಳು",
      viewAll: "ಎಲ್ಲಾ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ನೋಡಿ",
      cards: [
        {
          id: "khata",
          title: "ಸ್ಮಾರ್ಟ್ ಖಾತಾ ಡಿಜಿಟಲೀಕರಣ",
          desc: "ಕೈಬರಹದ ದಾಖಲೆಗಳು ಮತ್ತು ಬಿಲ್ಲುಗಳನ್ನು ಡಿಜಿಟಲ್ ಲೆಡ್ಜರ್‌ಗೆ ಪರಿವರ್ತಿಸಿ",
        },
        {
          id: "voice",
          title: "ಧ್ವನಿ ವ್ಯಾಪಾರ ಸಹಾಯಕ",
          desc: "ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ",
        },
        {
          id: "analysis",
          title: "ಹಣಕಾಸು ವಿಶ್ಲೇಷಣೆ",
          desc: "ಆದಾಯ, ವೆಚ್ಚ ಮತ್ತು ನಗದು ಹರಿವಿನ ಒಳನೋಟಗಳನ್ನು ಪಡೆಯಿರಿ",
        },
        {
          id: "analysis-overdue",
          title: "ಬಾಕಿ ಪಾವತಿ ವಸೂಲಾತಿ",
          desc: "ಬಾಕಿ ಉಳಿದ ಪಾವತಿಗಳನ್ನು ಗುರುತಿಸಿ ಮತ್ತು ಜ್ಞಾಪನೆ ಸಂದೇಶ ಕಳುಹಿಸಿ",
        },
        {
          id: "readiness",
          title: "ಸಾಲ ಸಿದ್ಧತೆ ಮೌಲ್ಯಮಾಪನ",
          desc: "ನಿಮ್ಮ ಸಾಲದ ಸಿದ್ಧತೆ ಮತ್ತು ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ತಿಳಿಯಿರಿ",
        },
        {
          id: "schemes",
          title: "ಸರ್ಕಾರಿ ಯೋಜನೆ ಹೊಂದಾಣಿಕೆ",
          desc: "MUDRA, PMEGP ಮುಂತಾದ ಸೂಕ್ತ ಯೋಜನೆಗಳನ್ನು ಅಧಿಕೃತ ಮೂಲಗಳೊಂದಿಗೆ ಹುಡುಕಿ",
        },
        {
          id: "gap-closer",
          title: "ದಾಖಲೆ ಕೊರತೆ ನಿವಾರಕ",
          desc: "ಕಾಣೆಯಾದ ದಾಖಲೆಗಳನ್ನು ಗುರುತಿಸಿ ಮತ್ತು ಪೂರ್ಣಗೊಳಿಸಲು ಮಾರ್ಗದರ್ಶನ ನೀಡಿ",
        },
        {
          id: "recovery",
          title: "ತಿರಸ್ಕರಣೆ ಮರು-ಅರ್ಜಿ ಏಜೆಂಟ್",
          desc: "ತಿರಸ್ಕರಣೆ ಕಾರಣಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ಸರಿಪಡಿಸಿದ ಅರ್ಜಿ ಸಿದ್ಧಪಡಿಸಿ",
        },
      ],
    },
  },
  hi: {
    brandTagline: "लघु व्यवसायों के लिए AI ऋण सहायक",
    nav: {
      home: "होम",
      features: "विशेषताएं",
      schemes: "योजनाएं",
      howItWorks: "यह कैसे काम करता है",
      about: "हमारे बारे में",
      workspace: "वर्कस्पेस खोलें",
      login: "लॉगिन",
    },
    hero: {
      headlinePart1: "हस्तलिखित खाता से ",
      headlineHighlight: "लोन-तैयार",
      headlinePart2: " दस्तावेज़ों तक",
      subheadline:
        "एक एजेंटिक AI सहायक जो आपके व्यापार रिकॉर्ड को डिजिटल बनाता है, वित्त का विश्लेषण करता है, सही सरकारी योजनाएं खोजता है और पूर्ण ऋण आवेदन तैयार करने में मदद करता है।",
      ctaPrimary: "शुरू करें",
      ctaSecondary: "देखें यह कैसे काम करता है",
    },
    featuresSection: {
      title: "मुख्य विशेषताएं",
      viewAll: "सभी विशेषताएं देखें",
      cards: [
        {
          id: "khata",
          title: "स्मार्ट खाता डिजिटलीकरण",
          desc: "हस्तलिखित रिकॉर्ड और बिलों को डिजिटल बहीखाते में बदलें",
        },
        {
          id: "voice",
          title: "वॉइस बिजनेस असिस्टेंट",
          desc: "कन्नड़, हिंदी या अंग्रेजी में बातचीत करें",
        },
        {
          id: "analysis",
          title: "वित्तीय विश्लेषण",
          desc: "आय, खर्च और नकदी प्रवाह की जानकारी प्राप्त करें",
        },
        {
          id: "analysis-overdue",
          title: "बकाया भुगतान रिकवरी",
          desc: "लंबित भुगतानों की पहचान करें और रिमाइंडर संदेश भेजें",
        },
        {
          id: "readiness",
          title: "लोन तैयारी मूल्यांकन",
          desc: "अपनी ऋण तैयारी और अधूरी आवश्यकताओं को जानें",
        },
        {
          id: "schemes",
          title: "सरकारी योजना मिलान",
          desc: "आधिकारिक स्रोतों के साथ MUDRA, PMEGP जैसी उपयुक्त योजनाएं खोजें",
        },
        {
          id: "gap-closer",
          title: "आवेदन गैप-क्लोज़र",
          desc: "अधूरे दस्तावेज़ों का पता लगाएं और उन्हें पूरा करने में मार्गदर्शन पाएं",
        },
        {
          id: "recovery",
          title: "अस्वीकृति रिकवरी एजेंट",
          desc: "अस्वीकृति के कारण समझें और सुधारा हुआ आवेदन तैयार करें",
        },
      ],
    },
  },
};
