import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  Step,
  Steps,
  useSlidePageNumber,
} from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';
import alasan from './assets/alasan.png';
import aplikasi from './assets/aplikasi.png';
import logo from './assets/logo.svg';
import outfit from './assets/outfit.woff2';
import prediksi from './assets/prediksi.png';

export const design: DesignSystem = {
  palette: { bg: '#ffffff', text: '#0c0a09', accent: '#c70036' },
  fonts: {
    display: 'Outfit, "Segoe UI", Arial, sans-serif',
    body: 'Outfit, "Segoe UI", Arial, sans-serif',
  },
  typeScale: { hero: 140, body: 32 },
  radius: 20,
};

// Warna aplikasi (src/assets/main.css) dan warna proses (src/lib/gantt.ts).
const muted = '#6b5d58';
const tint = '#fcf1f4';
const line = '#eeb9c7';
const hairline = '#e8e4e3';
const green = '#147946';
const greenSoft = '#e9fbee';
const red = '#b42318';
const redSoft = '#fff0ef';
const neutral = '#a89f9b';
const P1 = '#60A5FA';
const P2 = '#34D399';
const P3 = '#FBBF24';
const P4 = '#A78BFA';
const P5 = '#FB7185';
const ink = '#0c0a09';
const mono = 'Consolas, "Courier New", monospace';

const STYLE_ID = 'osd-styles-processqueue-scheduler';
const css = `@font-face{font-family:Outfit;src:url(${outfit}) format('woff2');font-weight:100 900;font-display:block}`;
if (typeof document !== 'undefined') {
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== css) style.textContent = css;
}

const HOLD: Keyframe[] = [{ opacity: 1 }, { opacity: 1 }];
export const transition: SlideTransition = {
  duration: 240,
  exit: { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', keyframes: HOLD },
  enter: {
    duration: 240,
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
  },
};

/* ---------- Kerangka ---------- */

const root: CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
  boxSizing: 'border-box',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
  fontVariantNumeric: 'tabular-nums',
};

const Box = ({
  x,
  y,
  w,
  h,
  style,
  children,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  style?: CSSProperties;
  children?: ReactNode;
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

const Footer = () => {
  const { current, total } = useSlidePageNumber();
  return (
    <>
      <Box x={110} y={1004} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <img src={logo} alt="" style={{ width: 34, height: 33 }} />
        <span style={{ fontSize: 24, color: muted }}>ProcessQueue Scheduler</span>
      </Box>
      <Box x={1610} y={1006} w={200} style={{ fontSize: 24, color: muted, textAlign: 'right' }}>
        {current} / {total}
      </Box>
    </>
  );
};

const Sheet = ({ title, children }: { title: string; children: ReactNode }) => (
  <div style={root}>
    <Box x={110} y={92} w={1700}>
      <h2
        style={{
          margin: 0,
          fontFamily: 'var(--osd-font-display)',
          fontSize: 60,
          fontWeight: 600,
          lineHeight: 1.15,
          letterSpacing: '-0.015em',
        }}
      >
        {title}
      </h2>
    </Box>
    {children}
    <Footer />
  </div>
);

/* ---------- Komponen isi ---------- */

const Chip = ({ name, color, size = 28 }: { name: string; color: string; size?: number }) => (
  <span
    style={{
      display: 'inline-block',
      width: size * 2.6,
      padding: `${size * 0.22}px 0`,
      borderRadius: size,
      background: color,
      color: ink,
      fontSize: size,
      fontWeight: 600,
      lineHeight: 1.15,
      textAlign: 'center',
    }}
  >
    {name}
  </span>
);

const MS = 1700 / 23;

const Seg = ({
  name,
  color,
  from,
  to,
  h = 110,
}: {
  name: string;
  color: string;
  from: number;
  to: number;
  h?: number;
}) => (
  <Box
    x={from * MS}
    y={0}
    w={(to - from) * MS - 4}
    h={h}
    style={{
      background: color,
      borderRadius: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 34,
      fontWeight: 600,
      color: ink,
    }}
  >
    {name}
  </Box>
);

const Tick = ({ at, y = 122 }: { at: number; y?: number }) => (
  <Box
    x={at * MS - 40}
    y={y}
    w={80}
    style={{ fontSize: 26, color: muted, textAlign: 'center', lineHeight: 1.2 }}
  >
    {at}
  </Box>
);

const Pair = ({ before, after }: { before: string; after: string }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '760px 1fr',
      columnGap: 80,
      alignItems: 'center',
      height: 176,
      borderTop: `2px solid ${hairline}`,
    }}
  >
    <div style={{ fontSize: 34, lineHeight: 1.35, color: muted }}>{before}</div>
    <div style={{ fontSize: 38, lineHeight: 1.3, fontWeight: 500 }}>{after}</div>
  </div>
);

const Marker = ({ n }: { n: string }) => (
  <div
    style={{
      width: 52,
      height: 52,
      borderRadius: 26,
      background: 'var(--osd-accent)',
      color: '#ffffff',
      fontSize: 28,
      fontWeight: 600,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    {n}
  </div>
);

const Area = ({ n, name, text }: { n: string; name: string; text: string }) => (
  <div style={{ display: 'flex', gap: 22 }}>
    <Marker n={n} />
    <div>
      <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.5 }}>{name}</div>
      <div style={{ fontSize: 28, lineHeight: 1.4, color: muted }}>{text}</div>
    </div>
  </div>
);

const Stage = ({
  x,
  color,
  name,
  a,
  b,
  c,
}: {
  x: number;
  color: string;
  name: string;
  a: string;
  b: string;
  c: string;
}) => (
  <Box x={x} y={300} w={410}>
    <div
      style={{
        height: 130,
        borderRadius: 24,
        background: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 36,
        fontWeight: 600,
        color: ink,
      }}
    >
      {name}
    </div>
    <div style={{ marginTop: 40, paddingLeft: 8, fontSize: 30, lineHeight: 1.35 }}>
      <div>{a}</div>
      <div style={{ marginTop: 22 }}>{b}</div>
      <div style={{ marginTop: 22 }}>{c}</div>
    </div>
  </Box>
);

const Metric = ({ code, name, formula }: { code: string; name: string; formula: string }) => (
  <div style={{ borderTop: `3px solid ${line}`, paddingTop: 24 }}>
    <div style={{ fontSize: 48, fontWeight: 600, color: 'var(--osd-accent)' }}>{code}</div>
    <div style={{ fontSize: 28, lineHeight: 1.35, marginTop: 4 }}>{name}</div>
    <div style={{ fontSize: 32, fontWeight: 600, marginTop: 20 }}>{formula}</div>
  </div>
);

const Span = ({
  from,
  to,
  y,
  label,
  color,
}: {
  from: number;
  to: number;
  y: number;
  label: string;
  color: string;
}) => (
  <Box x={from * 165} y={y} w={(to - from) * 165}>
    <div style={{ fontSize: 28, fontWeight: 600, textAlign: 'center', color, lineHeight: 1.2 }}>
      {label}
    </div>
    <div style={{ height: 6, borderRadius: 3, background: color, marginTop: 8 }} />
  </Box>
);

const ProsCons = ({
  good,
  title,
  a,
  b,
  c,
}: {
  good: boolean;
  title: string;
  a: string;
  b: string;
  c: string;
}) => (
  <div
    style={{
      background: good ? greenSoft : redSoft,
      borderRadius: 'var(--osd-radius)',
      padding: '30px 36px',
      height: 306,
      boxSizing: 'border-box',
    }}
  >
    <div style={{ fontSize: 34, fontWeight: 600, color: good ? green : red }}>{title}</div>
    <div style={{ fontSize: 29, lineHeight: 1.35, marginTop: 16 }}>
      <div>{a}</div>
      <div style={{ marginTop: 14 }}>{b}</div>
      <div style={{ marginTop: 14 }}>{c}</div>
    </div>
  </div>
);

const Candidate = ({
  name,
  color,
  value,
  chosen,
}: {
  name: string;
  color: string;
  value: string;
  chosen?: boolean;
}) => (
  <div
    style={{
      width: 240,
      height: 210,
      boxSizing: 'border-box',
      borderRadius: 'var(--osd-radius)',
      border: chosen ? '5px solid var(--osd-accent)' : `2px solid ${hairline}`,
      background: chosen ? tint : '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    }}
  >
    <Chip name={name} color={color} />
    <div style={{ fontSize: 60, fontWeight: 600, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 24, color: chosen ? 'var(--osd-accent)' : muted }}>
      {chosen ? 'terpilih' : 'menunggu'}
    </div>
  </div>
);

const InputRow = ({
  name,
  color,
  at,
  bt,
  pr,
}: {
  name: string;
  color: string;
  at: string;
  bt: string;
  pr: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '220px 200px 200px 220px',
      alignItems: 'center',
      height: 92,
      borderTop: `2px solid ${line}`,
      fontSize: 38,
      textAlign: 'center',
    }}
  >
    <div>
      <Chip name={name} color={color} size={30} />
    </div>
    <div>{at}</div>
    <div>{bt}</div>
    <div>{pr}</div>
  </div>
);

const Decision = ({
  time,
  name,
  color,
  children,
}: {
  time: string;
  name: string;
  color: string;
  children: ReactNode;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '200px 1060px 1fr',
      alignItems: 'center',
      height: 78,
      borderTop: `2px solid ${hairline}`,
      fontSize: 32,
    }}
  >
    <div style={{ fontWeight: 600 }}>{time}</div>
    <div style={{ display: 'flex', gap: 56 }}>{children}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <Chip name={name} color={color} />
      <span style={{ color: muted }}>berjalan</span>
    </div>
  </div>
);

const Val = ({ name, value, best }: { name: string; value: string; best?: boolean }) => (
  <span
    style={{
      width: 260,
      color: best ? 'var(--osd-accent)' : 'var(--osd-text)',
      fontWeight: best ? 600 : 400,
    }}
  >
    {name}: {value}
  </span>
);

const DecisionHead = ({ values }: { values: string }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '200px 1060px 1fr',
      height: 52,
      fontSize: 26,
      color: muted,
    }}
  >
    <div>CPU kosong</div>
    <div>{values}</div>
    <div>Keputusan</div>
  </div>
);

const WaitRow = ({
  name,
  color,
  priority,
  hrn,
}: {
  name: string;
  color: string;
  priority: number;
  hrn: number;
}) => (
  <div style={{ display: 'flex', alignItems: 'center', height: 112, gap: 28 }}>
    <Chip name={name} color={color} size={30} />
    <div style={{ width: 860 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 42 }}>
        <div style={{ width: 4 + priority * 42, height: 32, background: neutral, borderRadius: 6 }} />
        <span style={{ fontSize: 28 }}>{priority}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 42 }}>
        <div
          style={{
            width: 4 + hrn * 42,
            height: 32,
            background: 'var(--osd-accent)',
            borderRadius: 6,
          }}
        />
        <span style={{ fontSize: 28, fontWeight: 600 }}>{hrn}</span>
      </div>
    </div>
  </div>
);

const Average = ({ label, from, to }: { label: string; from: string; to: string }) => (
  <div>
    <div style={{ fontSize: 30, color: muted }}>{label}</div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 4 }}>
      <span style={{ fontSize: 64, color: muted }}>{from}</span>
      <span style={{ fontSize: 44, color: muted }}>→</span>
      <span style={{ fontSize: 96, fontWeight: 600, color: 'var(--osd-accent)', lineHeight: 1.1 }}>
        {to}
      </span>
      <span style={{ fontSize: 34 }}>ms</span>
    </div>
  </div>
);

const best: CSSProperties = { fontWeight: 700, color: green };

const AlgoRow = ({
  name,
  tat,
  wt,
  rt,
  cs,
  focus,
  low = '',
}: {
  name: string;
  tat: string;
  wt: string;
  rt: string;
  cs: string;
  focus?: boolean;
  /** Kolom dengan nilai terendah: t, w, r, c. */
  low?: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '740px repeat(4, 1fr)',
      alignItems: 'center',
      height: 70,
      borderTop: `2px solid ${hairline}`,
      background: focus ? tint : '#ffffff',
      fontSize: 32,
      textAlign: 'center',
    }}
  >
    <div style={{ textAlign: 'left', paddingLeft: 24, fontWeight: focus ? 600 : 400 }}>{name}</div>
    <div style={low.includes('t') ? best : undefined}>{tat}</div>
    <div style={low.includes('w') ? best : undefined}>{wt}</div>
    <div style={low.includes('r') ? best : undefined}>{rt}</div>
    <div style={low.includes('c') ? best : undefined}>{cs}</div>
  </div>
);

const Layer = ({
  x,
  name,
  path,
  text,
  core,
}: {
  x: number;
  name: string;
  path: string;
  text: string;
  core?: boolean;
}) => (
  <Box
    x={x}
    y={270}
    w={390}
    h={330}
    style={{
      borderRadius: 'var(--osd-radius)',
      background: core ? 'var(--osd-accent)' : tint,
      color: core ? '#ffffff' : 'var(--osd-text)',
      padding: '34px 32px',
    }}
  >
    <div style={{ fontSize: 38, fontWeight: 600 }}>{name}</div>
    <div style={{ fontSize: 24, fontFamily: mono, marginTop: 10 }}>{path}</div>
    <div style={{ fontSize: 29, lineHeight: 1.4, marginTop: 28 }}>{text}</div>
  </Box>
);

const Arrow = ({ x }: { x: number }) => (
  <Box
    x={x}
    y={408}
    w={46}
    style={{ fontSize: 40, color: 'var(--osd-accent)', textAlign: 'center', lineHeight: 1.2 }}
  >
    →
  </Box>
);

const Code = ({
  y,
  h,
  name,
  text,
  children,
}: {
  y: number;
  h: number;
  name: string;
  text: string;
  children: ReactNode;
}) => (
  <>
    <Box x={110} y={y + 18} w={440}>
      <div style={{ fontSize: 36, fontWeight: 600 }}>{name}</div>
      <div style={{ fontSize: 28, lineHeight: 1.4, color: muted, marginTop: 8 }}>{text}</div>
    </Box>
    <Box
      x={600}
      y={y}
      w={1210}
      h={h}
      style={{
        background: tint,
        borderRadius: 'var(--osd-radius)',
        padding: '26px 36px',
        fontFamily: mono,
        fontSize: 27,
        lineHeight: 1.45,
        whiteSpace: 'pre',
      }}
    >
      {children}
    </Box>
  </>
);

const Hot = ({ children }: { children: ReactNode }) => (
  <span style={{ color: 'var(--osd-accent)', fontWeight: 700 }}>{children}</span>
);

const Column = ({
  color,
  title,
  a,
  b,
  c,
}: {
  color: string;
  title: string;
  a: string;
  b: string;
  c: string;
}) => (
  <div>
    <div style={{ height: 10, borderRadius: 5, background: color }} />
    <div style={{ fontSize: 44, fontWeight: 600, marginTop: 36 }}>{title}</div>
    <div style={{ fontSize: 36, lineHeight: 1.4 }}>
      <div style={{ marginTop: 38 }}>{a}</div>
      <div style={{ marginTop: 38 }}>{b}</div>
      <div style={{ marginTop: 38 }}>{c}</div>
    </div>
  </div>
);

const Member = ({ name, nim }: { name: string; nim: string }) => (
  <div>
    <div style={{ fontSize: 31, fontWeight: 600, lineHeight: 1.3 }}>{name}</div>
    <div style={{ fontSize: 28, color: muted, lineHeight: 1.4 }}>{nim}</div>
  </div>
);

const Members = ({ y }: { y: number }) => (
  <Box
    x={110}
    y={y}
    w={1700}
    style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', columnGap: 30 }}
  >
    <Member name="Annisa Nurul Hayati" nim="4253250069" />
    <Member name="Marimar Situmeang" nim="4252250010" />
    <Member name="Mutiara Chalista Tarigan" nim="4252550009" />
    <Member name="Reza Mulia Putra" nim="4251250010" />
  </Box>
);

const HrnGantt = ({ h = 110 }: { h?: number }) => (
  <>
    <Seg name="P1" color={P1} from={0} to={4} h={h} />
    <Seg name="P3" color={P3} from={4} to={6} h={h} />
    <Seg name="P2" color={P2} from={6} to={11} h={h} />
    <Seg name="P4" color={P4} from={11} to={15} h={h} />
    <Seg name="P5" color={P5} from={15} to={23} h={h} />
  </>
);

/* ---------- Slide ---------- */

const Cover: Page = () => (
  <div style={root}>
    <Box x={110} y={96}>
      <img src={logo} alt="Logo ProcessQueue Scheduler" style={{ width: 125, height: 120 }} />
    </Box>
    <Box x={1010} y={104} w={800} style={{ textAlign: 'right', fontSize: 30, lineHeight: 1.45 }}>
      <div style={{ fontWeight: 600 }}>Sistem Operasi</div>
      <div style={{ color: muted }}>Dosen Pengampu: Dr. Zulfahmi Indra, S.Si., M.Cs.</div>
    </Box>
    <Box x={110} y={284} w={1700}>
      <h1
        style={{
          margin: 0,
          fontFamily: 'var(--osd-font-display)',
          fontSize: 'var(--osd-size-hero)',
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: '-0.03em',
        }}
      >
        ProcessQueue Scheduler
      </h1>
      <p style={{ margin: '26px 0 0', fontSize: 42, lineHeight: 1.35, color: muted }}>
        Simulator interaktif penjadwalan CPU, dengan fokus HRN dan Priority Non-preemptive
      </p>
    </Box>
    <Box x={110} y={620} w={1700} h={130}>
      <HrnGantt h={130} />
    </Box>
    <Members y={858} />
  </div>
);

const Problem: Page = () => (
  <Sheet title="Gantt chart menunjukkan hasil, jarang menunjukkan alasan">
    <Box x={110} y={256} w={1700}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '760px 1fr',
          columnGap: 80,
          height: 66,
          fontSize: 30,
          fontWeight: 600,
        }}
      >
        <div style={{ color: muted }}>Belajar dengan cara manual</div>
        <div style={{ color: 'var(--osd-accent)' }}>Dengan ProcessQueue Scheduler</div>
      </div>
      <Pair
        before="Diagram di buku sudah jadi, sehingga urutan kejadiannya sulit diikuti."
        after="Simulasi bergerak langkah demi langkah dan bisa dimundurkan."
      />
      <Pair
        before="Alasan sebuah proses dipilih harus disimpulkan sendiri."
        after="Setiap keputusan menampilkan nilai yang dibandingkan."
      />
      <Pair
        before="Mengganti satu angka berarti menghitung ulang dari awal."
        after="Jadwal dan seluruh metrik langsung dihitung ulang."
      />
    </Box>
  </Sheet>
);

const AppTour: Page = () => (
  <Sheet title="Menyusun, menjalankan, dan belajar di satu halaman">
    <Box x={110} y={226} w={1150} h={719}>
      <img
        src={aplikasi}
        alt="Tampilan ProcessQueue Scheduler saat menjalankan HRN"
        style={{
          width: 1150,
          height: 719,
          boxSizing: 'border-box',
          borderRadius: 16,
          border: `2px solid ${line}`,
        }}
      />
    </Box>
    <Box x={900} y={292}>
      <Marker n="1" />
    </Box>
    <Box x={1185} y={362}>
      <Marker n="2" />
    </Box>
    <Box x={680} y={668}>
      <Marker n="3" />
    </Box>
    <Box
      x={1320}
      y={250}
      w={490}
      style={{ display: 'flex', flexDirection: 'column', gap: 44 }}
    >
      <Area
        n="1"
        name="Playground"
        text="Gantt chart beranimasi beserta antrean dan kontrol pemutaran."
      />
      <Area
        n="2"
        name="Konfigurasi"
        text="Pilihan algoritma, data proses, dan parameter yang relevan."
      />
      <Area
        n="3"
        name="Materi belajar"
        text="Alasan keputusan, hasil hitungan, rumus, dan studi kasus."
      />
    </Box>
  </Sheet>
);

const Flow: Page = () => (
  <Sheet title="Empat langkah dari memilih algoritma sampai membaca hasil">
    <Stage
      x={110}
      color={P1}
      name="1. Pilih algoritma"
      a="Tersedia 7 algoritma"
      b="Prioritas atau quantum muncul saat diperlukan"
      c="Ada kasus siap pakai"
    />
    <Stage
      x={540}
      color={P2}
      name="2. Isi proses"
      a="Acak, tabel manual, atau impor CSV"
      b="3 sampai 10 proses"
      c="Input yang salah langsung ditandai"
    />
    <Stage
      x={970}
      color={P3}
      name="3. Jalankan"
      a="Putar, jeda, maju, atau mundur"
      b="Kecepatan 1x, 2x, dan 5x"
      c="Bisa lompat ke langkah mana pun"
    />
    <Stage
      x={1400}
      color={P4}
      name="4. Baca hasil"
      a="Alasan di balik tiap keputusan"
      b="CT, TAT, WT, dan RT tiap proses"
      c="Rumus muncul saat nilai disorot"
    />
    <Box
      x={110}
      y={820}
      w={1700}
      h={110}
      style={{
        background: tint,
        borderRadius: 'var(--osd-radius)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 40px',
        fontSize: 32,
      }}
    >
      Saat input diubah, jadwal dihitung ulang dan simulasi kembali ke langkah awal.
    </Box>
  </Sheet>
);

const Metrics: Page = () => (
  <Sheet title="Empat metrik untuk menilai sebuah jadwal">
    <Box x={200} y={250} w={1520} h={320}>
      <Span from={0} to={9} y={0} label="TAT = 9 ms" color={ink} />
      <Span from={0} to={4} y={82} label="WT = 4 ms, RT = 4 ms" color={muted} />
      <Span from={4} to={9} y={82} label="BT = 5 ms" color={green} />
      <Box
        x={0}
        y={158}
        w={4 * 165 - 4}
        h={90}
        style={{
          borderRadius: 18,
          border: `3px dashed ${neutral}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 30,
          color: muted,
        }}
      >
        P2 menunggu
      </Box>
      <Box
        x={4 * 165}
        y={158}
        w={5 * 165}
        h={90}
        style={{
          borderRadius: 18,
          background: P2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 30,
          fontWeight: 600,
        }}
      >
        P2 berjalan
      </Box>
      <Box x={-90} y={262} w={240} style={{ fontSize: 28 }}>
        Tiba (AT) = 2
      </Box>
      <Box x={540} y={262} w={240} style={{ fontSize: 28, textAlign: 'center' }}>
        Mulai (ST) = 6
      </Box>
      <Box x={1355} y={262} w={260} style={{ fontSize: 28, textAlign: 'center' }}>
        Selesai (CT) = 11
      </Box>
    </Box>
    <Box
      x={110}
      y={640}
      w={1700}
      style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', columnGap: 40 }}
    >
      <Metric code="CT" name="Completion Time" formula="waktu selesai" />
      <Metric code="TAT" name="Turnaround Time" formula="CT − AT" />
      <Metric code="WT" name="Waiting Time" formula="TAT − BT" />
      <Metric code="RT" name="Response Time" formula="ST − AT" />
    </Box>
    <Box x={110} y={905} w={1700} style={{ fontSize: 30, color: muted }}>
      Pada algoritma non-preemptive, RT selalu sama dengan WT.
    </Box>
  </Sheet>
);

const PriorityConcept: Page = () => (
  <Sheet title="Priority Non-preemptive: yang terpenting jalan lebih dulu">
    <Box x={110} y={240} w={800}>
      <div style={{ fontSize: 32, color: muted }}>
        Angka prioritas proses yang siap saat CPU kosong
      </div>
      <div style={{ display: 'flex', gap: 30, marginTop: 26 }}>
        <Candidate name="P5" color={P5} value="1" chosen />
        <Candidate name="P4" color={P4} value="2" />
        <Candidate name="P3" color={P3} value="5" />
      </div>
      <div style={{ fontSize: 34, lineHeight: 1.35, marginTop: 50 }}>
        <div>Angka terkecil berarti prioritas tertinggi.</div>
        <div style={{ marginTop: 24 }}>Pemilihan hanya terjadi saat CPU kosong.</div>
        <div style={{ marginTop: 24 }}>Proses yang sedang berjalan tidak disela.</div>
        <div style={{ marginTop: 24 }}>Jika seri, yang tiba lebih awal didahulukan.</div>
      </div>
    </Box>
    <Box x={990} y={240} w={820} style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <ProsCons
        good
        title="Kelebihan"
        a="Pekerjaan penting dilayani lebih dahulu"
        b="Aturan pemilihannya sederhana"
        c="Cocok bila tingkat kepentingan sudah jelas"
      />
      <ProsCons
        good={false}
        title="Kekurangan"
        a="Proses berprioritas rendah berisiko starvation"
        b="Penetapan prioritas bisa subjektif"
        c="Proses panjang dapat menahan proses lain"
      />
    </Box>
  </Sheet>
);

const HrnConcept: Page = () => (
  <Sheet title="HRN: makin lama menunggu, makin besar peluang terpilih">
    <Box
      x={110}
      y={240}
      w={800}
      h={262}
      style={{ background: tint, borderRadius: 'var(--osd-radius)', padding: '30px 40px' }}
    >
      <div style={{ fontSize: 32, fontWeight: 600, color: 'var(--osd-accent)' }}>
        Response ratio
      </div>
      <div style={{ width: 560, fontSize: 46, fontWeight: 600, textAlign: 'center' }}>
        <div style={{ paddingBottom: 10, marginTop: 8 }}>waktu tunggu + burst</div>
        <div style={{ height: 4, background: ink }} />
        <div style={{ paddingTop: 8 }}>burst</div>
      </div>
    </Box>
    <Box x={110} y={536} w={800}>
      <div style={{ fontSize: 32, color: muted }}>Contoh: sama-sama sudah menunggu 4 ms</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 24, height: 60 }}>
        <div style={{ width: 140, fontSize: 32 }}>Burst 2</div>
        <div style={{ width: 480, height: 48, background: 'var(--osd-accent)', borderRadius: 10 }} />
        <div style={{ fontSize: 38, fontWeight: 600 }}>3,0</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 12, height: 60 }}>
        <div style={{ width: 140, fontSize: 32 }}>Burst 8</div>
        <div style={{ width: 240, height: 48, background: neutral, borderRadius: 10 }} />
        <div style={{ fontSize: 38, fontWeight: 600 }}>1,5</div>
      </div>
      <div style={{ fontSize: 34, lineHeight: 1.35, marginTop: 36 }}>
        <div>Rasio terbesar dipilih saat CPU kosong.</div>
        <div style={{ marginTop: 18 }}>Rasio proses panjang juga terus naik.</div>
      </div>
    </Box>
    <Box x={990} y={240} w={820} style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <ProsCons
        good
        title="Kelebihan"
        a="Mencegah starvation karena rasio terus naik"
        b="Mengutamakan proses pendek secara wajar"
        c="Titik tengah antara SJF dan FCFS"
      />
      <ProsCons
        good={false}
        title="Kekurangan"
        a="Rasio dihitung ulang pada setiap keputusan"
        b="Burst time harus diketahui atau diperkirakan"
        c="Tidak mempertimbangkan tingkat kepentingan"
      />
    </Box>
  </Sheet>
);

const CaseInput: Page = () => (
  <Sheet title="Studi kasus: lima proses yang sama, dua aturan berbeda">
    <Box
      x={110}
      y={250}
      w={860}
      h={570}
      style={{
        border: `2px solid ${line}`,
        borderRadius: 'var(--osd-radius)',
        padding: '10px 10px 0',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '220px 200px 200px 220px',
          alignItems: 'center',
          height: 84,
          fontSize: 28,
          color: muted,
          textAlign: 'center',
        }}
      >
        <div>Proses</div>
        <div>Tiba (AT)</div>
        <div>Burst (BT)</div>
        <div>Prioritas</div>
      </div>
      <InputRow name="P1" color={P1} at="0" bt="4" pr="4" />
      <InputRow name="P2" color={P2} at="2" bt="5" pr="3" />
      <InputRow name="P3" color={P3} at="3" bt="2" pr="5" />
      <InputRow name="P4" color={P4} at="6" bt="4" pr="2" />
      <InputRow name="P5" color={P5} at="9" bt="8" pr="1" />
    </Box>
    <Box x={1060} y={250} w={750}>
      <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.15, color: 'var(--osd-accent)' }}>
        Siapa yang akan menunggu paling lama?
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 28, marginTop: 64 }}>
        <Chip name="P3" color={P3} size={32} />
        <div style={{ width: 610, fontSize: 34, lineHeight: 1.4 }}>
          Paling pendek, tetapi prioritasnya paling rendah
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 28, marginTop: 40 }}>
        <Chip name="P5" color={P5} size={32} />
        <div style={{ width: 610, fontSize: 34, lineHeight: 1.4 }}>
          Prioritas tertinggi, tetapi tiba terakhir dan paling panjang
        </div>
      </div>
    </Box>
    <Box x={110} y={862} w={1700} style={{ fontSize: 28, color: muted }}>
      Waktu dalam ms. Angka prioritas lebih kecil berarti lebih penting. HRN mengabaikan prioritas.
    </Box>
  </Sheet>
);

const CasePriority: Page = () => (
  <Sheet title="Priority: P3 menunggu 18 ms untuk pekerjaan 2 ms">
    <Box x={110} y={240} w={1700} h={170}>
      <Seg name="P1" color={P1} from={0} to={4} />
      <Seg name="P2" color={P2} from={4} to={9} />
      <Seg name="P5" color={P5} from={9} to={17} />
      <Seg name="P4" color={P4} from={17} to={21} />
      <Seg name="P3" color={P3} from={21} to={23} />
      <Tick at={0} />
      <Tick at={4} />
      <Tick at={9} />
      <Tick at={17} />
      <Tick at={21} />
      <Tick at={23} />
    </Box>
    <Box x={110} y={464} w={1700}>
      <DecisionHead values="Angka prioritas proses yang siap (terkecil dipilih)" />
      <Steps>
        <Step>
          <Decision time="0 ms" name="P1" color={P1}>
            <Val name="P1" value="4" best />
          </Decision>
        </Step>
        <Step>
          <Decision time="4 ms" name="P2" color={P2}>
            <Val name="P2" value="3" best />
            <Val name="P3" value="5" />
          </Decision>
        </Step>
        <Step>
          <Decision time="9 ms" name="P5" color={P5}>
            <Val name="P5" value="1" best />
            <Val name="P4" value="2" />
            <Val name="P3" value="5" />
          </Decision>
        </Step>
        <Step>
          <Decision time="17 ms" name="P4" color={P4}>
            <Val name="P4" value="2" best />
            <Val name="P3" value="5" />
          </Decision>
        </Step>
        <Step>
          <Decision time="21 ms" name="P3" color={P3}>
            <Val name="P3" value="5" best />
          </Decision>
        </Step>
      </Steps>
    </Box>
  </Sheet>
);

const CaseHrn: Page = () => (
  <Sheet title="HRN: P3 cukup menunggu 1 ms, P5 tetap mendapat giliran">
    <Box x={110} y={240} w={1700} h={170}>
      <HrnGantt />
      <Tick at={0} />
      <Tick at={4} />
      <Tick at={6} />
      <Tick at={11} />
      <Tick at={15} />
      <Tick at={23} />
    </Box>
    <Box x={110} y={464} w={1700}>
      <DecisionHead values="Response ratio proses yang siap (terbesar dipilih)" />
      <Steps>
        <Step>
          <Decision time="0 ms" name="P1" color={P1}>
            <Val name="P1" value="1,0" best />
          </Decision>
        </Step>
        <Step>
          <Decision time="4 ms" name="P3" color={P3}>
            <Val name="P3" value="1,5" best />
            <Val name="P2" value="1,4" />
          </Decision>
        </Step>
        <Step>
          <Decision time="6 ms" name="P2" color={P2}>
            <Val name="P2" value="1,8" best />
            <Val name="P4" value="1,0" />
          </Decision>
        </Step>
        <Step>
          <Decision time="11 ms" name="P4" color={P4}>
            <Val name="P4" value="2,25" best />
            <Val name="P5" value="1,25" />
          </Decision>
        </Step>
        <Step>
          <Decision time="15 ms" name="P5" color={P5}>
            <Val name="P5" value="1,75" best />
          </Decision>
        </Step>
      </Steps>
    </Box>
  </Sheet>
);

const CaseResult: Page = () => (
  <Sheet title="HRN memangkas rata-rata waktu tunggu hampir separuh">
    <Box x={110} y={232} w={1060}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 50, fontSize: 28 }}>
        <span>Waiting time (ms):</span>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: neutral }} />
        <span>Priority</span>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: 'var(--osd-accent)',
            marginLeft: 20,
          }}
        />
        <span>HRN</span>
      </div>
      <WaitRow name="P1" color={P1} priority={0} hrn={0} />
      <WaitRow name="P2" color={P2} priority={2} hrn={4} />
      <WaitRow name="P3" color={P3} priority={18} hrn={1} />
      <WaitRow name="P4" color={P4} priority={11} hrn={5} />
      <WaitRow name="P5" color={P5} priority={0} hrn={6} />
    </Box>
    <Box x={1240} y={240} w={570} style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <Average label="Rata-rata waiting time" from="6,2" to="3,2" />
      <Average label="Rata-rata turnaround time" from="10,8" to="7,8" />
      <div style={{ borderTop: `3px solid ${line}`, paddingTop: 26 }}>
        <div style={{ fontSize: 32, fontWeight: 600 }}>Ada harganya</div>
        <div style={{ fontSize: 30, lineHeight: 1.4, marginTop: 8 }}>
          P5 adalah proses terpenting, tetapi kini menunggu 6 ms. Pada Priority, P5 langsung
          berjalan.
        </div>
      </div>
    </Box>
  </Sheet>
);

const AllAlgorithms: Page = () => (
  <Sheet title="Di kasus ini SJF tercepat, HRN hanya terpaut 0,2 ms">
    <Box x={110} y={222} w={1700}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '740px repeat(4, 1fr)',
          alignItems: 'center',
          height: 66,
          fontSize: 28,
          color: muted,
          textAlign: 'center',
        }}
      >
        <div style={{ textAlign: 'left', paddingLeft: 24 }}>Algoritma</div>
        <div>Rerata TAT</div>
        <div>Rerata WT</div>
        <div>Rerata RT</div>
        <div>Context switch</div>
      </div>
      <AlgoRow name="FCFS" tat="8,4" wt="3,8" rt="3,8" cs="4" low="c" />
      <AlgoRow name="SJF Non-preemptive" tat="7,6" wt="3,0" rt="3,0" cs="4" low="twc" />
      <AlgoRow name="SJF Preemptive (SRTF)" tat="7,6" wt="3,0" rt="3,0" cs="4" low="twc" />
      <AlgoRow name="Priority Non-preemptive" tat="10,8" wt="6,2" rt="6,2" cs="4" low="c" focus />
      <AlgoRow name="Priority Preemptive" tat="15,6" wt="11,0" rt="3,6" cs="7" />
      <AlgoRow name="Round Robin (quantum 2)" tat="9,8" wt="5,2" rt="2,0" cs="9" low="r" />
      <AlgoRow name="HRN" tat="7,8" wt="3,2" rt="3,2" cs="4" low="c" focus />
    </Box>
    <Box x={110} y={812} w={1700} style={{ fontSize: 30, lineHeight: 1.45 }}>
      <div>
        <span style={best}>Hijau tebal</span> menandai nilai terendah di tiap kolom. TAT, WT, dan RT
        dalam ms.
      </div>
      <div style={{ color: muted, marginTop: 8 }}>
        Hasil ini berlaku untuk satu kumpulan proses. Input lain bisa mengubah urutannya.
      </div>
    </Box>
  </Sheet>
);

const Prediction: Page = () => (
  <Sheet title="Pengguna menebak dulu, lalu melihat alasannya">
    <Box x={110} y={232} w={820}>
      <div style={{ fontSize: 38, fontWeight: 600 }}>Mode Prediksi</div>
      <div style={{ fontSize: 30, lineHeight: 1.4, color: muted, marginTop: 8, height: 90 }}>
        Simulasi berhenti sebelum keputusan penting dan bertanya proses mana yang berjalan.
      </div>
      <img
        src={prediksi}
        alt="Mode Prediksi menanyakan proses berikutnya pada 4 ms"
        style={{
          width: 820,
          display: 'block',
          marginTop: 24,
          borderRadius: 16,
          border: `2px solid ${line}`,
          boxSizing: 'border-box',
        }}
      />
    </Box>
    <Box x={990} y={232} w={820}>
      <div style={{ fontSize: 38, fontWeight: 600 }}>Mengapa proses ini?</div>
      <div style={{ fontSize: 30, lineHeight: 1.4, color: muted, marginTop: 8, height: 90 }}>
        Setiap keputusan dijelaskan dengan nilai yang benar-benar dibandingkan.
      </div>
      <img
        src={alasan}
        alt="Tabel alasan P4 terpilih pada 11 ms karena response ratio terbesar"
        style={{
          width: 820,
          display: 'block',
          marginTop: 24,
          borderRadius: 16,
          border: `2px solid ${line}`,
          boxSizing: 'border-box',
        }}
      />
      <div style={{ fontSize: 32, lineHeight: 1.4, marginTop: 36 }}>
        <div>Tanpa nilai ujian dan tanpa batas waktu</div>
        <div style={{ marginTop: 16 }}>Jawaban yang salah bisa ditinjau kembali</div>
        <div style={{ marginTop: 16 }}>Hasil disembunyikan sampai simulasi selesai</div>
      </div>
    </Box>
  </Sheet>
);

const Architecture: Page = () => (
  <Sheet title="Logika penjadwalan tidak bergantung pada tampilan">
    <Layer
      x={110}
      name="Algoritma"
      path="src/algorithms/"
      text="Menghitung jadwal, metrik, dan alasan keputusan"
      core
    />
    <Arrow x={502} />
    <Layer
      x={547}
      name="Langkah chart"
      path="src/lib/"
      text="Mengubah jadwal menjadi langkah animasi"
    />
    <Arrow x={939} />
    <Layer
      x={983}
      name="Pemutaran"
      path="src/composables/"
      text="Mengatur maju, mundur, lompat, dan data tersimpan"
    />
    <Arrow x={1375} />
    <Layer
      x={1420}
      name="Antarmuka"
      path="src/components/"
      text="Menampilkan Gantt chart, tabel, dan materi"
    />
    <Box x={110} y={664} w={800}>
      <div style={{ fontSize: 36, fontWeight: 600 }}>Mengapa dipisah?</div>
      <div style={{ fontSize: 32, lineHeight: 1.45, marginTop: 14 }}>
        Algoritma dapat diuji tanpa membuka browser. Saat ini 200 pengujian otomatis lolos,
        mencakup ketujuh algoritma.
      </div>
    </Box>
    <Box x={983} y={664} w={827}>
      <div style={{ fontSize: 36, fontWeight: 600 }}>Teknologi</div>
      <div style={{ fontSize: 32, lineHeight: 1.45, marginTop: 14 }}>
        <div>Vue 3, TypeScript, dan Vite</div>
        <div>Tailwind CSS 4 dan shadcn-vue untuk antarmuka</div>
        <div>Anime.js untuk animasi, Vitest untuk pengujian</div>
      </div>
    </Box>
  </Sheet>
);

const CodePage: Page = () => (
  <Sheet title="Satu mesin penjadwal, dua aturan pemilihan">
    <Code
      y={240}
      h={170}
      name="Mesin bersama"
      text="Mengurutkan proses siap, lalu menjalankan yang terdepan"
    >
      <div>{'const ordered = orderReady(ready, currentTime)'}</div>
      <div>{'const runningEntry = ordered[0]!'}</div>
      <div>{'const running = runningEntry.process'}</div>
    </Code>
    <Code
      y={456}
      h={209}
      name="Aturan Priority"
      text="Angka terkecil di depan; seri memakai urutan kedatangan"
    >
      <div>{'return [...ready].sort('}</div>
      <div>
        {'  (a, b) => '}
        <Hot>{'a.process.priority - b.process.priority'}</Hot>
        {' ||'}
      </div>
      <div>{'    compareArrivalThenInput(a, b),'}</div>
      <div>{')'}</div>
    </Code>
    <Code
      y={711}
      h={131}
      name="Rasio HRN"
      text="Dihitung ulang setiap kali CPU kosong, terbesar di depan"
    >
      <div>{'const waiting = currentTime - entry.process.arrivalTime'}</div>
      <div>
        {'return '}
        <Hot>{'(waiting + entry.process.burstTime) / entry.process.burstTime'}</Hot>
      </div>
    </Code>
    <Box x={600} y={874} w={1210} style={{ fontSize: 24, color: muted }}>
      Cuplikan dari nonpreemptive-scheduler.ts, priority-nonpreemptive.ts, dan hrn.ts
    </Box>
  </Sheet>
);

const Evaluation: Page = () => (
  <Sheet title="Cocok untuk belajar, belum serumit sistem nyata">
    <Box
      x={110}
      y={270}
      w={1700}
      style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 70 }}
    >
      <Column
        color={P2}
        title="Kelebihan"
        a="Tujuh algoritma dalam satu simulator yang seragam"
        b="Setiap keputusan dan angka bisa ditelusuri asalnya"
        c="Berjalan di browser tanpa akun, dalam dua bahasa"
      />
      <Column
        color={P5}
        title="Keterbatasan"
        a="Hanya 3 sampai 10 proses pada satu CPU"
        b="Context switch dianggap tidak memakan waktu"
        c="Priority belum memakai aging, sehingga starvation bisa terjadi"
      />
      <Column
        color={P4}
        title="Arah pengembangan"
        a="Aging untuk algoritma Priority"
        b="Biaya context switch yang bisa diatur"
        c="Simulasi lebih dari satu CPU dan operasi I/O"
      />
    </Box>
  </Sheet>
);

const Closing: Page = () => (
  <div style={root}>
    <Box x={110} y={100} w={1700}>
      <h2
        style={{
          margin: 0,
          fontFamily: 'var(--osd-font-display)',
          fontSize: 84,
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: '-0.02em',
        }}
      >
        Tidak ada aturan yang selalu terbaik
      </h2>
    </Box>
    <Box x={110} y={262} w={810} style={{ borderTop: `8px solid ${neutral}`, paddingTop: 28 }}>
      <div style={{ fontSize: 42, fontWeight: 600 }}>Priority Non-preemptive</div>
      <div style={{ fontSize: 34, lineHeight: 1.4, marginTop: 12 }}>
        Tepat saat kepentingan proses harus didahulukan, dengan risiko starvation.
      </div>
    </Box>
    <Box
      x={1000}
      y={262}
      w={810}
      style={{ borderTop: '8px solid var(--osd-accent)', paddingTop: 28 }}
    >
      <div style={{ fontSize: 42, fontWeight: 600 }}>HRN</div>
      <div style={{ fontSize: 34, lineHeight: 1.4, marginTop: 12 }}>
        Tepat saat semua proses harus terlayani wajar, tanpa melihat kepentingannya.
      </div>
    </Box>
    <Box
      x={110}
      y={540}
      w={1700}
      h={210}
      style={{ background: tint, borderRadius: 'var(--osd-radius)' }}
    />
    <Box x={160} y={572} w={780}>
      <div style={{ fontSize: 30, color: muted }}>Coba langsung</div>
      <a
        href="https://processqueue.realitaa.dev"
        style={{
          display: 'block',
          marginTop: 10,
          fontSize: 46,
          fontWeight: 600,
          color: 'var(--osd-accent)',
          textDecoration: 'none',
        }}
      >
        processqueue.realitaa.dev
      </a>
    </Box>
    <Box x={1000} y={572} w={780}>
      <div style={{ fontSize: 30, color: muted }}>Kode sumber</div>
      <a
        href="https://github.com/Realitaa/processqueue-scheduler"
        style={{
          display: 'block',
          marginTop: 18,
          fontSize: 34,
          fontWeight: 600,
          color: 'var(--osd-text)',
          textDecoration: 'none',
        }}
      >
        github.com/Realitaa/processqueue-scheduler
      </a>
    </Box>
    <Box x={110} y={806} w={1700} style={{ fontSize: 40, fontWeight: 600 }}>
      Terima kasih
    </Box>
    <Members y={886} />
  </div>
);

export const meta: SlideMeta = {
  title: 'ProcessQueue Scheduler',
  createdAt: '2026-12-23T06:25:18.070Z',
};

export default [
  Cover,
  Problem,
  AppTour,
  Flow,
  Metrics,
  PriorityConcept,
  HrnConcept,
  CaseInput,
  CasePriority,
  CaseHrn,
  CaseResult,
  AllAlgorithms,
  Prediction,
  Architecture,
  CodePage,
  Evaluation,
  Closing,
] satisfies Page[];
