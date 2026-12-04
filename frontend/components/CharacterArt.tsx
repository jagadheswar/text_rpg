"use client";

import { useId } from "react";

type ArtKind = "warrior" | "mage" | "rogue" | "goblin" | "unknown";

interface CharacterArtProps {
  kind: string;
  name?: string;
  className?: string;
}

const ART_COLORS: Record<ArtKind, string> = {
  warrior: "#f0b35f",
  mage: "#8c7dff",
  rogue: "#4dd9a0",
  goblin: "#8bcf54",
  unknown: "#7d8aa8",
};

function resolveArt(kind: string, name = ""): ArtKind {
  const normalized = kind.toLowerCase();
  if (normalized === "warrior" || normalized === "mage" || normalized === "rogue") {
    return normalized;
  }

  const enemy = name.toLowerCase();
  if (enemy.includes("goblin")) {
    return "goblin";
  }
  if (enemy.includes("mage") || enemy.includes("archmage")) {
    return "mage";
  }
  if (enemy.includes("rogue") || enemy.includes("bandit")) {
    return "rogue";
  }
  if (
    enemy.includes("warrior") ||
    enemy.includes("orc") ||
    enemy.includes("knight") ||
    enemy.includes("champion")
  ) {
    return "warrior";
  }
  return "unknown";
}

const STARS = [
  [38, 44, 1.4],
  [72, 27, 0.9],
  [196, 38, 1.2],
  [214, 78, 0.8],
  [30, 112, 1],
  [205, 132, 1.5],
  [51, 188, 0.9],
  [188, 196, 1.1],
  [111, 25, 0.8],
  [158, 215, 0.7],
] as const;

export function CharacterArt({ kind, name, className = "" }: CharacterArtProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const art = resolveArt(kind, name);
  const accent = ART_COLORS[art];
  const gradient = (suffix: string) => `url(#${uid}-${suffix})`;

  return (
    <div className={`character-art character-art-${art} ${className}`.trim()}>
      <svg
        viewBox="0 0 240 240"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="35%" r="78%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
            <stop offset="52%" stopColor="#19133f" />
            <stop offset="100%" stopColor="#050713" />
          </radialGradient>
          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#795116" />
            <stop offset="28%" stopColor="#ffe7a2" />
            <stop offset="52%" stopColor="#c99136" />
            <stop offset="78%" stopColor="#fff0bd" />
            <stop offset="100%" stopColor="#8d5c18" />
          </linearGradient>
          <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c8d4ef" />
            <stop offset="38%" stopColor="#69799e" />
            <stop offset="72%" stopColor="#35415f" />
            <stop offset="100%" stopColor="#151c2e" />
          </linearGradient>
          <linearGradient id={`${uid}-dark`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#242044" />
            <stop offset="100%" stopColor="#090b18" />
          </linearGradient>
          <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a9d878" />
            <stop offset="100%" stopColor="#477d39" />
          </linearGradient>
          <linearGradient id={`${uid}-red`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f06a72" />
            <stop offset="100%" stopColor="#691d3a" />
          </linearGradient>
          <linearGradient id={`${uid}-blue`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d5f7ff" />
            <stop offset="45%" stopColor="#51d9ff" />
            <stop offset="100%" stopColor="#3560d9" />
          </linearGradient>
          <linearGradient id={`${uid}-teal`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b8ffe9" />
            <stop offset="52%" stopColor="#39d6a0" />
            <stop offset="100%" stopColor="#11634f" />
          </linearGradient>
          <linearGradient id={`${uid}-violet`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbb6ff" />
            <stop offset="48%" stopColor="#7d57e9" />
            <stop offset="100%" stopColor="#2d1d76" />
          </linearGradient>
          <filter id={`${uid}-glow`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width="240" height="240" fill={gradient("bg")} />
        <circle
          cx="120"
          cy="120"
          r="87"
          fill="none"
          stroke={accent}
          strokeOpacity="0.24"
          strokeWidth="1"
        />
        <circle
          cx="120"
          cy="120"
          r="75"
          fill="none"
          stroke="#ffe6a6"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="3 8"
        />
        <path
          d="M22 88 L120 20 L218 88"
          fill="none"
          stroke={accent}
          strokeOpacity="0.1"
          strokeWidth="18"
        />
        <path
          d="M28 148 L120 214 L212 148"
          fill="none"
          stroke="#ffe6a6"
          strokeOpacity="0.07"
          strokeWidth="22"
        />

        {STARS.map(([x, y, r], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={r}
            fill="#fff1c7"
            opacity={index % 3 === 0 ? 0.85 : 0.4}
          />
        ))}

        {art === "warrior" && (
          <WarriorArt uid={uid} gradient={gradient} />
        )}
        {art === "mage" && <MageArt uid={uid} gradient={gradient} />}
        {art === "rogue" && <RogueArt uid={uid} gradient={gradient} />}
        {art === "goblin" && <GoblinArt uid={uid} gradient={gradient} />}
        {art === "unknown" && <UnknownArt uid={uid} gradient={gradient} />}
      </svg>
      <span className="character-art-shine" aria-hidden="true" />
    </div>
  );
}

interface ArtProps {
  uid: string;
  gradient: (suffix: string) => string;
}

function WarriorArt({ uid, gradient }: ArtProps) {
  return (
    <g>
      <path
        d="M67 203 L55 135 Q58 119 74 112 L97 102 L120 121 L145 102 L166 113 Q182 121 184 138 L174 204 Q120 220 67 203 Z"
        fill={gradient("red")}
        opacity="0.78"
      />
      <g transform="rotate(18 181 92)">
        <path d="M169 30 L181 9 L193 30 L190 112 L172 112 Z" fill={gradient("steel")} />
        <path d="M181 9 L181 112" stroke="#eef4ff" strokeOpacity="0.55" strokeWidth="1.5" />
        <rect x="163" y="108" width="36" height="9" rx="4" fill={gradient("gold")} />
        <rect x="176" y="116" width="10" height="27" rx="4" fill="#432817" />
        <circle cx="181" cy="147" r="6" fill={gradient("gold")} />
      </g>

      <path
        d="M83 117 Q101 107 120 107 Q139 107 157 117 L166 193 Q120 207 74 193 Z"
        fill={gradient("steel")}
        stroke={gradient("gold")}
        strokeWidth="2.5"
      />
      <path
        d="M104 113 L120 132 L136 113 L134 195 Q120 200 106 195 Z"
        fill={gradient("red")}
        opacity="0.88"
      />
      <path
        d="M82 142 Q120 156 158 142"
        fill="none"
        stroke="#f6d17e"
        strokeOpacity="0.7"
        strokeWidth="3"
      />
      <path
        d="M88 172 Q120 182 152 172"
        fill="none"
        stroke="#f6d17e"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      <circle cx="120" cy="143" r="9" fill="#1a1838" stroke={gradient("gold")} strokeWidth="3" />
      <path d="M120 136 L126 143 L120 150 L114 143 Z" fill="#ffcf70" />

      <circle cx="83" cy="122" r="17" fill={gradient("steel")} stroke={gradient("gold")} strokeWidth="3" />
      <circle cx="157" cy="122" r="17" fill={gradient("steel")} stroke={gradient("gold")} strokeWidth="3" />
      <path d="M71 121 Q83 112 96 121" fill="none" stroke="#e6edff" strokeOpacity="0.45" strokeWidth="2" />

      <path
        d="M48 124 Q48 111 60 107 L86 114 L89 148 Q89 174 67 189 Q48 173 46 148 Z"
        fill="#172044"
        stroke={gradient("gold")}
        strokeWidth="4"
      />
      <path d="M56 128 L67 121 L79 128 L76 151 Q67 161 58 151 Z" fill={gradient("gold")} opacity="0.9" />
      <path d="M67 126 L71 144 L67 158 L63 144 Z" fill="#1a2040" />

      <rect x="112" y="92" width="16" height="23" rx="5" fill="#14172b" />
      <path
        d="M95 67 Q120 47 145 67 L148 95 Q120 113 92 95 Z"
        fill={gradient("steel")}
        stroke={gradient("gold")}
        strokeWidth="3"
      />
      <path d="M97 76 Q120 66 143 76 L143 88 Q120 97 97 88 Z" fill="#0a0d19" />
      <path
        d="M102 81 L114 81 L110 86 L102 86 Z M126 81 L138 81 L138 86 L130 86 Z"
        fill="#ffcf70"
        filter={`url(#${uid}-glow)`}
      />
      <path d="M118 55 L122 48 L126 55 L122 70 Z" fill={gradient("gold")} />
      <path d="M111 96 Q120 101 129 96" fill="none" stroke="#6b7696" strokeWidth="2" />
    </g>
  );
}

function MageArt({ uid, gradient }: ArtProps) {
  return (
    <g>
      <g transform="rotate(-6 178 122)">
        <rect x="174" y="37" width="7" height="178" rx="3.5" fill={gradient("gold")} />
        <path d="M177 35 Q195 17 212 35 Q195 52 177 35 Z" fill={gradient("violet")} opacity="0.7" />
        <circle cx="178" cy="34" r="18" fill="#233a8a" opacity="0.6" />
        <circle cx="178" cy="34" r="11" fill={gradient("blue")} filter={`url(#${uid}-glow)`} />
        <circle cx="174" cy="30" r="4" fill="#effcff" opacity="0.9" />
        <circle cx="178" cy="34" r="23" fill="none" stroke="#84e7ff" strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M167 21 L160 12 M190 22 L199 14 M160 48 L149 49" stroke="#84e7ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </g>

      <path
        d="M120 63 C98 63 84 83 91 107 L63 202 Q120 216 177 202 L149 107 C156 83 142 63 120 63 Z"
        fill={gradient("violet")}
        stroke={gradient("gold")}
        strokeWidth="2.5"
      />
      <path
        d="M120 73 C106 73 98 88 102 105 L91 135 Q120 148 149 135 L138 105 C142 88 134 73 120 73 Z"
        fill="#21184f"
      />
      <path
        d="M96 92 Q120 65 144 92 L139 112 Q120 123 101 112 Z"
        fill="#171337"
        stroke="#8f7cff"
        strokeWidth="2"
      />
      <path d="M99 96 Q120 77 141 96 Q120 106 99 96 Z" fill="#080915" />
      <path
        d="M107 94 L114 97 L111 100 L106 98 Z M127 97 L134 94 L134 99 L128 101 Z"
        fill="#87e9ff"
        filter={`url(#${uid}-glow)`}
      />
      <path d="M102 112 Q120 126 138 112" fill="none" stroke={gradient("gold")} strokeWidth="4" />
      <path d="M120 118 L120 168" stroke="#f6d17e" strokeOpacity="0.65" strokeWidth="2" />
      <path d="M105 148 Q120 157 135 148" fill="none" stroke="#a58cff" strokeWidth="2" opacity="0.8" />

      <path
        d="M91 119 Q68 137 77 169 Q83 184 96 181"
        fill="none"
        stroke={gradient("violet")}
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M149 119 Q172 137 163 169 Q157 184 144 181"
        fill="none"
        stroke={gradient("violet")}
        strokeWidth="19"
        strokeLinecap="round"
      />
      <circle cx="94" cy="181" r="8" fill="#a6f4ff" filter={`url(#${uid}-glow)`} />
      <circle cx="146" cy="181" r="8" fill="#a6f4ff" filter={`url(#${uid}-glow)`} />
      <g fill="none" stroke="#8feaff" strokeWidth="2" opacity="0.75">
        <circle cx="94" cy="181" r="15" />
        <circle cx="146" cy="181" r="15" />
      </g>

      <circle cx="78" cy="84" r="3" fill="#8feaff" filter={`url(#${uid}-glow)`} />
      <circle cx="163" cy="58" r="2.5" fill="#d5c6ff" filter={`url(#${uid}-glow)`} />
      <path d="M73 66 L77 58 L81 66 L77 74 Z" fill="#9f8aff" opacity="0.8" />
      <path d="M153 208 L157 200 L161 208 L157 216 Z" fill="#84e7ff" opacity="0.7" />
    </g>
  );
}

function RogueArt({ uid, gradient }: ArtProps) {
  return (
    <g>
      <path
        d="M62 102 Q39 122 45 174 Q51 201 28 210 Q62 213 77 194 Q98 171 90 139 Z"
        fill={gradient("teal")}
        opacity="0.78"
      />
      <path
        d="M178 91 Q202 113 198 154 Q195 183 216 192 Q181 198 165 174 Q146 150 158 118 Z"
        fill={gradient("teal")}
        opacity="0.56"
      />

      <g transform="rotate(-32 64 139)">
        <path d="M58 104 L66 70 L74 104 L72 157 L60 157 Z" fill={gradient("steel")} />
        <path d="M66 74 L66 155" stroke="#e9f5ff" strokeOpacity="0.6" strokeWidth="1.2" />
        <rect x="53" y="153" width="27" height="7" rx="3.5" fill={gradient("gold")} />
        <rect x="62" y="160" width="8" height="24" rx="3" fill="#23362f" />
      </g>
      <g transform="rotate(32 176 139)">
        <path d="M166 104 L174 70 L182 104 L180 157 L168 157 Z" fill={gradient("steel")} />
        <path d="M174 74 L174 155" stroke="#e9f5ff" strokeOpacity="0.6" strokeWidth="1.2" />
        <rect x="161" y="153" width="27" height="7" rx="3.5" fill={gradient("gold")} />
        <rect x="170" y="160" width="8" height="24" rx="3" fill="#23362f" />
      </g>

      <path
        d="M85 121 Q120 106 155 121 L163 195 Q120 209 77 195 Z"
        fill="#17253d"
        stroke={gradient("gold")}
        strokeWidth="2.5"
      />
      <path
        d="M100 114 L120 139 L140 114 L136 194 Q120 200 104 194 Z"
        fill="#15392f"
      />
      <path d="M83 144 Q120 158 157 144" fill="none" stroke="#3ed9a1" strokeOpacity="0.6" strokeWidth="2.5" />
      <path d="M91 169 Q120 180 149 169" fill="none" stroke="#f6d17e" strokeOpacity="0.4" strokeWidth="2" />

      <path
        d="M93 95 Q93 69 120 61 Q147 69 147 95 L153 124 Q120 140 87 124 Z"
        fill="#1a3c38"
        stroke={gradient("gold")}
        strokeWidth="2.5"
      />
      <path d="M99 91 Q120 75 141 91 L146 114 Q120 128 94 114 Z" fill="#090e17" />
      <path
        d="M104 97 L113 101 L109 105 L103 102 Z M127 101 L136 97 L137 102 L130 105 Z"
        fill="#5ff0b5"
        filter={`url(#${uid}-glow)`}
      />
      <path d="M98 115 Q120 126 142 115" fill="none" stroke="#173132" strokeWidth="7" />
      <path d="M120 66 L120 80" stroke="#52e0aa" strokeWidth="3" strokeLinecap="round" />
      <path d="M88 127 Q73 141 80 157 Q85 168 96 165" fill="none" stroke="#1c4b40" strokeWidth="13" strokeLinecap="round" />
      <path d="M152 127 Q167 141 160 157 Q155 168 144 165" fill="none" stroke="#1c4b40" strokeWidth="13" strokeLinecap="round" />
      <circle cx="120" cy="143" r="8" fill="#1a1838" stroke={gradient("gold")} strokeWidth="2" />
      <path d="M120 137 L125 143 L120 149 L115 143 Z" fill="#4dd9a0" />
    </g>
  );
}

function GoblinArt({ uid, gradient }: ArtProps) {
  return (
    <g>
      <path
        d="M96 91 L48 63 Q43 60 45 70 L58 108 Q66 120 84 113 Z"
        fill={gradient("skin")}
        stroke="#2d5126"
        strokeWidth="2"
      />
      <path
        d="M144 91 L192 63 Q197 60 195 70 L182 108 Q174 120 156 113 Z"
        fill={gradient("skin")}
        stroke="#2d5126"
        strokeWidth="2"
      />
      <path d="M52 73 L62 96 M188 73 L178 96" stroke="#b8e58c" strokeWidth="2" opacity="0.6" />

      <path
        d="M73 126 Q84 108 120 108 Q156 108 167 126 L176 197 Q120 213 64 197 Z"
        fill="#443d36"
        stroke={gradient("gold")}
        strokeWidth="2.5"
      />
      <path d="M82 128 L120 143 L158 128 L164 193 Q120 205 76 193 Z" fill="#2a3135" />
      <path d="M87 148 Q120 160 153 148" fill="none" stroke="#8e7b5a" strokeWidth="4" />
      <path d="M93 176 Q120 184 147 176" fill="none" stroke="#8e7b5a" strokeWidth="3" opacity="0.7" />

      <g transform="rotate(24 184 150)">
        <path d="M176 105 L184 83 L192 105 L190 164 L178 164 Z" fill={gradient("steel")} />
        <rect x="173" y="160" width="25" height="6" rx="3" fill={gradient("gold")} />
        <rect x="181" y="166" width="8" height="20" rx="3" fill="#38251a" />
      </g>

      <path
        d="M89 57 Q120 38 151 57 L158 91 Q145 112 120 114 Q95 112 82 91 Z"
        fill={gradient("skin")}
        stroke="#345f2b"
        strokeWidth="2.5"
      />
      <path d="M93 62 Q120 49 147 62 L150 78 Q120 89 90 78 Z" fill="#1c3520" opacity="0.55" />
      <path
        d="M98 76 L111 73 L115 82 L104 86 Z M125 73 L138 76 L136 86 L125 82 Z"
        fill="#ffb258"
        filter={`url(#${uid}-glow)`}
      />
      <path d="M103 78 L110 77 L108 81 Z M130 77 L137 78 L132 81 Z" fill="#2a140c" />
      <path d="M112 91 Q120 87 128 91 L126 101 Q120 105 114 101 Z" fill="#263d23" />
      <path d="M114 99 L120 96 L126 99 L123 103 L117 103 Z" fill="#f8e6b0" />
      <path d="M84 97 Q120 118 156 97" fill="none" stroke="#f6d17e" strokeOpacity="0.45" strokeWidth="2" />
      <circle cx="64" cy="99" r="4" fill={gradient("gold")} />
      <path d="M61 99 L61 107" stroke={gradient("gold")} strokeWidth="2" />
      <path d="M72 124 Q78 116 88 120" fill="none" stroke="#a4d97a" strokeWidth="4" strokeLinecap="round" />
      <path d="M161 122 Q168 121 170 131" fill="none" stroke="#a4d97a" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function UnknownArt({ uid, gradient }: ArtProps) {
  return (
    <g>
      <path
        d="M120 54 Q85 54 74 92 L57 199 Q120 216 183 199 L166 92 Q155 54 120 54 Z"
        fill="#11162d"
        stroke={gradient("gold")}
        strokeWidth="2.5"
      />
      <path d="M92 92 Q120 68 148 92 L142 121 Q120 134 98 121 Z" fill="#080a15" />
      <path
        d="M104 102 L113 106 L109 110 L103 106 Z M127 106 L136 102 L137 107 L130 110 Z"
        fill="#96a7ea"
        filter={`url(#${uid}-glow)`}
      />
      <path d="M120 52 L120 84" stroke="#f6d17e" strokeWidth="3" />
      <circle cx="120" cy="50" r="8" fill={gradient("blue")} filter={`url(#${uid}-glow)`} />
      <path d="M110 148 L120 135 L130 148 L120 160 Z" fill="none" stroke="#8d9fe0" strokeWidth="3" />
      <circle cx="120" cy="148" r="23" fill="none" stroke="#f6d17e" strokeOpacity="0.4" strokeWidth="2" />
    </g>
  );
}
