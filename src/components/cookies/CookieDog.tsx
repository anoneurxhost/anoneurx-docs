const N = "#0B1533";
const W = "#FFFFFF";

/** Hand-coded SVG: a winking bulldog with a cookie. Decorative. */
const CookieDog = ({ className }: { className?: string }) => (
  <svg viewBox="0 -6 240 142" className={className} aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 42 L70 35 L71 6 Q72 -3 81 -3 L176 -5 Q186 -5 186 5 L187 41 L222 40 Q232 40 232 50 L233 104 Q233 114 223 114 L204 115 L204 134 H44 L43 114 L24 115 Q15 115 14 106 L6 52 Q5 43 14 42Z" fill="#DDE2EC" />
    {/* body and bandana */}
    <path d="M108 134 C112 116 130 104 150 94 C176 88 196 108 200 134Z" fill={N} />
    <path d="M168 84 L192 76 L180 92 L196 100 L170 98Z" fill={N} />
    {/* ears */}
    <path d="M92 44 C86 24 90 8 100 4 C110 8 118 20 120 36Z" fill={N} stroke={N} strokeWidth="4" />
    <path d="M140 38 C142 18 150 6 160 4 C170 14 172 34 164 54Z" fill={W} stroke={N} strokeWidth="4" />
    <path d="M150 38 C151 28 155 20 160 17 C163 26 162 36 158 46Z" fill={N} />
    {/* head */}
    <path d="M92 42 C108 30 136 30 152 40 C172 54 178 80 166 96 C154 112 128 118 106 112 C84 112 64 106 62 92 C60 80 70 70 80 66 C80 56 84 48 92 42Z" fill={W} stroke={N} strokeWidth="4" />
    {/* eye patch, wink and open eye */}
    <path d="M84 60 C84 50 90 44 98 44 C104 50 102 62 94 66Z" fill={N} />
    <circle cx="93" cy="55" r="2.6" fill={W} />
    <path d="M120 60 C126 54 136 54 141 60 M122 49 C128 45 135 45 140 48" fill="none" stroke={N} strokeWidth="3.5" />
    {/* nose and muzzle */}
    <path d="M78 68 C84 63 96 64 100 69 C98 77 90 80 85 78 C80 76 77 72 78 68Z" fill={N} />
    <path d="M88 78 C88 86 92 92 102 93 C116 94 124 86 122 76 M88 79 C82 88 72 90 64 86" fill="none" stroke={N} strokeWidth="3.5" />
    <path d="M106 80 h.1 M113 84 h.1 M105 87 h.1 M73 78 h.1 M76 84 h.1" stroke={N} strokeWidth="3" />
    <path d="M150 70 C156 78 156 88 150 96" fill="none" stroke={N} strokeWidth="3" />
    {/* cookie */}
    <path d="M62 88 C70 84 82 86 88 92 C92 100 88 112 78 114 C76 110 71 111 70 115 C58 115 51 108 52 99 C53 93 57 90 62 88Z" fill="#E8A552" stroke={N} strokeWidth="4" />
    <path d="M63 97 h.1 M73 94 h.1 M79 102 h.1 M67 106 h.1" stroke={N} strokeWidth="5" />
  </svg>
);

export default CookieDog;
