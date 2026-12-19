import { find } from '../lib/dom';

const WIDE_FROM = 600;
const WIDE_LINE = 0.6;
const TALL_LINE = 0.42;

const tones = [
  ['#ffffff', '#12366d'],
  ['#a9caf7', '#0c2145'],
  ['#3a74c8', '#ffffff'],
  ['#12366d', '#cfe0f8'],
];

const lines = [
  'const user = await getUser(id)',
  'if (!user) return null',
  'export function Button({ label })',
  'return <button>{label}</button>',
  'const [open, setOpen] = useState(false)',
  'expect(total).toBe(3)',
  'type Props = { label: string }',
  'await db.insert(users).values(data)',
  'const schema = z.object({ email })',
  "app.get('/health', handler)",
  'useEffect(() => subscribe(id), [id])',
  "test('adds points', async () => {",
  'rows.map((row) => row.id)',
].map((line) => line.split(' '));

const file = `export function Team({ id }) {
  const { data } = useTeam(id)
  if (!data) return <Spinner />
  return (
    <ul>
      {data.map((user) => (
        <User key={user.id} {...user} />
      ))}
    </ul>
  )
}

test('shows everyone', async () => {
  render(<Team id="web" />)
  const list = await findList()
  expect(list).toHaveLength(3)
})
`
  .split('\n')
  .map((line) => ({ indent: line.search(/\S|$/) / 2, words: line.trim().split(' ') }));

interface Piece {
  word: string;
  x: number;
  width: number;
  tone: string[];
  dx: number;
  dy: number;
  spin: number;
}

interface Row {
  y: number;
  length: number;
  pieces: Piece[];
}

interface State {
  width: number;
  height: number;
  fontSize: number;
  rows: Row[];
  time: number;
  last: number;
  frame: number;
  visible: boolean;
  paused: boolean;
}

interface Placement {
  start: number;
  padding: number;
  gap: number;
  random: () => number;
}

interface Look {
  x: number;
  y: number;
  turn: number;
  scale: number;
  opacity: number;
}

const stage = find('.stream', HTMLElement);
const canvas = find('canvas', HTMLCanvasElement, stage);
const pause = find('button', HTMLButtonElement, stage);
const context = canvas.getContext('2d');
if (!context) throw new Error('Canvas is not supported');

const calm = matchMedia('(prefers-reduced-motion: reduce)');

const state: State = {
  width: 0,
  height: 0,
  fontSize: 14,
  rows: [],
  time: 0,
  last: 0,
  frame: 0,
  visible: true,
  paused: false,
};

const createRandom = () => {
  const generator = { seed: 1 };
  return () => {
    const value = Math.sin(generator.seed * 127.1) * 43758.5453;
    generator.seed += 1;
    return value - Math.floor(value);
  };
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const ease = (value: number) => {
  const part = clamp(value, 0, 1);
  return part * part * (3 - 2 * part);
};

const setFont = (size: number) => {
  state.fontSize = size;
  context.font = `500 ${size}px ui-monospace, Menlo, monospace`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
};

const place = (words: string[], { start, padding, gap, random }: Placement) =>
  words.filter(Boolean).reduce<{ pieces: Piece[]; end: number }>(
    ({ pieces, end }, word) => {
      const piece = {
        word,
        x: end,
        width: context.measureText(word).width + padding,
        tone: tones[Math.floor(random() * tones.length)],
        dx: random() - 0.5,
        dy: random() - 0.5,
        spin: random() - 0.5,
      };
      return { pieces: [...pieces, piece], end: end + piece.width + gap };
    },
    { pieces: [], end: start },
  );

const paint = (piece: Piece, { x, y, turn, scale, opacity }: Look) => {
  const height = state.fontSize + 10;
  const [background, color] = piece.tone;
  context.save();
  context.translate(x, y);
  context.rotate(turn);
  context.scale(scale, scale);
  context.globalAlpha = opacity;
  context.fillStyle = background;
  context.beginPath();
  context.roundRect(-piece.width / 2, -height / 2, piece.width, height, 8);
  context.fill();
  context.fillStyle = color;
  context.fillText(piece.word, 0, 1);
  context.restore();
};

const layoutWide = () => {
  const random = createRandom();

  const fill = (x: number, line: number): { pieces: Piece[]; length: number } => {
    if (x >= state.width + 420) return { pieces: [], length: x };
    const start = x + Math.floor(random() * 3) * 24;
    const { pieces, end } = place(lines[line % lines.length], {
      start,
      padding: 18,
      gap: 6,
      random,
    });
    const rest = fill(end + 70 + random() * 80, line + 1);
    return { pieces: [...pieces, ...rest.pieces], length: rest.length };
  };

  setFont(14);
  state.rows = Array.from({ length: Math.ceil((state.height - 20) / 36) }, (_, index) => ({
    y: 34 + index * 36,
    ...fill(0, index * 5),
  }));
};

const drawWide = () => {
  const { width, time } = state;
  const line = width * WIDE_LINE;
  for (const row of state.rows) {
    for (const piece of row.pieces) {
      const middle = ((piece.x + time) % row.length) - 260 + piece.width / 2;
      const loose = ease((line - 20 - middle) / (line * 0.85));
      const turn = piece.spin * 2.6 * loose;
      const top = (Math.abs(Math.sin(turn)) * piece.width) / 2 + 16;
      const y = row.y + (piece.dy * 230 + Math.sin(time / 55 + piece.spin * 9) * 10) * loose;
      const near = Math.max(0, 1 - Math.abs(middle - line) / 55);
      paint(piece, {
        x: middle + piece.dx * 160 * loose,
        y: y < top ? 2 * top - y : y,
        turn,
        scale: 1 + 0.14 * near,
        opacity: 1 - 0.6 * loose,
      });
    }
  }
};

const layoutTall = () => {
  const start = 16;

  const build = (size: number) => {
    const random = createRandom();
    setFont(size);
    return file.map(({ indent, words }) =>
      place(words, { start: start + indent * 11, padding: 9, gap: 3, random }),
    );
  };
  const fits = (size: number) =>
    Math.max(...build(size).map(({ end }) => end)) <= state.width - start;

  const size = Array.from({ length: 10 }, (_, index) => 13 - index / 2).find(fits) ?? 8;
  const rowHeight = size + 13;
  state.rows = build(size).map(({ pieces }, index) => ({
    y: index * rowHeight,
    length: file.length * rowHeight,
    pieces,
  }));
};

const drawTall = () => {
  const { width, height, time, rows } = state;
  const line = height * TALL_LINE;
  const { length } = rows[0];
  const copies = Math.ceil((height + 120) / length) + 1;
  for (const copy of Array(copies).keys()) {
    for (const row of rows) {
      const y = ((row.y + copy * length + time * 0.55) % (copies * length)) - 60;
      if (y > height + 20) continue;
      const loose = ease((line - 14 - y) / Math.max(line * 0.8, 60));
      const near = Math.max(0, 1 - Math.abs(y - line) / 26);
      for (const piece of row.pieces) {
        const turn = piece.spin * 2.4 * loose;
        const half = (Math.abs(Math.cos(turn)) * piece.width) / 2 + 6;
        const middle = piece.x + piece.width / 2;
        const drift = piece.dx * width * 0.9 + Math.sin(time / 50 + piece.spin * 9) * 8;
        const x = middle + drift * loose;
        paint(piece, {
          x: x + (clamp(x, half, width - half) - x) * loose,
          y: y + piece.dy * 70 * loose,
          turn,
          scale: 1 + 0.1 * near,
          opacity: 1 - 0.55 * loose,
        });
      }
    }
  }
};

const draw = () => {
  context.clearRect(0, 0, state.width, state.height);
  if (state.width < WIDE_FROM) drawTall();
  else drawWide();
};

const step = (now: number) => {
  state.time += clamp(now - state.last, 0, 50) * 0.045;
  state.last = now;
  draw();
  state.frame = requestAnimationFrame(step);
};

const update = () => {
  cancelAnimationFrame(state.frame);
  if (state.paused || !state.visible || calm.matches) return;
  state.last = performance.now();
  state.frame = requestAnimationFrame(step);
};

new ResizeObserver(() => {
  const density = Math.min(devicePixelRatio, 2);
  state.width = canvas.clientWidth;
  state.height = canvas.clientHeight;
  canvas.width = state.width * density;
  canvas.height = state.height * density;
  context.scale(density, density);
  if (state.width < WIDE_FROM) layoutTall();
  else layoutWide();
  draw();
}).observe(canvas);

new IntersectionObserver(([entry]) => {
  state.visible = entry.isIntersecting;
  update();
}).observe(canvas);

calm.addEventListener('change', update);

pause.addEventListener('click', () => {
  state.paused = !state.paused;
  pause.setAttribute('aria-pressed', String(state.paused));
  update();
});
