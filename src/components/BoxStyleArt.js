export default function BoxStyleArt({ variant = 'seal' }) {
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.55,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  };

  return (
    <svg viewBox="0 0 160 130" className="box-style-art" aria-hidden="true">
      {variant === 'tray' ? (
        <>
          <path {...stroke} d="M28 78 48 36h64l20 42H28Z" />
          <path {...stroke} d="M48 36v18M112 36v18M28 78h104" />
          <path {...stroke} d="M58 54h44v24H58Z" />
          <path {...stroke} d="M20 88h20M120 88h20" />
          <path {...stroke} d="M30 88v-6M130 88v-6" />
          <text x="22" y="104" className="dim">W</text>
          <text x="78" y="28" className="dim">L</text>
          <text x="138" y="64" className="dim">H</text>
        </>
      ) : null}

      {variant === 'header' ? (
        <>
          <path {...stroke} d="M52 22h56v22H52Z" />
          <path {...stroke} d="M42 44h76v52H42Z" />
          <path {...stroke} d="M42 62h76M66 44v52M94 44v52" />
          <circle {...stroke} cx="80" cy="33" r="4" />
          <text x="78" y="18" className="dim">L</text>
          <text x="28" y="74" className="dim">W</text>
          <text x="126" y="74" className="dim">H</text>
        </>
      ) : null}

      {variant === 'tuck' || variant === 'straight' ? (
        <>
          <path {...stroke} d="M46 24h68l14 16v54H32V40Z" />
          <path {...stroke} d="M46 24 32 40h96L114 24" />
          <path {...stroke} d="M46 24v70M114 24v70" />
          <path {...stroke} d="M64 58h32v18H64Z" />
          <path {...stroke} d="M24 104h18M118 104h18" />
          <path {...stroke} d="M33 104v-8M127 104v-8" />
          <text x="78" y="18" className="dim">L</text>
          <text x="18" y="76" className="dim">W</text>
          <text x="140" y="76" className="dim">H</text>
        </>
      ) : null}

      {variant === 'lock' ? (
        <>
          <path {...stroke} d="M42 34h76v56H42Z" />
          <path {...stroke} d="M42 50h76M58 34v56M102 34v56" />
          <path {...stroke} d="M68 20h24v14H68Z" />
          <path {...stroke} d="M74 62h12v14H74Z" />
          <path {...stroke} d="M80 56v6" />
          <text x="78" y="16" className="dim">L</text>
          <text x="28" y="68" className="dim">W</text>
          <text x="128" y="68" className="dim">H</text>
        </>
      ) : null}

      {variant === 'rett' ? (
        <>
          <path {...stroke} d="M36 42h88v48H36Z" />
          <path {...stroke} d="M36 58h88" />
          <path {...stroke} d="M52 22 80 10l28 12v20H52Z" />
          <path {...stroke} d="M52 42 80 30l28 12" />
          <text x="78" y="8" className="dim">L</text>
          <text x="22" y="70" className="dim">W</text>
          <text x="132" y="70" className="dim">H</text>
        </>
      ) : null}

      {variant === 'auto' ? (
        <>
          <path {...stroke} d="M40 26h80v60H40Z" />
          <path {...stroke} d="M40 46h80M60 26v60M100 26v60" />
          <path {...stroke} d="M56 70 80 58l24 12-24 12Z" />
          <text x="78" y="20" className="dim">L</text>
          <text x="26" y="62" className="dim">W</text>
          <text x="130" y="62" className="dim">H</text>
        </>
      ) : null}

      {variant === 'window' ? (
        <>
          <path {...stroke} d="M46 20h68v72H46Z" />
          <path {...stroke} d="M46 38h68" />
          <rect {...stroke} x="62" y="50" width="36" height="28" rx="1" />
          <path {...stroke} d="M62 64h36" />
          <text x="78" y="14" className="dim">L</text>
          <text x="30" y="64" className="dim">W</text>
          <text x="126" y="64" className="dim">H</text>
        </>
      ) : null}

      {variant === 'seal' ? (
        <>
          <path {...stroke} d="M38 28h84v58H38Z" />
          <path {...stroke} d="M38 46h84M58 28v58M102 28v58" />
          <path {...stroke} d="M64 58h32" />
          <path {...stroke} d="M72 58v16M88 58v16" />
          <path {...stroke} d="M26 100h20M114 100h20" />
          <path {...stroke} d="M36 100v-8M124 100v-8" />
          <text x="78" y="20" className="dim">L</text>
          <text x="22" y="64" className="dim">W</text>
          <text x="134" y="64" className="dim">H</text>
        </>
      ) : null}

      {variant === 'dispenser' ? (
        <>
          <path {...stroke} d="M46 18h68v76H46Z" />
          <path {...stroke} d="M46 38h68" />
          <path {...stroke} d="M62 48h36v24c0 8-8 14-18 14s-18-6-18-14Z" />
          <path {...stroke} d="M62 62h36" />
          <text x="78" y="12" className="dim">L</text>
          <text x="30" y="64" className="dim">W</text>
          <text x="126" y="64" className="dim">H</text>
        </>
      ) : null}

      {variant === 'hanger' ? (
        <>
          <path {...stroke} d="M64 12h32v14H64Z" />
          <circle {...stroke} cx="80" cy="19" r="3.5" />
          <path {...stroke} d="M44 26h72v66H44Z" />
          <path {...stroke} d="M44 44h72M64 26v66M96 26v66" />
          <text x="78" y="8" className="dim">L</text>
          <text x="28" y="64" className="dim">W</text>
          <text x="128" y="64" className="dim">H</text>
        </>
      ) : null}

      {variant === 'triangle' ? (
        <>
          <path {...stroke} d="M80 22 118 86H42Z" />
          <path {...stroke} d="M80 22v30M58 70h44" />
          <text x="78" y="16" className="dim">L</text>
          <text x="28" y="78" className="dim">W</text>
          <text x="126" y="78" className="dim">H</text>
        </>
      ) : null}

      {variant === 'insert' ? (
        <>
          <path {...stroke} d="M80 16 118 36v40L80 96 42 76V36Z" />
          <path {...stroke} d="M80 16v36M42 36l38 20 38-20M80 52v44" />
          <path {...stroke} d="M62 58h36v16H62Z" />
          <text x="78" y="12" className="dim">L</text>
          <text x="26" y="60" className="dim">W</text>
          <text x="130" y="60" className="dim">H</text>
        </>
      ) : null}

      {!['tray', 'header', 'tuck', 'straight', 'lock', 'rett', 'auto', 'window', 'seal', 'dispenser', 'hanger', 'triangle', 'insert'].includes(variant) ? (
        <>
          <path {...stroke} d="M80 16 118 36v40L80 96 42 76V36Z" />
          <path {...stroke} d="M80 16v36M42 36l38 20 38-20M80 52v44" />
          <text x="78" y="12" className="dim">L</text>
          <text x="26" y="60" className="dim">W</text>
          <text x="130" y="60" className="dim">H</text>
        </>
      ) : null}

      <style>{`
        .dim {
          fill: currentColor;
          font-size: 11px;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 600;
          opacity: 0.7;
        }
      `}</style>
    </svg>
  );
}
