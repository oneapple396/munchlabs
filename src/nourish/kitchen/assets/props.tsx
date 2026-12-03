/**
 * Kitchen props: the backdrop, containers and tools. Same light (top left) and same slightly raised viewpoint as
 * the ingredients. Tools are drawn with their working end at (0, 0), so contact points are exact.
 */
import type { ContainerId, ToolId } from '../scene/schema';

export interface Surface {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** Trays and dishes fill a rectangle rather than an ellipse. */
  rect?: boolean;
  /** Where falling things land / pouring starts above. */
  rimY: number;
}

export const SURFACE: Record<ContainerId, Surface> = {
  board: { cx: 320, cy: 300, rx: 190, ry: 50, rect: true, rimY: 300 },
  bowl: { cx: 320, cy: 254, rx: 120, ry: 30, rimY: 238 },
  pan: { cx: 296, cy: 296, rx: 138, ry: 46, rimY: 282 },
  pot: { cx: 320, cy: 231, rx: 108, ry: 26, rimY: 222 },
  tray: { cx: 320, cy: 300, rx: 196, ry: 46, rect: true, rimY: 300 },
  dish: { cx: 320, cy: 286, rx: 168, ry: 38, rect: true, rimY: 262 },
  muffin: { cx: 320, cy: 298, rx: 180, ry: 48, rect: true, rimY: 280 },
  plate: { cx: 320, cy: 296, rx: 132, ry: 44, rimY: 296 },
  jar: { cx: 320, cy: 220, rx: 62, ry: 17, rimY: 170 },
  mug: { cx: 312, cy: 231, rx: 72, ry: 18, rimY: 222 },
  blender: { cx: 320, cy: 190, rx: 66, ry: 17, rimY: 110 },
};

export function Backdrop({ warm = 0 }: { warm?: number }) {
  return (
    <g>
      <rect width={640} height={440} fill="#E3F0FF" />
      <circle cx={520} cy={84} r={132} fill="#CFE4FF" />
      <circle cx={520} cy={84} r={88} fill="#DCECFF" />
      <path d="M40 152L104 52L168 152Z" fill="#D2E6FF" />
      <rect x={196} y={64} width={74} height={74} rx={18} fill="#DDEBFF" transform="rotate(-10 233 101)" />
      <g fill="#BFD9FA">
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={330 + (i % 4) * 18} cy={36 + Math.floor(i / 4) * 18} r={2.4} />
        ))}
      </g>
      <path d="M0 206H640V440H0Z" fill="#F7FBFF" />
      <path d="M0 206H640V222H0Z" fill="#FFFFFF" />
      <path d="M0 222H640V440H0Z" fill="#EAF3FD" />
      <path d="M0 404H640V440H0Z" fill="#C9DDF5" />
      <path d="M0 404H640V411H0Z" fill="#B5CFEE" />
      {warm > 0 && <ellipse cx={320} cy={330} rx={260} ry={96} fill="#FFB36B" opacity={warm * 0.22} />}
    </g>
  );
}

export const Shadow = ({ cx = 320, cy, rx, ry = 16, o = 0.16 }: { cx?: number; cy: number; rx: number; ry?: number; o?: number }) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#14305E" opacity={o} />;

/** Gas-style hob under pans and pots. */
export function Hob({ cx, cy, on }: { cx: number; cy: number; on: number }) {
  return (
    <g>
      <rect x={cx - 210} y={cy - 30} width={420} height={92} rx={22} fill="#24395F" />
      <rect x={cx - 210} y={cy - 30} width={420} height={80} rx={22} fill="#31497A" />
      <ellipse cx={cx} cy={cy + 8} rx={132} ry={30} fill="#1D2F52" />
      <ellipse cx={cx} cy={cy + 8} rx={118} ry={25} fill="none" stroke="#FF8A3C" strokeWidth={7} opacity={0.25 + on * 0.75} />
      <ellipse cx={cx} cy={cy + 8} rx={86} ry={17} fill="none" stroke="#FFC15A" strokeWidth={5} opacity={on * 0.9} />
      {[-168, 168].map((dx) => (
        <g key={dx}>
          <circle cx={cx + dx} cy={cy + 30} r={11} fill="#DCE8F7" />
          <path d={`M${cx + dx} ${cy + 30}L${cx + dx + 6} ${cy + 22}`} stroke="#2F6FE4" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

export function ContainerBack({ id }: { id: ContainerId }) {
  switch (id) {
    case 'board':
      return (
        <g>
          <Shadow cy={386} rx={262} />
          <path d="M146 226H494C506 226 512 231 516 241L562 356C567 369 560 378 546 378H94C80 378 73 369 78 356L124 241C128 231 134 226 146 226Z" fill="#B9834A" />
          <path d="M146 220H494C506 220 512 225 516 235L562 346C567 359 560 366 546 366H94C80 366 73 359 78 346L124 235C128 225 134 220 146 220Z" fill="#EBC28D" />
          <path d="M120 262H528M106 300H540M92 336H554" stroke="#D9AA6E" strokeWidth={2.5} opacity={0.7} strokeLinecap="round" />
          <path d="M150 226H490" stroke="#F8DDB5" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={320} cy={238} rx={18} ry={6} fill="#B9834A" />
        </g>
      );
    case 'bowl':
      return (
        <g>
          <Shadow cy={372} rx={124} />
          <path d="M170 238C170 312 226 370 276 372H364C414 370 470 312 470 238Z" fill="#3B7BEA" />
          <path d="M388 366C432 352 468 300 470 238H420C420 300 410 344 388 366Z" fill="#1F55C0" opacity={0.65} />
          <path d="M190 262C200 310 232 346 262 358" stroke="#8DBBFF" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.75} />
          <ellipse cx={320} cy={238} rx={150} ry={50} fill="#FFFFFF" />
          <ellipse cx={320} cy={241} rx={139} ry={43} fill="#CFE2FA" />
          <path d="M184 247C198 278 252 290 320 290S442 278 456 247C458 262 420 300 320 300S182 262 184 247Z" fill="#E9F3FF" />
          <path d="M188 232C206 214 258 202 320 202" stroke="#AFCBF0" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'pan':
      return (
        <g>
          <path d="M448 286C500 276 548 268 590 264C606 263 608 282 594 286L456 306Z" fill="#2F6FE4" />
          <path d="M452 300L592 280C592 284 592 285 594 286L456 306Z" fill="#1F55C0" />
          <circle cx={586} cy={274} r={5} fill="#BFD9FA" />
          <path d="M128 290C128 334 208 360 296 360S464 334 464 290Z" fill="#1B2C4E" />
          <ellipse cx={296} cy={288} rx={168} ry={62} fill="#3B527F" />
          <ellipse cx={296} cy={290} rx={157} ry={55} fill="#22365F" />
          <ellipse cx={296} cy={296} rx={142} ry={47} fill="#2D4370" />
          <path d="M160 282C180 258 236 246 296 246" stroke="#6C86B8" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      );
    case 'pot':
      return (
        <g>
          <path d="M186 258H158C146 258 146 282 158 282H190M454 258H482C494 258 494 282 482 282H450" stroke="#2F6FE4" strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d="M192 222V336C192 356 248 372 320 372S448 356 448 336V222Z" fill="#B9CBE3" />
          <path d="M400 360C430 354 448 346 448 336V222H404Z" fill="#8FA7C7" />
          <path d="M214 248V340" stroke="#E8F0FA" strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={320} cy={222} rx={128} ry={42} fill="#E1EAF5" />
          <ellipse cx={320} cy={225} rx={118} ry={36} fill="#8DA4C4" />
        </g>
      );
    case 'tray':
      return (
        <g>
          <Shadow cy={384} rx={270} />
          <path d="M128 232H512L584 366C588 376 582 382 572 382H68C58 382 52 376 56 366Z" fill="#8FA7C7" />
          <path d="M128 226H512L582 358C586 366 580 372 570 372H70C60 372 54 366 58 358Z" fill="#C7D6E9" />
          <path d="M142 238H498L556 352H84Z" fill="#AFC2DB" />
          <path d="M150 242H490L540 346H100Z" fill="#F3E2C3" />
          <path d="M540 346L524 350 500 346 470 350 430 346 400 350 360 346 320 350 280 346 240 350 200 346 160 350 130 346 100 346Z" fill="#E2CDA6" />
        </g>
      );
    case 'dish':
      return (
        <g>
          <Shadow cy={376} rx={230} />
          <path d="M100 262H540L516 360C513 372 506 376 494 376H146C134 376 127 372 124 360Z" fill="#2F6FE4" />
          <path d="M470 376H494C506 376 513 372 516 360L540 262H500Z" fill="#1F55C0" opacity={0.7} />
          <path d="M92 258C74 258 74 276 92 276H108M548 258C566 258 566 276 548 276H532" stroke="#2F6FE4" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M150 234H490L544 256C552 266 546 272 536 272H104C94 272 88 266 96 256Z" fill="#FFFFFF" />
          <path d="M160 242H480L528 260C528 300 500 322 480 322H160C140 322 112 300 112 260Z" fill="#CFE2FA" />
        </g>
      );
    case 'muffin':
      return (
        <g>
          <Shadow cy={384} rx={266} />
          <path d="M130 238H510L580 366C584 376 578 382 568 382H72C62 382 56 376 60 366Z" fill="#8FA7C7" />
          <path d="M130 232H510L578 358C582 366 576 372 566 372H74C64 372 58 366 62 358Z" fill="#C7D6E9" />
          {MUFFIN_CUPS.map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={52} ry={23} fill="#8DA4C4" />
              <ellipse cx={x} cy={y! + 4} rx={46} ry={18} fill="#6F89AE" />
            </g>
          ))}
        </g>
      );
    case 'plate':
      return (
        <g>
          <Shadow cy={366} rx={176} />
          <ellipse cx={320} cy={306} rx={196} ry={74} fill="#BCD4F2" />
          <ellipse cx={320} cy={298} rx={196} ry={74} fill="#FFFFFF" />
          <ellipse cx={320} cy={298} rx={180} ry={66} fill="none" stroke="#4C8DF6" strokeWidth={5} opacity={0.75} />
          <ellipse cx={320} cy={300} rx={142} ry={50} fill="#EEF5FE" />
          <ellipse cx={320} cy={302} rx={138} ry={47} fill="#F8FBFF" />
        </g>
      );
    case 'jar':
      return (
        <g>
          <Shadow cy={378} rx={84} />
          <path d="M250 172V352C250 368 268 378 320 378S390 368 390 352V172Z" fill="#EAF4FF" opacity={0.9} />
          <ellipse cx={320} cy={172} rx={70} ry={20} fill="#DCEBFC" />
          <ellipse cx={320} cy={174} rx={62} ry={16} fill="#C5DCF6" />
        </g>
      );
    case 'mug':
      return (
        <g>
          <Shadow cy={372} rx={100} />
          <path d="M396 258C450 250 452 334 392 330" stroke="#2F6FE4" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M222 224L234 344C236 362 268 374 312 374S388 362 390 344L402 224Z" fill="#3B7BEA" />
          <path d="M366 366C382 360 389 354 390 344L402 224H372Z" fill="#1F55C0" opacity={0.6} />
          <path d="M246 250L254 336" stroke="#8DBBFF" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={312} cy={224} rx={90} ry={30} fill="#FFFFFF" />
          <ellipse cx={312} cy={227} rx={81} ry={25} fill="#CFE2FA" />
        </g>
      );
    case 'blender':
      return (
        <g>
          <Shadow cy={392} rx={110} />
          <path d="M238 110L256 292H384L402 110Z" fill="#E4F0FD" opacity={0.92} />
        </g>
      );
  }
}
export const MUFFIN_CUPS: [number, number][] = [[206, 268], [320, 268], [434, 268], [184, 330], [320, 330], [456, 330]];

/** Parts of the container that sit in front of its contents. */
export function ContainerFront({ id }: { id: ContainerId }) {
  if (id === 'bowl') return <path d="M170 238C170 265 237 288 320 288S470 265 470 238C470 271 403 296 320 296S170 271 170 238Z" fill="#FFFFFF" />;
  if (id === 'pot') return <path d="M192 222C192 245 249 264 320 264S448 245 448 222C448 251 391 272 320 272S192 251 192 222Z" fill="#E1EAF5" />;
  if (id === 'mug') return <path d="M222 224C222 241 262 254 312 254S402 241 402 224C402 247 362 262 312 262S222 247 222 224Z" fill="#FFFFFF" />;
  if (id === 'dish') return <path d="M96 256C88 266 94 272 104 272H536C546 272 552 266 544 256L540 300H100Z" fill="none" />;
  if (id === 'jar')
    return (
      <g>
        <path d="M250 172V352C250 368 268 378 320 378S390 368 390 352V172" fill="none" stroke="#9DBEE6" strokeWidth={5} />
        <path d="M266 196V340" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.75} />
        <path d="M250 172C250 183 281 192 320 192S390 183 390 172C390 187 359 198 320 198S250 187 250 172Z" fill="#fff" opacity={0.9} />
      </g>
    );
  if (id === 'blender')
    return (
      <g>
        <path d="M238 110L256 292H384L402 110" fill="none" stroke="#9DBEE6" strokeWidth={5} />
        <path d="M258 134L270 272" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.8} />
        {[170, 200, 230, 260].map((y) => (
          <path key={y} d={`M${372 - (y - 170) * 0.1} ${y}h14`} stroke="#6C9BD8" strokeWidth={3} />
        ))}
        <path d="M230 84H410C416 84 418 90 416 96L410 112H230L224 96C222 90 224 84 230 84Z" fill="#2F6FE4" />
        <rect x={296} y={68} width={48} height={18} rx={7} fill="#255DCC" />
        <path d="M252 290H388L412 372C416 386 408 394 396 394H244C232 394 224 386 228 372Z" fill="#2F6FE4" />
        <path d="M360 394H396C408 394 416 386 412 372L388 290H366Z" fill="#1F55C0" opacity={0.65} />
        <circle cx={320} cy={344} r={20} fill="#FFFFFF" />
        <circle cx={320} cy={344} r={11} fill="#22B8CF" />
      </g>
    );
  return null;
}

// ---------- Tools ----------

const along = (deg: number) => `rotate(${deg})`;

export function Tool({ id, x, y, tilt }: { id: ToolId; x: number; y: number; tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ToolArt id={id} tilt={tilt} />
    </g>
  );
}

function ToolArt({ id, tilt }: { id: ToolId; tilt?: number }) {
  switch (id) {
    case 'knife':
      // Seen along its length: the edge runs away from us across the food, the handle comes towards us.
      return (
        <g>
          <path d="M20 62L-16-52C-18-66-10-80 2-86L40 20Z" fill="#E9F0F8" />
          <path d="M20 62L-16-52C-17-58-15-64-12-69L28 44Z" fill="#B4C5DB" />
          <path d="M4-78L36 14" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
          <path d="M16 52L38 14L66 92C72 110 70 128 60 134 50 138 42 128 38 116Z" fill="#2F6FE4" />
          <path d="M16 52L24 38L56 134C48 134 42 126 38 116Z" fill="#1F55C0" />
          <circle cx={46} cy={74} r={3.5} fill="#DCE8F7" />
          <circle cx={54} cy={100} r={3.5} fill="#DCE8F7" />
        </g>
      );
    case 'fork':
      return (
        <g transform={along(tilt ?? 30)}>
          {[-13, -4.5, 4.5, 13].map((x) => (
            <path key={x} d={`M${x} 0V-40`} stroke="#A9BCD6" strokeWidth={5.5} strokeLinecap="round" />
          ))}
          <path d="M-16-36C-16-62 16-62 16-36Z" fill="#C3D2E6" />
          <path d="M-5-52H5L7-120H-7Z" fill="#C3D2E6" />
          <rect x={-9} y={-206} width={18} height={92} rx={9} fill="#2F6FE4" />
          <path d="M-3-200V-122" stroke="#7FB0FA" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'spoon':
      return (
        <g transform={along(tilt ?? 28)}>
          <path d="M0 4C-18 4-24-16-20-32C-17-46-8-52 0-52S17-46 20-32C24-16 18 4 0 4Z" fill="#D39B5C" />
          <path d="M0-2C-12-2-16-16-14-28C-11-40-6-44 0-44S11-40 14-28C16-16 12-2 0-2Z" fill="#BC8245" />
          <path d="M-6-48L-5-210C-5-218 5-218 5-210L6-48Z" fill="#D9A667" />
          <path d="M-2-56V-206" stroke="#F0CB9B" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case 'whisk':
      return (
        <g transform={along(tilt ?? 24)}>
          {[30, 20, 8].map((w, i) => (
            <path key={w} d={`M0-96C${-w * 1.3}-70 ${-w * 1.2} 4 0 4S${w * 1.2} -70 0-96`} fill="none" stroke={i === 1 ? '#8EA6C6' : '#AFC2DB'} strokeWidth={4} />
          ))}
          <path d="M0-96C39-70 36 4 0 4C-36 4-39-70 0-96" fill="none" stroke="#8EA6C6" strokeWidth={4} />
          <path d="M0-96V2" stroke="#AFC2DB" strokeWidth={4} />
          <rect x={-9} y={-112} width={18} height={22} rx={5} fill="#8EA6C6" />
          <rect x={-10} y={-206} width={20} height={98} rx={10} fill="#2F6FE4" />
          <path d="M-3-198V-118" stroke="#7FB0FA" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'spatula':
      return (
        <g transform={along(tilt ?? 52)}>
          <path d="M-30 0L-34-52C-34-60-28-62-22-62H22C28-62 34-60 34-52L30 0C29 6-29 6-30 0Z" fill="#33538C" />
          {[-16, 0, 16].map((x) => (
            <rect key={x} x={x - 3.5} y={-48} width={7} height={36} rx={3.5} fill="#B7CCEA" />
          ))}
          <path d="M-5-60L-6-120H6L5-60Z" fill="#A9BCD6" />
          <rect x={-10} y={-214} width={20} height={98} rx={10} fill="#2F6FE4" />
          <path d="M-3-206V-124" stroke="#7FB0FA" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'butter-knife':
      return (
        <g transform={along(tilt ?? 58)}>
          <path d="M-9 2C-13-10-13-70-9-92H9C11-70 12-14 6 0C3 8-6 8-9 2Z" fill="#DCE6F2" />
          <path d="M4 0C10-14 10-70 8-92H3C5-70 6-14 0 2Z" fill="#AFC2DB" />
          <rect x={-9} y={-176} width={18} height={88} rx={9} fill="#2F6FE4" />
          <path d="M-3-168V-98" stroke="#7FB0FA" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'grater':
      return (
        <g>
          <path d="M-46-162H46L64 0H-64Z" fill="#C7D6E9" />
          <path d="M26-162H46L64 0H36Z" fill="#9FB4D0" />
          <path d="M-34-162C-34-196 34-196 34-162" fill="none" stroke="#2F6FE4" strokeWidth={13} strokeLinecap="round" />
          {Array.from({ length: 7 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => <path key={`${r}-${c}`} d={`M${-34 + c * 18 + (r % 2) * 5} ${-140 + r * 20}q6 8 12 0`} stroke="#5F7CA6" strokeWidth={4} fill="#EAF1FA" strokeLinecap="round" />),
          )}
          <rect x={-66} y={-8} width={132} height={11} rx={5} fill="#2F6FE4" />
        </g>
      );
    case 'measuring-cup':
      return (
        <g>
          <path d="M-34-40H34L28 10C27 18 22 20 16 20H-16C-22 20-27 18-28 10Z" fill="#DCEBFC" stroke="#9DBEE6" strokeWidth={4} />
          <path d="M34-30H76" stroke="#2F6FE4" strokeWidth={11} strokeLinecap="round" />
        </g>
      );
    case 'measuring-spoon':
      return (
        <g>
          <ellipse cx={0} cy={-6} rx={17} ry={9} fill="#C3D2E6" />
          <path d="M14-10L84-34" stroke="#2F6FE4" strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case 'colander':
      return (
        <g>
          <path d="M-118-6H-144M118-6H144" stroke="#2F6FE4" strokeWidth={13} strokeLinecap="round" />
          <path d="M-122-14C-118 52-70 84 0 84S118 52 122-14Z" fill="#C7D6E9" />
          <path d="M60 76C94 64 118 36 122-14H88C88 30 80 58 60 76Z" fill="#9FB4D0" />
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={-84 + (i % 8) * 24 + Math.floor(i / 8) * 12} cy={18 + Math.floor(i / 8) * 20} r={4} fill="#6F89AE" />
          ))}
          <ellipse cx={0} cy={-14} rx={122} ry={36} fill="#E6EEF8" />
          <ellipse cx={0} cy={-12} rx={112} ry={30} fill="#9FB4D0" />
        </g>
      );
  }
}

/** The little bowl that prepped food is tipped from. Origin: its spout (left rim). */
export function PrepBowl({ x, y, tilt, children }: { x: number; y: number; tilt: number; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${-tilt})`}>
      <path d="M0 0C4 40 28 58 52 58S100 40 104 0Z" fill="#22B8CF" />
      <path d="M70 55C92 46 102 26 104 0H84C84 24 80 44 70 55Z" fill="#0E8CA3" opacity={0.7} />
      <ellipse cx={52} cy={0} rx={52} ry={15} fill="#FFFFFF" />
      <ellipse cx={52} cy={1} rx={46} ry={11.5} fill="#C9EEF4" />
      {children}
    </g>
  );
}

export function Steam({ cx, y, t, o = 1 }: { cx: number; y: number; t: number; o?: number }) {
  return (
    <g fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round">
      {[-54, 0, 54].map((dx, i) => {
        const k = (t * 2 + i / 3) % 1;
        return <path key={dx} d={`M${cx + dx} ${y - k * 46}q-12-16 0-30t0-30`} opacity={o * 0.85 * Math.sin(k * Math.PI)} />;
      })}
    </g>
  );
}
