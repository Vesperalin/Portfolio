import { find } from '../lib/dom';
import { noise } from '../lib/noise';

const WIDE_FROM = 600;
const SPEED = 0.045;
const LONGEST_FRAME = 50;

const wide = {
  line: 0.6,
  font: 14,
  firstRow: 34,
  rowHeight: 36,
  before: 260,
  after: 420,
  padding: 18,
  gap: 6,
  indent: 24,
};

const tall = {
  line: 0.42,
  font: 13,
  smallestFont: 8,
  rowSpace: 13,
  margin: 16,
  before: 60,
  after: 20,
  padding: 9,
  gap: 3,
  indent: 11,
};

type NonEmpty<T> = [T, ...T[]];

interface Tone {
  background: string;
  color: string;
}

interface Palette {
  raw: Tone;
  tones: NonEmpty<Tone>;
}

const palettes = {
  light: {
    raw: { background: '#f4f8fe', color: '#7d8aa0' },
    tones: [
      { background: '#ffffff', color: '#12284f' },
      { background: '#b9d2f8', color: '#0c1524' },
      { background: '#12284f', color: '#ffffff' },
      { background: '#ffffff', color: '#12284f' },
      { background: '#1c5bd8', color: '#ffffff' },
      { background: '#b9d2f8', color: '#0c1524' },
    ],
  },
  dark: {
    raw: { background: '#1d2c4a', color: '#8593ad' },
    tones: [
      { background: '#ffffff', color: '#12284f' },
      { background: '#33476b', color: '#ffffff' },
      { background: '#8ab6ff', color: '#0c1524' },
      { background: '#33476b', color: '#ffffff' },
      { background: '#1c5bd8', color: '#ffffff' },
      { background: '#263756', color: '#ffffff' },
    ],
  },
} satisfies Record<string, Palette>;

const lines: NonEmpty<string> = [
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
];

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
  tone: number;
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
  done: number;
}

const root = document.documentElement;
const stage = find('.stream', HTMLElement);
const canvas = find('canvas', HTMLCanvasElement, stage);
const pause = find('button', HTMLButtonElement, stage);
const context = canvas.getContext('2d');
if (!context) throw new Error('Canvas is not supported');

const calm = matchMedia('(prefers-reduced-motion: reduce)');

const state: State = {
  width: 0,
  height: 0,
  fontSize: wide.font,
  rows: [],
  time: 0,
  last: 0,
  frame: 0,
  visible: true,
  paused: false,
};

const pick = <T>(items: NonEmpty<T>, index: number) => items[index % items.length] ?? items[0];

const createRandom = () => {
  const generator = { seed: 1 };
  return () => {
    const value = noise(generator.seed * 127.1);
    generator.seed += 1;
    return value;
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
        tone: random(),
        dx: random() - 0.5,
        dy: random() - 0.5,
        spin: random() - 0.5,
      };
      return { pieces: [...pieces, piece], end: end + piece.width + gap };
    },
    { pieces: [], end: start },
  );

const paint = (piece: Piece, { x, y, turn, scale, opacity, done }: Look, palette: Palette) => {
  const { raw, tones } = palette;
  const height = state.fontSize + 10;
  const fill = ({ background, color }: Tone) => {
    context.fillStyle = background;
    context.fill();
    context.fillStyle = color;
    context.fillText(piece.word, 0, 1);
  };

  context.save();
  context.translate(x, y);
  context.rotate(turn);
  context.scale(scale, scale);
  context.globalAlpha = opacity;
  context.beginPath();
  context.roundRect(-piece.width / 2, -height / 2, piece.width, height, 8);
  fill(raw);
  if (done > 0) {
    context.globalAlpha = done;
    fill(pick(tones, Math.floor(piece.tone * tones.length)));
  }
  context.restore();
};

const layoutWide = () => {
  const random = createRandom();

  const fill = (x: number, line: number): { pieces: Piece[]; length: number } => {
    if (x >= state.width + wide.after) return { pieces: [], length: x };
    const start = x + Math.floor(random() * 3) * wide.indent;
    const { pieces, end } = place(pick(lines, line).split(' '), { ...wide, start, random });
    const rest = fill(end + 70 + random() * 80, line + 1);
    return { pieces: [...pieces, ...rest.pieces], length: rest.length };
  };

  setFont(wide.font);
  const count = Math.ceil((state.height - 20) / wide.rowHeight);
  state.rows = Array.from({ length: count }, (_, index) => ({
    y: wide.firstRow + index * wide.rowHeight,
    ...fill(0, index * 5),
  }));
};

const lookWide = (piece: Piece, row: Row): Look => {
  const line = state.width * wide.line;
  const middle = ((piece.x + state.time) % row.length) - wide.before + piece.width / 2;
  const loose = ease((line - 20 - middle) / (line * 0.85));
  const near = Math.max(0, 1 - Math.abs(middle - line) / 55);
  const turn = piece.spin * 2.6 * loose;
  const top = (Math.abs(Math.sin(turn)) * piece.width) / 2 + 16;
  const float = Math.sin(state.time / 55 + piece.spin * 9) * 10;
  const y = row.y + (piece.dy * 230 + float) * loose;
  return {
    x: middle + piece.dx * 160 * loose,
    y: y < top ? 2 * top - y : y,
    turn,
    scale: 1 + 0.14 * near,
    opacity: 1 - 0.3 * loose,
    done: ease((middle - line + 25) / 50),
  };
};

const drawWide = (palette: Palette) => {
  for (const row of state.rows) {
    for (const piece of row.pieces) paint(piece, lookWide(piece, row), palette);
  }
};

const layoutTall = () => {
  const build = (size: number) => {
    const random = createRandom();
    setFont(size);
    return file.map(({ indent, words }) =>
      place(words, { ...tall, start: tall.margin + indent * tall.indent, random }),
    );
  };
  const fits = (size: number) =>
    Math.max(...build(size).map(({ end }) => end)) <= state.width - tall.margin;

  const steps = (tall.font - tall.smallestFont) * 2;
  const sizes = Array.from({ length: steps }, (_, index) => tall.font - index / 2);
  const size = sizes.find(fits) ?? tall.smallestFont;
  const rowHeight = size + tall.rowSpace;
  state.rows = build(size).map(({ pieces }, index) => ({
    y: index * rowHeight,
    length: file.length * rowHeight,
    pieces,
  }));
};

const lookTall = (piece: Piece, y: number): Look => {
  const { width, height, time } = state;
  const line = height * tall.line;
  const loose = ease((line - 14 - y) / Math.max(line * 0.8, 60));
  const near = Math.max(0, 1 - Math.abs(y - line) / 26);
  const turn = piece.spin * 2.4 * loose;
  const half = (Math.abs(Math.cos(turn)) * piece.width) / 2 + 6;
  const float = Math.sin(time / 50 + piece.spin * 9) * 8;
  const x = piece.x + piece.width / 2 + (piece.dx * width * 0.9 + float) * loose;
  return {
    x: x + (clamp(x, half, width - half) - x) * loose,
    y: y + piece.dy * 70 * loose,
    turn,
    scale: 1 + 0.1 * near,
    opacity: 1 - 0.3 * loose,
    done: ease((y - line + 12) / 24),
  };
};

const drawTall = (palette: Palette) => {
  const length = state.rows[0]?.length ?? 1;
  const copies = Math.ceil((state.height + 120) / length) + 1;
  for (const copy of Array(copies).keys()) {
    for (const row of state.rows) {
      const travelled = row.y + copy * length + state.time * 0.55;
      const y = (travelled % (copies * length)) - tall.before;
      if (y > state.height + tall.after) continue;
      for (const piece of row.pieces) paint(piece, lookTall(piece, y), palette);
    }
  }
};

const draw = () => {
  const palette = palettes[root.dataset.theme === 'dark' ? 'dark' : 'light'];
  context.clearRect(0, 0, state.width, state.height);
  if (state.width < WIDE_FROM) drawTall(palette);
  else drawWide(palette);
};

const step = (now: number) => {
  state.time += clamp(now - state.last, 0, LONGEST_FRAME) * SPEED;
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

const findSystemFont = () => {
  setFont(wide.font);
  context.measureText('a');
};

findSystemFont();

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

new IntersectionObserver((entries) => {
  state.visible = entries.at(-1)?.isIntersecting ?? true;
  update();
}).observe(canvas);

new MutationObserver(draw).observe(root, { attributeFilter: ['data-theme'] });

calm.addEventListener('change', update);

pause.addEventListener('click', () => {
  state.paused = !state.paused;
  pause.setAttribute('aria-pressed', String(state.paused));
  update();
});
