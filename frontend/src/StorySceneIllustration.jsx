function SceneArt({ description }) {
  const scene = description.toLowerCase();

  if (scene.includes("kite")) {
    return (
      <g>
        <path d="M160 35 196 70 160 110 124 70Z" fill="#ed6b75" stroke="#9e4251" strokeWidth="4" />
        <path d="m160 35 0 75m-36-40h72" stroke="#fff4dd" strokeWidth="3" />
        <path d="M160 110q-28 25 4 38t-3 32" fill="none" stroke="#7e6a58" strokeWidth="3" />
        <path d="m159 125 11 8-13 5m5 17 10 8-12 5" fill="#f1bf59" />
      </g>
    );
  }
  if (scene.includes("hen") || scene.includes("egg") || scene.includes("nest")) {
    return (
      <g>
        <ellipse cx="153" cy="112" rx="52" ry="37" fill="#f2ca59" />
        <circle cx="191" cy="82" r="25" fill="#f2ca59" />
        <path d="m213 81 24 8-24 8Z" fill="#e98754" />
        <path d="m177 59 5-18 10 15m3 0 13-14 3 21" fill="#e77564" />
        <circle cx="196" cy="79" r="3" fill="#27344a" />
        <ellipse cx="115" cy="145" rx="48" ry="15" fill="#ae7046" />
        <ellipse cx="131" cy="135" rx="10" ry="14" fill="#fff5df" />
        <ellipse cx="155" cy="135" rx="10" ry="14" fill="#fff5df" />
        <ellipse cx="179" cy="135" rx="10" ry="14" fill="#fff5df" />
      </g>
    );
  }
  if (scene.includes("bug")) {
    return (
      <g>
        <ellipse cx="160" cy="112" rx="45" ry="30" fill="#83b96c" />
        <path d="M160 83v59m0-47q-32-37-48-18m48 18q32-37 48-18" fill="none" stroke="#476f4b" strokeWidth="4" />
        <circle cx="160" cy="79" r="17" fill="#6b985d" />
        <circle cx="154" cy="77" r="2.5" fill="#1e3c35" />
        <circle cx="166" cy="77" r="2.5" fill="#1e3c35" />
        <path d="m146 67-8-16m32 16 8-16m-67 46-22-10m23 29-25 2m99-21 22-10m-21 29 25 2" stroke="#476f4b" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }
  if (scene.includes("fox")) {
    return (
      <g>
        <path d="M66 150q72-22 115-68 30-28 55 5 10 34-24 47-49 14-99 31Z" fill="#c6a579" />
        <path d="M104 137q-29-35 7-58l42-4q31 3 39 30l-18 25-35 12Z" fill="#e58a58" />
        <path d="m103 91-2-29 25 18m30-13 22-18 1 36" fill="#e58a58" />
        <path d="m175 104 37 8-33 14Z" fill="#fff1d9" />
        <circle cx="163" cy="99" r="3" fill="#26324a" />
        <path d="M114 134h83" stroke="#fff1d9" strokeWidth="8" />
      </g>
    );
  }
  if (scene.includes("picnic") || scene.includes("bun") || scene.includes("tin")) {
    return (
      <g>
        <path d="M60 155q100-25 200 0v34H60Z" fill="#8bb875" />
        <rect x="105" y="107" width="110" height="55" rx="8" fill="#d95f62" stroke="#9e4251" strokeWidth="4" />
        <path d="M118 106q4-35 42-35t42 35" fill="#f1bf59" stroke="#aa7043" strokeWidth="4" />
        <ellipse cx="145" cy="97" rx="14" ry="10" fill="#fff0d6" />
        <ellipse cx="176" cy="97" rx="14" ry="10" fill="#fff0d6" />
        <path d="M82 153h156" stroke="#f4e8c7" strokeWidth="4" strokeDasharray="9 7" />
      </g>
    );
  }
  if (scene.includes("shell")) {
    return (
      <g>
        <path d="M91 137q5-74 69-80 65 5 69 80-65 25-138 0Z" fill="#f2a770" stroke="#aa604b" strokeWidth="4" />
        <path d="M160 60v83M126 70l25 74m43-74-25 74M104 92l47 51m66-51-47 51" fill="none" stroke="#ffe0a6" strokeWidth="5" />
        <path d="M91 137q69 22 138 0" fill="none" stroke="#aa604b" strokeWidth="4" />
      </g>
    );
  }
  if (scene.includes("track") || scene.includes("cart")) {
    return (
      <g>
        <ellipse cx="160" cy="118" rx="106" ry="49" fill="#3f485e" />
        <ellipse cx="160" cy="118" rx="71" ry="27" fill="#c8e0bd" />
        <ellipse cx="160" cy="118" rx="89" ry="39" fill="none" stroke="#fff4dd" strokeWidth="4" strokeDasharray="12 9" />
        <rect x="105" y="104" width="35" height="20" rx="6" fill="#ef6c67" />
        <circle cx="113" cy="126" r="5" fill="#26324a" />
        <circle cx="132" cy="126" r="5" fill="#26324a" />
        <rect x="179" y="133" width="35" height="20" rx="6" fill="#5b83d4" />
        <circle cx="187" cy="155" r="5" fill="#26324a" />
        <circle cx="206" cy="155" r="5" fill="#26324a" />
      </g>
    );
  }
  if (scene.includes("slam") || scene.includes("ball") || scene.includes("baseball")) {
    return (
      <g>
        <path d="M45 145 137 83l103 62-80 47Z" fill="#80b779" />
        <path d="m115 138 39-27 39 27-39 27Z" fill="#fff5df" />
        <path d="M153 137 210 66" stroke="#a96643" strokeWidth="13" strokeLinecap="round" />
        <circle cx="225" cy="55" r="13" fill="#f5f2e9" stroke="#e36b63" strokeWidth="3" />
        <path d="M221 44q-7 11 0 22m9-22q7 11 0 22" fill="none" stroke="#e36b63" strokeWidth="2" />
      </g>
    );
  }
  if (scene.includes("garden") || scene.includes("flower") || scene.includes("rose")) {
    return (
      <g>
        <path d="M67 153q93-20 186 0v34H67Z" fill="#8bb875" />
        {[112, 160, 207].map((x, index) => (
          <g key={x}>
            <path d={`M${x} 149v-43`} stroke="#54805a" strokeWidth="5" />
            <circle cx={x} cy={95 + (index % 2) * 8} r="12" fill={index === 1 ? "#f4c956" : "#ec8293"} />
            <circle cx={x - 11} cy={95 + (index % 2) * 8} r="8" fill="#f5a1a4" />
            <circle cx={x + 11} cy={95 + (index % 2) * 8} r="8" fill="#f5a1a4" />
            <circle cx={x} cy={95 + (index % 2) * 8} r="5" fill="#f6db75" />
          </g>
        ))}
        <path d="M70 155h178" stroke="#f4e8c7" strokeWidth="5" strokeDasharray="9 7" />
      </g>
    );
  }
  if (scene.includes("lantern") || scene.includes("light")) {
    return (
      <g>
        <path d="M127 70h66v76h-66Z" fill="#f3bd59" stroke="#995e46" strokeWidth="5" />
        <path d="M140 70q0-30 20-30t20 30" fill="none" stroke="#995e46" strokeWidth="5" />
        <path d="M138 85h44v48h-44Z" fill="#fff2b0" />
        <path d="M160 91q-17 16 0 33 17-17 0-33Z" fill="#f08e4f" />
        <path d="M117 147h86m-75 9h64" stroke="#995e46" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }
  if (scene.includes("library") || scene.includes("map") || scene.includes("book")) {
    return (
      <g>
        <path d="M73 80q43-18 87 5v76q-44-23-87-5Zm174 0q-43-18-87 5v76q44-23 87-5Z" fill="#fff8e9" stroke="#6b7896" strokeWidth="5" />
        <path d="M160 85v76m-69-51q26-7 47 4m-47 15q26-7 47 4m42-23q24-11 47-4m-47 27q24-11 47-4" stroke="#89a2d4" strokeWidth="4" strokeLinecap="round" />
        <path d="M115 62h88v14h-88Z" fill="#e7ae56" />
        <path d="M124 54h70" stroke="#9e6843" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }
  if (scene.includes("butterfly") || scene.includes("caterpillar")) {
    return (
      <g>
        <path d="M160 96q-34-53-57-14-10 34 47 29-49 14-24 42 23 10 38-41m-4-16q34-53 57-14 10 34-47 29 49 14 24 42-23 10-38-41" fill="#8e8ed1" stroke="#565b9d" strokeWidth="4" />
        <path d="M160 93v59m0-58q-20-32-27-15m27 15q20-32 27-15" fill="none" stroke="#474779" strokeWidth="4" />
        <circle cx="130" cy="88" r="7" fill="#f5d875" />
        <circle cx="190" cy="88" r="7" fill="#f5d875" />
      </g>
    );
  }
  if (scene.includes("forest") || scene.includes("owl") || scene.includes("trail")) {
    return (
      <g>
        {[93, 160, 227].map((x, index) => (
          <g key={x}>
            <path d={`M${x} 154V${86 + (index % 2) * 13}`} stroke="#80583f" strokeWidth="13" />
            <path d={`m${x} ${44 + (index % 2) * 13} -39 65h78Z`} fill={index === 1 ? "#6d9d70" : "#83b678"} />
          </g>
        ))}
        <path d="M70 167q90-34 180 0" fill="none" stroke="#f2d89b" strokeWidth="12" />
        <circle cx="160" cy="113" r="19" fill="#b68e64" />
        <circle cx="152" cy="109" r="7" fill="#fff8e9" />
        <circle cx="168" cy="109" r="7" fill="#fff8e9" />
        <circle cx="152" cy="109" r="3" fill="#26324a" />
        <circle cx="168" cy="109" r="3" fill="#26324a" />
      </g>
    );
  }
  if (scene.includes("weather") || scene.includes("cloud") || scene.includes("measure")) {
    return (
      <g>
        <circle cx="221" cy="61" r="25" fill="#f4ce66" />
        <path d="M66 110q0-23 24-23 7-30 37-21 11-27 42-8 22-1 24 24 26-1 26 25 0 23-25 23H92q-26 0-26-20Z" fill="#fffdf3" stroke="#8ba4c3" strokeWidth="4" />
        <path d="M161 131v35m-10-25h20m-20 12h20m-20 12h20" stroke="#e37468" strokeWidth="4" strokeLinecap="round" />
        <circle cx="161" cy="169" r="8" fill="#e37468" />
      </g>
    );
  }
  if (scene.includes("orchard") || scene.includes("apple") || scene.includes("tree")) {
    return (
      <g>
        {[105, 160, 215].map((x) => (
          <g key={x}>
            <path d={`M${x} 148v-45`} stroke="#80583f" strokeWidth="10" />
            <circle cx={x} cy="84" r="35" fill="#76a96d" />
            <circle cx={x - 16} cy="90" r="9" fill="#e66f67" />
            <circle cx={x + 15} cy="73" r="9" fill="#e66f67" />
          </g>
        ))}
        <path d="M55 153q105-17 210 0v34H55Z" fill="#89b875" />
      </g>
    );
  }
  return (
    <g>
      <path d="M63 150q97-30 194 0v36H63Z" fill="#8bb875" />
      <path d="M100 133V80l60-31 60 31v53Z" fill="#e5aa70" stroke="#9e6843" strokeWidth="4" />
      <path d="M145 133V99h30v34" fill="#fff0d6" />
      <circle cx="236" cy="53" r="20" fill="#f4ce66" />
    </g>
  );
}

export default function StorySceneIllustration({
  description,
  grade,
  passageIndex,
}) {
  const label = description || `A picture for grade ${grade}, part ${passageIndex + 1}`;

  return (
    <svg
      className="passage-illustration story-scene-illustration"
      viewBox="0 0 320 200"
      role="img"
      aria-label={label}
    >
      <rect x="4" y="4" width="312" height="192" rx="28" fill="#e7f2ff" />
      <circle cx="265" cy="40" r="18" fill="#f7d475" />
      <path d="M4 147q78-25 156 0t156 0v49H4Z" fill="#c8e0bd" />
      <SceneArt description={label} />
    </svg>
  );
}
