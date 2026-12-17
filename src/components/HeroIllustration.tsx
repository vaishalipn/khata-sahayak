import React from "react";

interface HeroIllustrationProps {
  readinessScore?: number;
}

export const HeroIllustration: React.FC<HeroIllustrationProps> = ({ readinessScore = 87 }) => {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readinessScore / 100) * circumference;

  return (
    <div className="relative w-full max-w-[600px] mx-auto select-none">
      <svg
        viewBox="0 0 640 390"
        className="w-full h-auto drop-shadow-sm"
        role="img"
        aria-label="Illustration showing a handwritten Khata notebook converting into a digital Loan Readiness dashboard"
      >
        <defs>
          <linearGradient id="sageBlob" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6F2DF" />
            <stop offset="100%" stopColor="#D8ECD1" />
          </linearGradient>
          <linearGradient id="notebookCover" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6CEAE" />
            <stop offset="100%" stopColor="#D3B389" />
          </linearGradient>
          <linearGradient id="laptopBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E9ECE9" />
            <stop offset="100%" stopColor="#C4C9C5" />
          </linearGradient>
          <filter id="softShadow" x="-10%" y="-10%" width="125%" height="125%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#14221B" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* Organic sage background shape */}
        <path
          d="M52,195 C38,110 120,45 235,58 C345,70 430,22 525,58 C608,88 632,185 596,268 C562,345 452,372 325,358 C185,342 66,288 52,195 Z"
          fill="url(#sageBlob)"
        />

        {/* Hand-drawn spark lines top-right */}
        <g stroke="#2F6E44" strokeWidth="3.2" strokeLinecap="round">
          <line x1="575" y1="54" x2="583" y2="34" />
          <line x1="590" y1="64" x2="608" y2="48" />
          <line x1="597" y1="81" x2="615" y2="79" />
        </g>

        {/* Handwritten Khata Notebook (left) */}
        <g transform="translate(22, 118) rotate(-6)" filter="url(#softShadow)">
          {/* Book outer cover */}
          <rect x="0" y="0" width="230" height="196" rx="10" fill="url(#notebookCover)" />
          {/* Inner cream page */}
          <rect x="7" y="7" width="216" height="180" rx="6" fill="#FBF6EA" stroke="#DCC9AD" strokeWidth="1.2" />
          {/* Spiral / Spine crease */}
          <line x1="16" y1="7" x2="16" y2="187" stroke="#CBB290" strokeWidth="1.5" strokeDasharray="3 4" />

          {/* Notebook Header: Khata */}
          <text
            x="118"
            y="34"
            textAnchor="middle"
            fill="#4F3C29"
            fontSize="20"
            fontWeight="600"
            fontFamily="Georgia, serif"
            fontStyle="italic"
          >
            Khata
          </text>
          <line x1="22" y1="45" x2="214" y2="45" stroke="#B79A77" strokeWidth="1.4" />

          {/* Column Headers */}
          <text x="30" y="64" fill="#5A4735" fontSize="13" fontWeight="600" fontFamily="Georgia, serif">
            Date
          </text>
          <text x="86" y="64" fill="#5A4735" fontSize="13" fontWeight="600" fontFamily="Georgia, serif">
            Details
          </text>
          <text x="160" y="64" fill="#5A4735" fontSize="13" fontWeight="600" fontFamily="Georgia, serif">
            Amount
          </text>

          {/* Vertical & Horizontal Ruled Lines */}
          <line x1="76" y1="45" x2="76" y2="180" stroke="#C8B193" strokeWidth="1.1" />
          <line x1="152" y1="45" x2="152" y2="180" stroke="#C8B193" strokeWidth="1.1" />
          <line x1="22" y1="72" x2="214" y2="72" stroke="#D5C1A5" strokeWidth="1.1" />
          <line x1="22" y1="104" x2="214" y2="104" stroke="#E5D6BF" strokeWidth="1" />
          <line x1="22" y1="136" x2="214" y2="136" stroke="#E5D6BF" strokeWidth="1" />
          <line x1="22" y1="168" x2="214" y2="168" stroke="#E5D6BF" strokeWidth="1" />

          {/* Handwritten Ledger Rows */}
          <g fill="#463728" fontSize="13.5" fontFamily="'DM Sans', sans-serif" fontStyle="italic">
            <text x="27" y="94">12/09</text>
            <text x="86" y="94">Sales</text>
            <text x="163" y="94">5,000</text>

            <text x="27" y="126">14/09</text>
            <text x="84" y="126">Material</text>
            <text x="163" y="126">2,000</text>

            <text x="27" y="158">16/09</text>
            <text x="86" y="158">Sales</text>
            <text x="163" y="158">4,500</text>
          </g>
        </g>

        {/* Curved Conversion Arrow */}
        <g fill="none" stroke="#1E6B3A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M188,82 C215,52 260,52 288,78" />
          <polyline points="278,80 290,80 288,68" />
        </g>

        {/* Laptop Frame (right) */}
        <g transform="translate(274, 72) rotate(2.5)" filter="url(#softShadow)">
          {/* Screen Lid */}
          <rect x="22" y="0" width="286" height="196" rx="12" fill="#18201C" />
          {/* Inner Display */}
          <rect x="31" y="9" width="268" height="175" rx="6" fill="#F8FAF7" />

          {/* Laptop Screen Top Bar */}
          <rect x="31" y="9" width="268" height="28" rx="6" fill="#FFFFFF" />
          <line x1="31" y1="37" x2="299" y2="37" stroke="#E4EAE1" strokeWidth="1" />
          {/* Mini Bar Logo */}
          <rect x="43" y="18" width="3" height="9" rx="1" fill="#166534" />
          <rect x="48" y="15" width="3" height="12" rx="1" fill="#166534" />
          <rect x="53" y="12" width="3" height="15" rx="1" fill="#0B4628" />
          <text x="62" y="26" fill="#14221B" fontSize="11" fontWeight="700" fontFamily="'Plus Jakarta Sans', sans-serif">
            Khata-Sahayak
          </text>

          {/* Left Mini Bar Chart Card */}
          <rect x="41" y="47" width="122" height="126" rx="6" fill="#FFFFFF" stroke="#E4EAE1" strokeWidth="1" />
          {/* Y-axis ticks */}
          <g fill="#7A867F" fontSize="7" fontFamily="monospace">
            <text x="47" y="75">40</text>
            <text x="47" y="98">20</text>
            <text x="51" y="122">0</text>
          </g>
          <line x1="60" y1="72" x2="154" y2="72" stroke="#EEF2EC" strokeWidth="0.8" />
          <line x1="60" y1="95" x2="154" y2="95" stroke="#EEF2EC" strokeWidth="0.8" />
          <line x1="60" y1="120" x2="154" y2="120" stroke="#D7E0D4" strokeWidth="1" />
          {/* Green Bars */}
          <rect x="65" y="97" width="10" height="23" rx="1.5" fill="#77B983" />
          <rect x="81" y="88" width="10" height="32" rx="1.5" fill="#469658" />
          <rect x="97" y="82" width="10" height="38" rx="1.5" fill="#2E8547" />
          <rect x="113" y="64" width="10" height="56" rx="1.5" fill="#196A36" />
          <rect x="129" y="57" width="10" height="63" rx="1.5" fill="#0B4628" />

          {/* Right Readiness Gauge Card */}
          <rect x="171" y="47" width="118" height="126" rx="6" fill="#FFFFFF" stroke="#E4EAE1" strokeWidth="1" />
          <text
            x="230"
            y="62"
            textAnchor="middle"
            fill="#1D2C24"
            fontSize="9"
            fontWeight="600"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            Loan Readiness
          </text>

          {/* Circular Progress Ring */}
          <g transform="translate(230, 96)">
            <circle r={radius} fill="none" stroke="#E6EDE3" strokeWidth="6" />
            <circle
              r={radius}
              fill="none"
              stroke="#1E7A45"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90)"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#14221B"
              fontSize="13"
              fontWeight="700"
              fontFamily="'JetBrains Mono', monospace"
            >
              {readinessScore}%
            </text>
          </g>

          {/* Three Checklist Items */}
          <g fontSize="7.8" fill="#2D3D34" fontFamily="'DM Sans', sans-serif" fontWeight="500">
            <circle cx="184" cy="136" r="4.5" fill="#1E7A45" />
            <path d="M181.8,136 L183.5,137.7 L186.5,134.5" fill="none" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
            <text x="193" y="138.5">Records Digitized</text>

            <circle cx="184" cy="150" r="4.5" fill="#1E7A45" />
            <path d="M181.8,150 L183.5,151.7 L186.5,148.5" fill="none" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
            <text x="193" y="152.5">Eligibility Checked</text>

            <circle cx="184" cy="164" r="4.5" fill="#1E7A45" />
            <path d="M181.8,164 L183.5,165.7 L186.5,162.5" fill="none" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
            <text x="193" y="166.5">Documents Ready</text>
          </g>

          {/* Laptop Keyboard Base */}
          <polygon points="18,196 312,196 346,238 -16,238" fill="url(#laptopBody)" />
          <rect x="44" y="203" width="242" height="16" rx="2" fill="#464D49" opacity="0.72" />
          <rect x="132" y="223" width="66" height="10" rx="2" fill="#B2B9B4" />
          <path d="M-16,238 L346,238 L342,243 L-12,243 Z" fill="#9CA39E" />
        </g>
      </svg>
    </div>
  );
};
