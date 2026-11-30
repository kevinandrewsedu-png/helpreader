const sceneNames = {
  KG: [
    "A cat looking at the reader",
    "A big cat",
    "A cat sitting on a mat",
    "A cat looking at a bug",
    "A cat taking a nap",
  ],
  "1": [
    "A hen sitting in the sun",
    "A hen beside six eggs in a nest",
    "A fox running up a hill",
    "A hen's nest hidden in mud",
    "A fox that did not get the eggs",
  ],
  "2": [
    "A group of small fish swimming deep in the sea",
    "Fish flashing light underwater",
    "Fish communicating with their group",
    "Fish splitting up as a shark approaches",
    "A school of fish staying safe from a shark",
  ],
  "3": [
    "Two bikes outside a cave",
    "Wet white cave walls",
    "Water dripping onto cave stone",
    "A cave formation as tall as a gate",
    "A cave formation wearing a king's crown",
  ],
  "4": [
    "A volcano with melted rock inside",
    "Pressure building in a volcano chamber",
    "A scientist measuring a volcano",
    "An active volcano waking up",
    "People evacuating from a volcano warning",
  ],
  "5": [
    "A hive full of many bees",
    "A scout bee doing a waggle dance",
    "A bee dance pointing toward flowers",
    "A bee flying toward distant flowers",
    "Bees remembering a dance inside their hive",
  ],
  "6": [
    "An octopus squeezing through a coin-sized opening",
    "An octopus with active neurons in its arms",
    "An octopus changing color to hide",
    "An octopus opening a jar beside a puzzle",
    "An octopus beneath a starry, alien-like sky",
  ],
};

function Scene({ grade, passageIndex }) {
  switch (grade) {
    case "KG":
      return (
        <>
          <ellipse cx="160" cy="145" rx="100" ry="15" fill="#d6b982" />
          <path
            className="scene-tail"
            d="M197 111 C244 119 236 77 207 83"
            fill="none"
            stroke="#d98450"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <ellipse
            cx="165"
            cy="112"
            rx={passageIndex === 1 ? 59 : 48}
            ry={passageIndex === 1 ? 36 : 31}
            fill="#edaa72"
          />
          <circle cx="128" cy="91" r="31" fill="#f3bd88" />
          <path d="M105 72 L109 44 L130 63 M130 63 L151 44 L153 76" fill="#f3bd88" />
          <circle cx="118" cy="91" r="3" fill="#26324a" />
          <circle cx="139" cy="91" r="3" fill="#26324a" />
          <path d="M124 101 Q129 105 134 101" fill="none" stroke="#a64f43" strokeWidth="2" />
          <path d="M131 139 L128 146 M177 139 L180 146" stroke="#a64f43" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="160" cy="149" rx="82" ry="9" fill="#bd8f55" />
          {passageIndex === 3 && (
            <g className="scene-bug">
              <ellipse cx="224" cy="84" rx="9" ry="6" fill="#79a96b" />
              <circle cx="232" cy="82" r="4" fill="#79a96b" />
              <path d="M221 78 L218 73 M226 78 L229 72 M220 89 L216 94 M227 89 L231 94" stroke="#52684d" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="221" cy="76" rx="5" ry="3" fill="#eaf7ff" opacity=".8" />
              <ellipse cx="229" cy="75" rx="5" ry="3" fill="#eaf7ff" opacity=".8" />
            </g>
          )}
          {passageIndex === 4 && (
            <text className="scene-snooze" x="202" y="58" fill="#5269d8" fontSize="18" fontWeight="700">
              Z z
            </text>
          )}
        </>
      );
    case "1":
      return (
        <>
          {(passageIndex === 0 || passageIndex === 1) && (
            <>
              {passageIndex === 0 && (
                <circle cx="259" cy="43" r="24" fill="#ffd66b" />
              )}
              <path d="M0 148 Q80 137 160 148 T320 148 V180 H0Z" fill="#b5d99b" />
              <path d="M76 145 Q160 125 244 145" fill="none" stroke="#9e6843" strokeWidth="9" strokeLinecap="round" />
              <path d="M99 133 Q160 154 221 133" fill="none" stroke="#bc7c48" strokeWidth="7" strokeLinecap="round" />
              <ellipse cx="140" cy="101" rx="48" ry="36" fill="#f4cb55" />
              <circle cx="183" cy="76" r="23" fill="#f4cb55" />
              <path d="M203 74 L226 81 L203 87" fill="#e88347" />
              <path d="M171 57 Q181 40 190 58 Q201 40 209 61" fill="#e8745c" />
              <circle cx="190" cy="73" r="3" fill="#26324a" />
              <path d="M111 132 L107 145 M151 133 L153 145" stroke="#d27645" strokeWidth="4" strokeLinecap="round" />
              {passageIndex === 1 && (
                <g className="scene-eggs">
                  <ellipse cx="130" cy="128" rx="12" ry="17" fill="#fff5df" />
                  <ellipse cx="155" cy="131" rx="12" ry="17" fill="#fff5df" />
                  <ellipse cx="180" cy="128" rx="12" ry="17" fill="#fff5df" />
                  <ellipse cx="205" cy="131" rx="12" ry="17" fill="#fff5df" />
                  <ellipse cx="143" cy="139" rx="12" ry="17" fill="#fff5df" />
                  <ellipse cx="168" cy="140" rx="12" ry="17" fill="#fff5df" />
                </g>
              )}
            </>
          )}
          {passageIndex === 2 && (
            <g className="scene-fox">
              <path d="M0 156 Q82 149 155 124 Q235 91 320 66 V180 H0Z" fill="#bd946d" />
              <path d="M64 138 L96 117 M73 145 L110 120 M241 82 L267 70 M255 88 L282 75" stroke="#ead1ad" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="156" cy="101" rx="43" ry="23" fill="#e58a58" />
              <path d="M125 97 Q93 87 90 111 Q111 123 135 116Z" fill="#c96e4d" />
              <circle cx="190" cy="87" r="23" fill="#e58a58" />
              <path d="M173 72 L169 48 L190 66 M193 66 L210 49 L210 78" fill="#e58a58" />
              <path d="M207 87 L233 94 L209 101Z" fill="#f3d9bb" />
              <circle cx="196" cy="84" r="3" fill="#26324a" />
              <path d="M142 117 L133 143 M172 119 L181 143 M148 120 L158 143" stroke="#8c5945" strokeWidth="6" strokeLinecap="round" />
            </g>
          )}
          {(passageIndex === 3 || passageIndex === 4) && (
            <>
              <path d="M0 130 Q70 113 142 132 T320 127 V180 H0Z" fill="#b18b67" />
              <path d="M0 153 Q86 137 166 154 T320 148 V180 H0Z" fill="#886b56" />
              <g className="scene-nest">
                <ellipse cx="226" cy="126" rx="48" ry="18" fill="#9e6843" />
                <ellipse cx="226" cy="120" rx="38" ry="13" fill="#bc7c48" />
                <ellipse cx="212" cy="116" rx="9" ry="13" fill="#fff5df" />
                <ellipse cx="231" cy="115" rx="9" ry="13" fill="#fff5df" />
                <ellipse cx="249" cy="117" rx="9" ry="13" fill="#fff5df" />
                {passageIndex === 3 && (
                  <path d="M184 121 Q226 100 268 121 V135 Q226 148 184 135Z" fill="#81634f" opacity=".8" />
                )}
              </g>
            </>
          )}
          {passageIndex === 4 && (
            <g className="scene-fox">
              <ellipse cx="91" cy="130" rx="34" ry="20" fill="#e58a58" />
              <circle cx="122" cy="116" r="18" fill="#e58a58" />
              <path d="M110 101 L108 82 L124 99 M127 99 L142 85 L139 108" fill="#e58a58" />
              <path d="M138 116 L158 122 L139 128" fill="#f3d9bb" />
              <circle cx="126" cy="113" r="2.5" fill="#26324a" />
              <path d="M73 144 L68 157 M105 146 L108 158" stroke="#8c5945" strokeWidth="5" strokeLinecap="round" />
              <path d="M131 103 L144 90 M144 103 L131 90" stroke="#bd5c58" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
        </>
      );
    case "2":
      return (
        <>
          <circle cx="260" cy="48" r="21" fill="#b9eff0" opacity=".8" />
          <path d="M0 128 Q80 113 160 128 T320 128 V180 H0Z" fill="#77d1d0" />
          <g className="scene-fish scene-fish-one">
            <ellipse cx="90" cy="84" rx="32" ry="17" fill="#f28c64" />
            <path d="M118 84 L143 67 L141 101Z" fill="#df684f" />
            <circle cx="76" cy="80" r="3" fill="#26324a" />
          </g>
          <g className="scene-fish scene-fish-two">
            <ellipse cx="201" cy="111" rx="25" ry="13" fill="#f5c65e" />
            <path d="M224 111 L245 98 L243 124Z" fill="#e5a944" />
            <circle cx="190" cy="108" r="2.5" fill="#26324a" />
          </g>
          <g className="scene-fish scene-fish-three">
            <ellipse cx="177" cy="58" rx="19" ry="11" fill="#a88be0" />
            <path d="M194 58 L210 49 L208 67Z" fill="#8d70c8" />
            <circle cx="169" cy="56" r="2" fill="#26324a" />
          </g>
          <circle className="scene-bubble" cx="47" cy="91" r="5" fill="none" stroke="#e9ffff" strokeWidth="3" />
          <circle className="scene-bubble scene-bubble-two" cx="273" cy="110" r="4" fill="none" stroke="#e9ffff" strokeWidth="3" />
          {passageIndex === 1 && (
            <g className="scene-flash" fill="#fff3a8">
              <path d="M91 48 L95 58 L105 60 L96 65 L95 75 L90 67 L80 65 L88 59Z" />
              <path d="M202 33 L205 41 L213 43 L206 47 L205 55 L201 48 L193 46 L200 42Z" />
            </g>
          )}
          {passageIndex === 2 && (
            <g className="scene-chat">
              <path d="M114 42 Q114 33 124 33 H146 Q156 33 156 42 V49 Q156 58 146 58 H135 L127 65 V58 H124 Q114 58 114 49Z" fill="#fff" />
              <circle cx="127" cy="45" r="2" fill="#5269d8" />
              <circle cx="135" cy="45" r="2" fill="#5269d8" />
              <circle cx="143" cy="45" r="2" fill="#5269d8" />
            </g>
          )}
          {(passageIndex === 3 || passageIndex === 4) && (
            <g className="scene-shark">
              <path d="M251 76 Q279 53 302 76 Q279 99 251 76Z" fill="#7188a6" />
              <path d="M272 60 L284 44 L291 67 M272 92 L284 109 L291 85" fill="#7188a6" />
              <path d="M251 76 L236 65 L239 86Z" fill="#7188a6" />
              <circle cx="290" cy="73" r="2.5" fill="#26324a" />
              <path d="M274 82 L279 78 L284 82" fill="none" stroke="#fff" strokeWidth="2" />
            </g>
          )}
        </>
      );
    case "3":
      return (
        <>
          {passageIndex === 0 && (
            <g className="scene-bike-journey">
              <circle cx="48" cy="46" r="19" fill="#ffd66b" />
              <g className="scene-cloud" fill="#fff">
                <circle cx="139" cy="45" r="13" />
                <circle cx="154" cy="40" r="17" />
                <circle cx="171" cy="46" r="12" />
                <rect x="139" y="45" width="32" height="12" rx="6" />
              </g>
              <g className="scene-cloud scene-cloud-two" fill="#fff" opacity=".8">
                <circle cx="222" cy="43" r="9" />
                <circle cx="234" cy="39" r="12" />
                <circle cx="247" cy="44" r="9" />
                <rect x="222" y="43" width="25" height="9" rx="5" />
              </g>
              <path d="M0 131 Q57 91 113 121 Q174 79 227 117 Q272 94 320 121 V180 H0Z" fill="#a9cf9c" />
              <path d="M0 154 Q85 128 165 151 Q242 128 320 151 V180 H0Z" fill="#d9c39b" />
              <path d="M0 166 Q80 146 160 164 M190 165 Q250 146 320 164" fill="none" stroke="#fff0d6" strokeWidth="3" strokeDasharray="9 10" opacity=".8" />
              <path d="M221 151 V108 Q257 61 296 108 V151Z" fill="#665a83" />
              <path d="M233 151 V111 Q257 81 284 111 V151Z" fill="#343753" />
              <g fill="none" stroke="#f1c96e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="48" cy="145" r="16" />
                <circle cx="96" cy="145" r="16" />
                <path d="M48 145 L62 120 L78 145 L48 145 L66 145 L96 145 L82 119 L70 119" />
                <circle cx="116" cy="145" r="16" />
                <circle cx="164" cy="145" r="16" />
                <path d="M116 145 L130 120 L146 145 L116 145 L134 145 L164 145 L150 119 L138 119" />
              </g>
              <g fill="none" stroke="#5269d8" strokeWidth="4" strokeLinecap="round">
                <circle cx="68" cy="106" r="7" fill="#e9b18b" stroke="none" />
                <path d="M68 114 L68 130 L80 136 M68 120 L57 127 M68 130 L61 141" />
                <circle cx="138" cy="105" r="7" fill="#e9b18b" stroke="none" />
                <path d="M138 113 L138 129 L150 136 M138 119 L127 126 M138 129 L131 140" />
              </g>
            </g>
          )}
          {passageIndex !== 0 && (
            <>
              <path d="M15 158 Q20 42 100 48 Q138 4 194 43 Q278 35 305 158Z" fill="#665a83" />
              <path
                d="M45 150 Q54 76 112 77 Q145 41 181 75 Q255 68 275 150Z"
                fill={passageIndex === 1 ? "#b9c9cf" : "#343753"}
              />
              <path
                d="M81 57 L92 104 L102 57 M136 43 L145 93 L155 43 M212 57 L223 102 L232 57"
                fill={passageIndex === 1 ? "#f2f4e9" : "#a89bc0"}
              />
              <path className="scene-drip" d="M145 94 C142 104 142 110 145 116 C148 110 148 104 145 94Z" fill="#79d8d2" />
              <path d="M66 150 Q92 134 116 150 M190 150 Q216 130 251 150" fill="none" stroke="#9a8cb3" strokeWidth="8" strokeLinecap="round" />
              <circle className="scene-glow" cx="164" cy="130" r="5" fill="#f6d57b" />
              {passageIndex === 3 && (
                <path d="M122 151 V118 Q122 83 160 83 Q198 83 198 118 V151Z" fill="none" stroke="#d7c6a9" strokeWidth="12" />
              )}
              {passageIndex === 4 && (
                <g className="scene-crown">
                  <path d="M137 43 L132 27 L148 35 L160 20 L172 35 L188 27 L183 43Z" fill="#ffd66b" stroke="#bd8f55" strokeWidth="2" />
                  <circle cx="142" cy="43" r="3" fill="#f58daf" />
                  <circle cx="160" cy="43" r="3" fill="#7b9ee4" />
                  <circle cx="178" cy="43" r="3" fill="#f58daf" />
                </g>
              )}
            </>
          )}
        </>
      );
    case "4":
      return (
        <>
          <circle cx="265" cy="43" r="20" fill="#ffd66b" />
          <path d="M24 153 L107 111 L136 62 L149 72 Q160 83 171 72 L184 62 L213 111 L296 153Z" fill="#59617d" />
          <path d="M143 72 Q160 87 177 72" fill="none" stroke="#323b58" strokeWidth="7" strokeLinecap="round" />
          <path d="M158 83 L158 105 Q158 117 145 127 Q161 141 179 127 Q164 116 164 105 L164 83Z" fill="#e78352" />
          <ellipse cx="162" cy="130" rx="24" ry="12" fill="#f3a347" stroke="#e76c4c" strokeWidth="4" />
          <path d="M27 153 H296" stroke="#8e7766" strokeWidth="7" strokeLinecap="round" />
          {passageIndex === 3 && (
            <>
              <path className="scene-smoke" d="M145 57 C130 46 139 32 153 35 C146 20 164 14 174 28 C190 22 199 39 186 49 C173 59 159 50 145 57Z" fill="#c6bfd1" />
              <path className="scene-eruption" d="M151 74 Q155 58 160 49 Q166 59 170 74Z" fill="#f08a4d" />
              <circle className="scene-lava" cx="151" cy="61" r="4" fill="#ffd26a" />
              <circle className="scene-lava scene-lava-two" cx="173" cy="55" r="4" fill="#ffd26a" />
            </>
          )}
          {passageIndex === 1 && (
            <g className="scene-pressure">
              <circle className="scene-bubble" cx="155" cy="121" r="4" fill="#ffd66b" />
              <circle className="scene-bubble scene-bubble-two" cx="169" cy="114" r="3" fill="#ffd66b" />
              <path d="M224 127 V88 M217 97 L224 88 L231 97" fill="none" stroke="#5269d8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M240 127 V102 M234 110 L240 102 L246 110" fill="none" stroke="#5269d8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
          {passageIndex === 2 && (
            <g className="scene-scientist">
              <circle cx="65" cy="107" r="10" fill="#e9b18b" />
              <path d="M54 120 Q65 113 76 120 L81 148 H49Z" fill="#6797c9" />
              <path d="M58 146 L55 160 M73 146 L77 160" stroke="#46516b" strokeWidth="5" strokeLinecap="round" />
              <rect x="83" y="125" width="41" height="29" rx="3" fill="#f5f2e9" stroke="#59617d" strokeWidth="3" />
              <path d="M88 141 L94 141 L100 131 L106 147 L113 137 L120 137" fill="none" stroke="#e36b5f" strokeWidth="2" />
              <path d="M73 122 L88 132" stroke="#6797c9" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
          {passageIndex === 4 && (
            <g className="scene-evacuation">
              <path d="M226 112 L252 97 L278 112 V142 H226Z" fill="#eaf3f7" stroke="#59617d" strokeWidth="3" />
              <path d="M237 142 V122 Q252 106 267 122 V142" fill="#c3d5df" stroke="#59617d" strokeWidth="3" />
              <path d="M222 95 L252 78 L282 95" fill="none" stroke="#59617d" strokeWidth="5" strokeLinejoin="round" />
              <circle cx="102" cy="126" r="8" fill="#e9b18b" />
              <path d="M102 134 V156 M102 141 L91 148 M102 141 L113 146 M102 156 L94 168 M102 156 L111 168" fill="none" stroke="#5269d8" strokeWidth="4" strokeLinecap="round" />
              <path d="M84 115 L67 115 M73 109 L67 115 L73 121" fill="none" stroke="#42936b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M49 85 L61 106 H37Z" fill="#ffd66b" stroke="#bd8f55" strokeWidth="2" />
              <path d="M49 92 V98 M49 102 V103" stroke="#59617d" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
        </>
      );
    case "5":
      return (
        <>
          {passageIndex !== 0 && (
            <path d="M0 145 Q78 131 160 145 T320 145 V180 H0Z" fill="#b5d99b" />
          )}
          {passageIndex !== 0 && (
            <g className="scene-flower-garden">
              <path d="M87 145 Q86 112 93 86 M163 145 Q164 104 159 75 M243 145 Q236 112 244 91" fill="none" stroke="#659c63" strokeWidth="5" strokeLinecap="round" />
              <g fill="#f58daf">
                <circle cx="93" cy="78" r="11" /><circle cx="78" cy="86" r="11" /><circle cx="108" cy="87" r="11" /><circle cx="88" cy="99" r="11" /><circle cx="101" cy="101" r="11" />
              </g>
              <circle cx="94" cy="90" r="8" fill="#ffd66b" />
              <g fill="#a88be0">
                <circle cx="159" cy="66" r="11" /><circle cx="144" cy="74" r="11" /><circle cx="174" cy="75" r="11" /><circle cx="151" cy="88" r="11" /><circle cx="167" cy="88" r="11" />
              </g>
              <circle cx="159" cy="78" r="8" fill="#ffd66b" />
            </g>
          )}
          {passageIndex !== 0 && (
            <g className="scene-bee">
              <ellipse cx="218" cy="65" rx="13" ry="8" fill="#f2bd47" />
              <path d="M212 58 L212 72 M220 57 L220 73" stroke="#55465b" strokeWidth="3" />
              <ellipse cx="214" cy="54" rx="7" ry="5" fill="#eaf7ff" opacity=".85" />
              <ellipse cx="224" cy="54" rx="7" ry="5" fill="#eaf7ff" opacity=".85" />
            </g>
          )}
          {passageIndex === 0 && (
            <g className="scene-hive-scene">
              <path d="M0 145 Q78 131 160 145 T320 145 V180 H0Z" fill="#b5d99b" />
              <path d="M95 147 Q75 120 86 90 Q93 44 160 31 Q227 44 234 90 Q245 120 225 147Z" fill="#e5b254" stroke="#ad7c3d" strokeWidth="4" />
              <path d="M88 91 Q160 71 232 91 M84 108 Q160 88 236 108 M88 125 Q160 106 232 125 M98 140 Q160 123 222 140" fill="none" stroke="#fff0bd" strokeWidth="4" />
              <path d="M147 147 V130 Q160 110 173 130 V147Z" fill="#694b43" />
              <g className="scene-swarm" fill="#f2bd47" stroke="#55465b" strokeWidth="1.5">
                <g transform="translate(45 62)"><ellipse rx="9" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="8" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(79 39)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(132 20)"><ellipse rx="9" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="8" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(189 21)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(241 42)"><ellipse rx="9" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="8" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(273 72)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(52 119)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(268 122)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(77 150)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
                <g transform="translate(249 151)"><ellipse rx="8" ry="5" /><path d="M-2 -5 V5 M4 -5 V5" /><circle cx="7" cy="-1" r="1" fill="#26324a" stroke="none" /></g>
              </g>
            </g>
          )}
          {passageIndex === 1 && (
            <path className="scene-dance-path" d="M197 92 L210 82 L199 72 L213 62 L202 52" fill="none" stroke="#5269d8" strokeWidth="3" strokeDasharray="4 4" />
          )}
          {passageIndex === 2 && (
            <g className="scene-compass">
              <circle cx="266" cy="43" r="22" fill="#fff5ce" stroke="#d7a747" strokeWidth="3" />
              <path d="M266 58 L261 43 L266 28 L271 43Z" fill="#5269d8" />
              <path d="M159 68 L242 47" fill="none" stroke="#5269d8" strokeWidth="3" strokeDasharray="5 5" />
            </g>
          )}
          {passageIndex === 3 && (
            <path className="scene-flight-path" d="M220 65 Q250 42 276 72 Q288 88 277 105" fill="none" stroke="#5269d8" strokeWidth="3" strokeDasharray="5 5" />
          )}
          {passageIndex === 4 && (
            <g className="scene-hive">
              <path d="M243 105 Q243 82 265 82 Q287 82 287 105 V132 H243Z" fill="#e5b254" stroke="#ad7c3d" strokeWidth="3" />
              <path d="M251 108 Q265 98 279 108 M251 117 Q265 107 279 117" fill="none" stroke="#fff0bd" strokeWidth="3" />
              <path className="scene-dance-path" d="M253 93 L262 88 L257 99 L267 93" fill="none" stroke="#5269d8" strokeWidth="3" />
            </g>
          )}
        </>
      );
    case "6":
      return (
        <>
          <path d="M0 126 Q80 112 160 126 T320 126 V180 H0Z" fill="#77d1d0" />
          <circle cx="260" cy="40" r="23" fill="#b9eff0" opacity=".75" />
          <path className="scene-octopus-arm arm-one" d="M139 103 C110 115 131 145 101 151" fill="none" stroke="#c27bd0" strokeWidth="11" strokeLinecap="round" />
          <path className="scene-octopus-arm arm-two" d="M151 111 C137 135 160 144 148 161" fill="none" stroke="#d38bd9" strokeWidth="11" strokeLinecap="round" />
          <path className="scene-octopus-arm arm-three" d="M172 110 C194 127 180 145 207 153" fill="none" stroke="#c27bd0" strokeWidth="11" strokeLinecap="round" />
          <path className="scene-octopus-arm arm-four" d="M185 101 C217 109 211 136 238 135" fill="none" stroke="#d38bd9" strokeWidth="11" strokeLinecap="round" />
          <ellipse cx="162" cy="92" rx="42" ry="37" fill="#d38bd9" />
          <circle cx="148" cy="87" r="4" fill="#26324a" />
          <circle cx="176" cy="87" r="4" fill="#26324a" />
          <path d="M153 101 Q162 109 171 101" fill="none" stroke="#744b86" strokeWidth="3" strokeLinecap="round" />
          <circle className="scene-bubble" cx="89" cy="60" r="6" fill="none" stroke="#e9ffff" strokeWidth="3" />
          <circle className="scene-bubble scene-bubble-two" cx="225" cy="75" r="4" fill="none" stroke="#e9ffff" strokeWidth="3" />
          {passageIndex === 0 && (
            <g className="scene-coin-gap">
              <circle cx="265" cy="112" r="23" fill="#f7cf71" stroke="#b88b43" strokeWidth="4" />
              <path d="M260 91 Q253 76 257 64 Q263 56 269 64 L271 91" fill="none" stroke="#d38bd9" strokeWidth="8" strokeLinecap="round" />
              <path d="M260 109 Q265 103 270 109" fill="none" stroke="#9365a6" strokeWidth="3" />
            </g>
          )}
          {passageIndex === 1 && (
            <g className="scene-neurons" fill="none" stroke="#ffd66b" strokeWidth="3">
              <path d="M119 125 L106 139 L110 153 M106 139 L92 137 M106 139 L100 124" />
              <path d="M211 115 L226 130 L221 145 M226 130 L240 127 M226 130 L233 116" />
              <circle cx="106" cy="139" r="4" fill="#ffd66b" />
              <circle cx="226" cy="130" r="4" fill="#ffd66b" />
            </g>
          )}
          {passageIndex === 2 && (
            <g className="scene-camouflage">
              <circle cx="141" cy="78" r="8" fill="#78bd8c" />
              <circle cx="177" cy="98" r="10" fill="#e87b78" />
              <circle cx="154" cy="113" r="7" fill="#f0c760" />
              <path d="M118 77 Q162 53 204 79" fill="none" stroke="#80c9d1" strokeWidth="7" strokeDasharray="5 6" />
            </g>
          )}
          {passageIndex === 3 && (
            <g className="scene-puzzle">
              <rect x="248" y="106" width="38" height="31" rx="5" fill="#b77c50" stroke="#81543b" strokeWidth="3" />
              <path d="M257 106 V98 Q257 87 267 87 Q277 87 277 98 V106" fill="none" stroke="#81543b" strokeWidth="5" />
              <path d="M65 70 H87 V92 H65Z M76 70 V81 H87" fill="none" stroke="#5269d8" strokeWidth="4" />
            </g>
          )}
          {passageIndex === 4 && (
            <g className="scene-stars" fill="#ffd66b">
              <path d="M69 51 L73 61 L84 62 L76 69 L78 80 L69 74 L60 80 L62 69 L54 62 L65 61Z" />
              <path d="M236 48 L239 56 L248 57 L242 63 L244 72 L236 67 L228 72 L230 63 L224 57 L233 56Z" />
              <circle cx="96" cy="48" r="3" />
              <circle cx="217" cy="63" r="3" />
            </g>
          )}
        </>
      );
    default:
      return null;
  }
}

export default function PassageIllustration({ grade, passageIndex }) {
  return (
    <figure
      className={`passage-illustration scene-grade-${grade} scene-part-${passageIndex}`}
    >
      <svg
        viewBox="0 0 320 180"
        role="img"
        aria-label={sceneNames[grade][passageIndex]}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="320" height="180" rx="18" fill="#e8f4fb" />
        <g className="scene-art" transform="translate(-14 -8) scale(1.1)">
          <Scene grade={grade} passageIndex={passageIndex} />
        </g>
      </svg>
    </figure>
  );
}
