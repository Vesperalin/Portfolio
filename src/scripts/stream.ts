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

const stage = document.querySelector('.stream')!;
const canvas = stage.querySelector('canvas')!;
const pause = stage.querySelector('button')!;
const context = canvas.getContext('2d')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let width = 0;
let height = 0;
let fontSize = 14;
let rows: Row[] = [];
let time = 0;
let last = 0;
let frame = 0;
let visible = true;
let paused = false;
let seed = 1;

const random = () => {
  const value = Math.sin(seed++ * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const ease = (value: number) => {
  const part = clamp(value, 0, 1);
  return part * part * (3 - 2 * part);
};

const setFont = (size: number) => {
  fontSize = size;
  context.font = `500 ${size}px ui-monospace, Menlo, monospace`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
};

const place = (words: string[], start: number, padding: number, gap: number) => {
  let x = start;
  const pieces = words.filter(Boolean).map((word): Piece => {
    const piece = {
      word,
      x,
      width: context.measureText(word).width + padding,
      tone: tones[Math.floor(random() * tones.length)],
      dx: random() - 0.5,
      dy: random() - 0.5,
      spin: random() - 0.5,
    };
    x += piece.width + gap;
    return piece;
  });
  return { pieces, end: x };
};

const paint = (
  piece: Piece,
  x: number,
  y: number,
  turn: number,
  scale: number,
  opacity: number,
) => {
  const tall = fontSize + 10;
  context.save();
  context.translate(x, y);
  context.rotate(turn);
  context.scale(scale, scale);
  context.globalAlpha = opacity;
  context.fillStyle = piece.tone[0];
  context.beginPath();
  context.roundRect(-piece.width / 2, -tall / 2, piece.width, tall, 8);
  context.fill();
  context.fillStyle = piece.tone[1];
  context.fillText(piece.word, 0, 1);
  context.restore();
};

const layoutWide = () => {
  setFont(14);
  rows = Array.from({ length: Math.ceil((height - 20) / 36) }, (_, index) => {
    const pieces: Piece[] = [];
    let x = 0;
    let line = index * 5;
    while (x < width + 420) {
      const placed = place(lines[line++ % lines.length], x + Math.floor(random() * 3) * 24, 18, 6);
      pieces.push(...placed.pieces);
      x = placed.end + 70 + random() * 80;
    }
    return { y: 34 + index * 36, length: x, pieces };
  });
};

const drawWide = () => {
  const line = width * WIDE_LINE;
  for (const row of rows) {
    for (const piece of row.pieces) {
      const middle = ((piece.x + time) % row.length) - 260 + piece.width / 2;
      const loose = ease((line - 20 - middle) / (line * 0.85));
      const turn = piece.spin * 2.6 * loose;
      const top = (Math.abs(Math.sin(turn)) * piece.width) / 2 + 16;
      const y = row.y + (piece.dy * 230 + Math.sin(time / 55 + piece.spin * 9) * 10) * loose;
      const near = Math.max(0, 1 - Math.abs(middle - line) / 55);
      paint(
        piece,
        middle + piece.dx * 160 * loose,
        y < top ? 2 * top - y : y,
        turn,
        1 + 0.14 * near,
        1 - 0.6 * loose,
      );
    }
  }
};

const layoutTall = () => {
  const start = 16;
  const build = (size: number) => {
    seed = 1;
    setFont(size);
    return file.map(({ indent, words }) => place(words, start + indent * 11, 9, 3));
  };
  let size = 13;
  let placed = build(size);
  while (size > 8 && Math.max(...placed.map(({ end }) => end)) > width - start) {
    size -= 0.5;
    placed = build(size);
  }
  const length = file.length * (size + 13);
  rows = placed.map(({ pieces }, index) => ({ y: index * (size + 13), length, pieces }));
};

const drawTall = () => {
  const line = height * TALL_LINE;
  const { length } = rows[0];
  const copies = Math.ceil((height + 120) / length) + 1;
  for (let copy = 0; copy < copies; copy++) {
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
        paint(
          piece,
          x + (clamp(x, half, width - half) - x) * loose,
          y + piece.dy * 70 * loose,
          turn,
          1 + 0.1 * near,
          1 - 0.55 * loose,
        );
      }
    }
  }
};

const draw = () => {
  context.clearRect(0, 0, width, height);
  if (width < WIDE_FROM) drawTall();
  else drawWide();
};

const step = (now: number) => {
  time += clamp(now - last, 0, 50) * 0.045;
  last = now;
  draw();
  frame = requestAnimationFrame(step);
};

const update = () => {
  cancelAnimationFrame(frame);
  if (paused || !visible || calm.matches) return;
  last = performance.now();
  frame = requestAnimationFrame(step);
};

new ResizeObserver(() => {
  const density = Math.min(devicePixelRatio, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * density;
  canvas.height = height * density;
  context.scale(density, density);
  seed = 1;
  if (width < WIDE_FROM) layoutTall();
  else layoutWide();
  draw();
}).observe(canvas);

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(canvas);

calm.addEventListener('change', update);

pause.addEventListener('click', () => {
  paused = !paused;
  pause.setAttribute('aria-pressed', String(paused));
  update();
});
