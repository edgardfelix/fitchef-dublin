import { useEffect, useMemo, useRef, useState } from 'react';
import styled, { createGlobalStyle, keyframes } from 'styled-components';
import {
  logo, hero, chef, churrasco, salmao, espaguete, picadinho, carne_panela,
  frango_legumes, producao, sacolas, cozinha, frigideira, marmitas,
} from './data/media';
import { addItem, changeQty, cartCount, knownTotal, buildOrderMessage, type CartItem } from './cart';

const WHATSAPP = '353873973838';
const waLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

type Dish = {
  id: string; name: string; desc: string; cat: string; img: string; tag?: string; price?: number;
};

const DISHES: Dish[] = [
  { id: 'churrasco', name: 'Churrasco brasileiro', cat: 'Clássicos', img: churrasco, tag: 'Especial do chef',
    desc: 'Carne macia, coração de galinha e linguiça toscana, com farofa e vinagrete. Marmita completa e cheia de sabor.' },
  { id: 'feijoada', name: 'Feijoada completa', cat: 'Clássicos', img: picadinho, tag: 'Sabor do Brasil',
    desc: 'Feijoada com arroz, couve refogada e aquela farofa que não pode faltar. Comida de verdade, do jeito que a gente gosta.' },
  { id: 'salmao', name: 'Salmão grelhado', cat: 'Leves', img: salmao, tag: 'High protein',
    desc: 'Salmão grelhado com molho cremoso de espinafre, servido com arroz soltinho. Leve, nutritivo e cheio de sabor.' },
  { id: 'frango', name: 'Frango grelhado com purê', cat: 'Leves', img: frango_legumes, tag: 'Equilibrado',
    desc: 'Frango grelhado, purê cremoso e vegetais fresquinhos. Sabor, equilíbrio e praticidade em uma só refeição.' },
  { id: 'espaguete', name: 'Espaguete à bolonhesa', cat: 'Massas', img: espaguete,
    desc: 'Massa al dente com molho bolonhesa preparado lentamente. Sabor de comida caseira, pronto em poucos minutos.' },
  { id: 'carne-panela', name: 'Carne de panela', cat: 'Clássicos', img: carne_panela,
    desc: 'Carne de panela cozida no ponto certo, macia e suculenta, com tempero caseiro que abraça.' },
  { id: 'picadinho', name: 'Picadinho de carne', cat: 'Clássicos', img: producao,
    desc: 'Picadinho de carne com legumes, acompanhado de arroz branco e feijão. Um dos clássicos da semana.' },
  { id: 'penne', name: 'Penne com almôndegas', cat: 'Massas', img: frigideira,
    desc: 'Almôndegas caseiras suculentas, molho de tomate saboroso e penne no ponto. Praticidade e muito sabor na rotina.' },
];

const CATS = ['Todos', 'Clássicos', 'Leves', 'Massas'];

const Global = createGlobalStyle`
  * { margin:0; padding:0; box-sizing:border-box; }
  html { scroll-behavior:smooth; }
  body { font-family:'Segoe UI', system-ui, -apple-system, sans-serif; background:#07130d; color:#f4f7f2; overflow-x:hidden; }
  img { display:block; max-width:100%; }
  a { color:inherit; text-decoration:none; }
  button { font-family:inherit; cursor:pointer; }
  ::selection { background:#f5c518; color:#0b3d2e; }
`;

const fadeUp = keyframes`from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}`;
const breathe = keyframes`0%,100%{transform:scale(1)}50%{transform:scale(1.06)}`;
const breatheMirror = keyframes`0%,100%{transform:scale(1.06)}50%{transform:scale(1)}`;
const shineMove = keyframes`0%{transform:translateX(-130%) skewX(-18deg)}100%{transform:translateX(240%) skewX(-18deg)}`;
const marqueeMove = keyframes`from{transform:translateX(0)}to{transform:translateX(-50%)}`;
const floaty = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}`;
const loadBar = keyframes`from{width:0}to{width:100%}`;

const Loader = styled.div<{ $gone: boolean }>`
  position:fixed; inset:0; z-index:200; background:#07130d; display:flex; flex-direction:column;
  align-items:center; justify-content:center; gap:22px;
  opacity:${(p) => (p.$gone ? 0 : 1)}; pointer-events:${(p) => (p.$gone ? 'none' : 'auto')};
  transition:opacity .7s ease;
  img { width:min(280px,70vw); border-radius:18px; animation:${fadeUp} .8s ease both; }
  .bar { width:min(280px,70vw); height:5px; border-radius:99px; background:rgba(255,255,255,.12); overflow:hidden; }
  .bar i { display:block; height:100%; background:linear-gradient(90deg,#22c55e,#f5c518); animation:${loadBar} 1s ease both; }
  p { color:#b9cec0; letter-spacing:.14em; font-size:.78rem; text-transform:uppercase; }
`;

const Header = styled.header`
  position:fixed; top:0; left:0; right:0; z-index:100;
  backdrop-filter:blur(14px); background:rgba(7,19,13,.72); border-bottom:1px solid rgba(255,255,255,.08);
  .wrap { max-width:1180px; margin:0 auto; padding:10px 18px; display:flex; align-items:center; gap:18px; }
  .brand { display:flex; align-items:center; gap:12px; }
  .brand img { height:44px; width:auto; border-radius:10px; background:#fff; padding:2px 8px; }
  .brand b { font-size:1.05rem; letter-spacing:.02em; }
  .brand small { display:block; color:#9fc3ab; font-size:.72rem; letter-spacing:.12em; text-transform:uppercase; }
  nav { margin-left:auto; display:flex; gap:22px; font-size:.92rem; color:#d8e6dc; }
  nav a:hover { color:#f5c518; }
  @media (max-width:760px){ nav{display:none;} }
`;

const Btn = styled.a<{ $gold?: boolean }>`
  display:inline-flex; align-items:center; gap:9px; padding:14px 24px; border-radius:14px; font-weight:700;
  background:${(p) => (p.$gold ? 'linear-gradient(135deg,#f5c518,#eab308)' : 'linear-gradient(135deg,#22c55e,#15803d)')};
  color:${(p) => (p.$gold ? '#173b12' : '#fff')};
  box-shadow:0 14px 34px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.35);
  transition:transform .25s ease, box-shadow .25s ease;
  &:hover { transform:translateY(-3px); }
`;

const Hero = styled.section`
  position:relative; min-height:100svh; display:flex; align-items:flex-end; overflow:hidden;
  .bg { position:absolute; inset:-12% 0; will-change:transform; }
  .bg img { width:100%; height:100%; object-fit:cover; object-position:center 30%; }
  .shade { position:absolute; inset:0; background:linear-gradient(180deg,rgba(7,19,13,.55) 0%,rgba(7,19,13,.25) 38%,rgba(7,19,13,.94) 88%); }
  .glow { position:absolute; width:560px; height:560px; border-radius:50%; filter:blur(120px); opacity:.5; }
  .glow.g1 { background:#16a34a; top:-160px; left:-140px; }
  .glow.g2 { background:#f5c518; bottom:-220px; right:-160px; opacity:.32; }
  .content { position:relative; z-index:2; max-width:1180px; margin:0 auto; width:100%; padding:130px 18px 54px; text-align:center; }
  .badge { display:inline-flex; gap:8px; align-items:center; padding:8px 16px; border-radius:99px;
    background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.22); backdrop-filter:blur(10px);
    font-size:.82rem; letter-spacing:.08em; text-transform:uppercase; animation:${fadeUp} .8s .1s ease both; }
  h1 { font-size:clamp(2.4rem,7.5vw,4.6rem); line-height:1.04; margin:22px auto 16px; max-width:860px;
    text-shadow:0 6px 40px rgba(0,0,0,.55); animation:${fadeUp} .8s .25s ease both; }
  h1 em { font-style:normal; color:#f5c518; }
  p.sub { font-size:clamp(1rem,2.6vw,1.25rem); color:#e3efe6; max-width:640px; margin:0 auto 30px;
    text-shadow:0 3px 18px rgba(0,0,0,.6); animation:${fadeUp} .8s .4s ease both; }
  .actions { display:flex; gap:14px; justify-content:center; flex-wrap:wrap; animation:${fadeUp} .8s .55s ease both; }
  .facts { margin-top:38px; display:flex; gap:12px; justify-content:center; flex-wrap:wrap; animation:${fadeUp} .8s .7s ease both; }
  .fact { background:rgba(255,255,255,.09); border:1px solid rgba(255,255,255,.18); backdrop-filter:blur(12px);
    border-radius:16px; padding:14px 20px; min-width:150px; }
  .fact b { display:block; font-size:1.12rem; color:#f5c518; }
  .fact span { font-size:.82rem; color:#cfe0d4; }
`;

const Marquee = styled.div`
  background:linear-gradient(90deg,#0b3d2e,#14532d,#0b3d2e); border-block:1px solid rgba(245,197,24,.35);
  overflow:hidden; padding:13px 0; white-space:nowrap;
  .track { display:inline-flex; gap:44px; padding-right:44px; animation:${marqueeMove} 26s linear infinite;
    font-weight:700; letter-spacing:.06em; text-transform:uppercase; font-size:.86rem; color:#e9f5ec; }
  .track i { color:#f5c518; font-style:normal; }
`;

const Section = styled.section`
  max-width:1180px; margin:0 auto; padding:84px 18px 20px;
  .kicker { color:#f5c518; letter-spacing:.16em; text-transform:uppercase; font-size:.8rem; font-weight:700; text-align:center; }
  h2 { text-align:center; font-size:clamp(1.9rem,5vw,2.9rem); margin:12px auto 14px; max-width:760px; line-height:1.12; }
  .lead { text-align:center; color:#b9cec0; max-width:640px; margin:0 auto 42px; font-size:1.05rem; }
`;

const Reveal = styled.div<{ $in: boolean }>`
  opacity:${(p) => (p.$in ? 1 : 0)}; transform:${(p) => (p.$in ? 'none' : 'translateY(38px)')};
  transition:opacity .85s ease, transform .85s cubic-bezier(.2,.7,.2,1);
`;

const Highlights = styled.div`
  display:grid; grid-template-columns:repeat(4,1fr); gap:16px;
  @media (max-width:900px){ grid-template-columns:repeat(2,1fr); }
  figure { position:relative; border-radius:20px; overflow:hidden; aspect-ratio:3/4;
    box-shadow:0 24px 50px rgba(0,0,0,.45); border:1px solid rgba(255,255,255,.1); }
  figure img { width:100%; height:100%; object-fit:cover; animation:${breathe} 7s ease-in-out infinite; }
  figure:nth-child(even) img { animation-name:${breatheMirror}; }
  figure::after { content:''; position:absolute; top:0; bottom:0; width:45%;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);
    transform:translateX(-130%) skewX(-18deg); }
  figure:hover::after { animation:${shineMove} 1.1s ease; }
  figcaption { position:absolute; left:0; right:0; bottom:0; padding:34px 16px 14px; font-weight:700;
    background:linear-gradient(transparent,rgba(4,14,9,.88)); }
  figcaption small { display:block; font-weight:400; color:#cfe0d4; font-size:.84rem; margin-top:3px; }
`;

const Filters = styled.div`
  display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-bottom:34px;
  button { padding:10px 20px; border-radius:12px; border:1px solid rgba(255,255,255,.18);
    background:rgba(255,255,255,.06); color:#e3efe6; font-weight:600; transition:all .25s; }
  button.on { background:linear-gradient(135deg,#f5c518,#eab308); color:#173b12; border-color:transparent; }
`;

const Grid = styled.div`
  display:grid; grid-template-columns:repeat(auto-fill,minmax(255px,1fr)); gap:20px;
`;

const Card = styled.article`
  background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));
  border:1px solid rgba(255,255,255,.12); border-radius:22px; overflow:hidden;
  backdrop-filter:blur(10px); transition:transform .35s ease, box-shadow .35s ease;
  display:flex; flex-direction:column;
  &:hover { transform:translateY(-8px); box-shadow:0 30px 60px rgba(0,0,0,.5); }
  .photo { position:relative; aspect-ratio:4/3; overflow:hidden; }
  .photo img { width:100%; height:100%; object-fit:cover; transition:transform .6s ease; }
  &:hover .photo img { transform:scale(1.08); }
  .tag { position:absolute; top:12px; left:12px; background:rgba(11,61,46,.88); color:#f5c518;
    padding:6px 12px; border-radius:99px; font-size:.74rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase; }
  .body { padding:18px; display:flex; flex-direction:column; gap:9px; flex:1; }
  h3 { font-size:1.18rem; }
  p { color:#b9cec0; font-size:.94rem; line-height:1.5; flex:1; }
  .row { display:flex; align-items:center; justify-content:space-between; gap:10px; }
  .cat { color:#8fb89c; font-size:.8rem; text-transform:uppercase; letter-spacing:.1em; }
  .add { border:none; padding:11px 18px; border-radius:12px; font-weight:700; color:#fff;
    background:linear-gradient(135deg,#22c55e,#15803d); box-shadow:0 10px 24px rgba(21,128,61,.4);
    transition:transform .2s; }
  .add:hover { transform:scale(1.05); }
  .add:active { transform:scale(.96); }
`;

const Ceia = styled.div`
  position:relative; border-radius:28px; overflow:hidden; border:1px solid rgba(245,197,24,.4);
  background:linear-gradient(120deg,#123f2b,#0b3d2e 55%,#3a2c07);
  display:grid; grid-template-columns:1.15fr .85fr; box-shadow:0 34px 80px rgba(0,0,0,.5);
  @media (max-width:820px){ grid-template-columns:1fr; }
  .text { padding:clamp(26px,5vw,48px); }
  .kicker2 { color:#f5c518; letter-spacing:.16em; text-transform:uppercase; font-size:.8rem; font-weight:700; }
  h3 { font-size:clamp(1.7rem,4.5vw,2.5rem); margin:12px 0; line-height:1.12; }
  p { color:#d8e6dc; line-height:1.6; margin-bottom:16px; }
  ul { list-style:none; display:grid; gap:10px; margin-bottom:26px; }
  li { display:flex; gap:10px; align-items:flex-start; color:#e9f5ec; }
  li::before { content:''; width:9px; height:9px; border-radius:50%; background:#f5c518; margin-top:7px; flex:none; }
  .price { display:flex; align-items:baseline; gap:12px; margin-bottom:22px; }
  .price b { font-size:2.6rem; color:#f5c518; }
  .price span { color:#b9cec0; }
  .photo { position:relative; min-height:320px; }
  .photo img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; animation:${breathe} 9s ease-in-out infinite; }
`;

const Steps = styled.div`
  display:grid; grid-template-columns:repeat(3,1fr); gap:18px;
  @media (max-width:820px){ grid-template-columns:1fr; }
  .step { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.12); border-radius:22px;
    padding:30px 24px; backdrop-filter:blur(10px); transition:transform .3s; }
  .step:hover { transform:translateY(-6px); }
  .num { width:52px; height:52px; border-radius:16px; display:grid; place-items:center; font-size:1.4rem; font-weight:800;
    background:linear-gradient(135deg,#f5c518,#eab308); color:#173b12; margin-bottom:18px;
    box-shadow:0 14px 30px rgba(234,179,8,.35); animation:${floaty} 5s ease-in-out infinite; }
  h3 { margin-bottom:10px; font-size:1.2rem; }
  p { color:#b9cec0; line-height:1.6; }
`;

const About = styled.div`
  display:grid; grid-template-columns:.9fr 1.1fr; gap:34px; align-items:center;
  @media (max-width:820px){ grid-template-columns:1fr; }
  .photo { border-radius:26px; overflow:hidden; aspect-ratio:4/5; box-shadow:0 34px 80px rgba(0,0,0,.55);
    border:1px solid rgba(255,255,255,.12); }
  .photo img { width:100%; height:100%; object-fit:cover; }
  h2 { text-align:left; margin-inline:0; }
  .kicker { text-align:left; }
  p { color:#c8dccf; line-height:1.7; margin-bottom:16px; font-size:1.04rem; }
  .chips { display:flex; flex-wrap:wrap; gap:10px; margin-top:8px; }
  .chips span { padding:9px 16px; border-radius:99px; background:rgba(34,197,94,.14);
    border:1px solid rgba(34,197,94,.4); color:#bbf7d0; font-size:.88rem; font-weight:600; }
`;

const Faq = styled.div`
  max-width:820px; margin:0 auto; display:grid; gap:12px;
  details { background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.12); border-radius:16px; padding:18px 22px; }
  summary { font-weight:700; cursor:pointer; list-style:none; display:flex; justify-content:space-between; gap:14px; }
  summary::after { content:'+'; color:#f5c518; font-size:1.3rem; line-height:1; }
  details[open] summary::after { content:'–'; }
  p { color:#b9cec0; line-height:1.65; margin-top:12px; }
`;

const Footer = styled.footer`
  margin-top:90px; border-top:1px solid rgba(255,255,255,.1); background:#050f0a;
  .wrap { max-width:1180px; margin:0 auto; padding:46px 18px 34px; text-align:center; }
  img { height:64px; margin:0 auto 18px; border-radius:14px; background:#fff; padding:4px 14px; }
  p { color:#9fc3ab; line-height:1.7; }
  .credit { margin-top:26px; font-size:.82rem; color:#6f8f7a; }
`;

const FloatCart = styled.button`
  position:fixed; right:18px; bottom:18px; z-index:110; border:none; border-radius:16px;
  padding:15px 22px; font-weight:800; font-size:1rem; color:#173b12;
  background:linear-gradient(135deg,#f5c518,#eab308); box-shadow:0 20px 44px rgba(0,0,0,.5);
  display:flex; gap:10px; align-items:center; transition:transform .25s;
  &:hover { transform:translateY(-3px) scale(1.03); }
  .n { background:#0b3d2e; color:#fff; border-radius:99px; padding:2px 10px; font-size:.86rem; }
`;

const DrawerWrap = styled.div<{ $open: boolean }>`
  position:fixed; inset:0; z-index:150; pointer-events:${(p) => (p.$open ? 'auto' : 'none')};
  .back { position:absolute; inset:0; background:rgba(3,10,6,.66); backdrop-filter:blur(4px);
    opacity:${(p) => (p.$open ? 1 : 0)}; transition:opacity .35s; }
  .drawer { position:absolute; top:0; right:0; bottom:0; width:min(420px,94vw); background:#0a1f14;
    border-left:1px solid rgba(255,255,255,.14); padding:24px; overflow-y:auto;
    transform:translateX(${(p) => (p.$open ? '0' : '105%')}); transition:transform .45s cubic-bezier(.2,.8,.2,1);
    display:flex; flex-direction:column; gap:16px; }
  h3 { font-size:1.4rem; }
  .close { position:absolute; top:16px; right:16px; background:rgba(255,255,255,.1); color:#fff; border:none;
    width:38px; height:38px; border-radius:12px; font-size:1.1rem; }
  .item { display:flex; justify-content:space-between; align-items:center; gap:12px;
    background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1); border-radius:14px; padding:13px 15px; }
  .item b { display:block; font-size:.96rem; }
  .item small { color:#9fc3ab; }
  .qty { display:flex; align-items:center; gap:10px; }
  .qty button { width:30px; height:30px; border-radius:9px; border:1px solid rgba(255,255,255,.25);
    background:transparent; color:#fff; font-size:1rem; }
  label { font-size:.86rem; color:#b9cec0; display:grid; gap:7px; font-weight:600; }
  input, textarea { background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.16); border-radius:12px;
    padding:13px 15px; color:#fff; font-family:inherit; font-size:.98rem; width:100%; }
  input:focus, textarea:focus { outline:2px solid #22c55e; border-color:transparent; }
  .empty { color:#9fc3ab; text-align:center; padding:34px 10px; line-height:1.6; }
  .total { display:flex; justify-content:space-between; font-weight:700; padding-top:6px;
    border-top:1px dashed rgba(255,255,255,.2); }
`;

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setInView(true)),
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, inView };
}

function RevealBlock({ children }: { children: React.ReactNode }) {
  const { ref, inView } = useReveal<HTMLDivElement>();
  return (
    <Reveal ref={ref} $in={inView}>
      {children}
    </Reveal>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [gone, setGone] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [cat, setCat] = useState('Todos');
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const t1 = setTimeout(() => setGone(true), 1050);
    const t2 = setTimeout(() => setLoading(false), 1800);
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('scroll', onScroll); };
  }, []);

  const dishes = useMemo(
    () => (cat === 'Todos' ? DISHES : DISHES.filter((d) => d.cat === cat)),
    [cat],
  );
  const count = cartCount(items);
  const total = knownTotal(items);

  const add = (dish: { id: string; name: string; price?: number }) => {
    setItems((prev) => addItem(prev, dish));
    setToast(`${dish.name} adicionado ao pedido`);
    setTimeout(() => setToast(''), 2200);
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.2);
    } catch { /* som é opcional */ }
  };

  const checkout = () => {
    const msg = buildOrderMessage(items, name, address, note);
    window.open(waLink(msg), '_blank');
  };

  return (
    <>
      <Global />
      {loading && (
        <Loader $gone={gone}>
          <img src={logo} alt="FitChef Dublin" />
          <div className="bar"><i /></div>
          <p>Comida brasileira saudável</p>
        </Loader>
      )}

      <Header>
        <div className="wrap">
          <a className="brand" href="#inicio">
            <img src={logo} alt="Logo FitChef" />
            <span><b>FitChef Dublin</b><small>Brazilian Healthy Meals</small></span>
          </a>
          <nav>
            <a href="#cardapio">Cardápio</a>
            <a href="#ceia">Ceia de Natal</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#sobre">Sobre</a>
          </nav>
        </div>
      </Header>

      <Hero id="inicio">
        <div className="bg" style={{ transform: `translateY(${scrollY * 0.28}px)` }}>
          <img src={hero} alt="Marmitas brasileiras saudáveis prontas na cozinha da FitChef em Dublin" />
        </div>
        <div className="shade" />
        <div className="glow g1" /><div className="glow g2" />
        <div className="content">
          <span className="badge">Dublin · Entrega em toda a Irlanda</span>
          <h1>Comida brasileira saudável, <em>pronta pra sua semana</em></h1>
          <p className="sub">
            Marmitas high protein de 400g a 500g, com sabor de casa e preparo fresco em Dublin.
            Você foca no seu dia, a FitChef cuida da sua alimentação.
          </p>
          <div className="actions">
            <Btn href="#cardapio">Ver o cardápio</Btn>
            <Btn $gold href={waLink('Olá, FitChef! Quero receber o cardápio semanal atualizado. Pode me enviar?')} target="_blank" rel="noreferrer">
              Pedir no WhatsApp
            </Btn>
          </div>
          <div className="facts">
            <div className="fact"><b>400g a 500g</b><span>por marmita, bem servida</span></div>
            <div className="fact"><b>High protein</b><span>pra treino e rotina</span></div>
            <div className="fact"><b>Toda a Irlanda</b><span>entrega na sua porta</span></div>
          </div>
        </div>
      </Hero>

      <Marquee aria-hidden>
        <div className="track">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} style={{ display: 'contents' }}>
              <span>Feijoada completa</span><i>●</i><span>Churrasco brasileiro</span><i>●</i>
              <span>Salmão grelhado</span><i>●</i><span>Cardápio semanal</span><i>●</i>
              <span>Ceia de Natal €89</span><i>●</i><span>Entrega em toda a Irlanda</span><i>●</i>
            </span>
          ))}
        </div>
      </Marquee>

      <Section>
        <RevealBlock>
          <p className="kicker">Direto da nossa cozinha</p>
          <h2>Preparo fresco, porção caprichada, zero complicação</h2>
          <p className="lead">Ingredientes frescos, preparo cuidadoso e refeições feitas com qualidade em Dublin, toda semana.</p>
          <Highlights>
            <figure><img src={chef} alt="Chef da FitChef finalizando prato na cozinha em Dublin" loading="lazy" />
              <figcaption>Feito em Dublin<small>Fresh meals, made in Dublin</small></figcaption></figure>
            <figure><img src={producao} alt="Montagem das marmitas FitChef pesadas uma a uma" loading="lazy" />
              <figcaption>Pesado um a um<small>Porção certa, sem chute</small></figcaption></figure>
            <figure><img src={marmitas} alt="Marmitas FitChef fechadas e etiquetadas" loading="lazy" />
              <figcaption>Fechado com cuidado<small>Etiquetado e pronto pra semana</small></figcaption></figure>
            <figure><img src={sacolas} alt="Sacolas de entrega da FitChef prontas para sair" loading="lazy" />
              <figcaption>Pronto pra entregar<small>Na sua porta, em toda a Irlanda</small></figcaption></figure>
          </Highlights>
        </RevealBlock>
      </Section>

      <Section id="cardapio">
        <RevealBlock>
          <p className="kicker">Cardápio</p>
          <h2>Escolha suas marmitas da semana</h2>
          <p className="lead">
            Pratos reais do nosso cardápio rotativo. Monte seu pedido aqui e finalize no WhatsApp,
            a gente confirma o cardápio atualizado da semana e os valores com você.
          </p>
          <Filters>
            {CATS.map((c) => (
              <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
            ))}
          </Filters>
          <Grid>
            {dishes.map((d) => (
              <Card key={d.id}>
                <div className="photo">
                  <img src={d.img} alt={d.name} loading="lazy" />
                  {d.tag && <span className="tag">{d.tag}</span>}
                </div>
                <div className="body">
                  <h3>{d.name}</h3>
                  <p>{d.desc}</p>
                  <div className="row">
                    <span className="cat">{d.cat} · 400 a 500g</span>
                    <button className="add" onClick={() => add({ id: d.id, name: d.name })}>Adicionar</button>
                  </div>
                </div>
              </Card>
            ))}
          </Grid>
        </RevealBlock>
      </Section>

      <Section id="ceia">
        <RevealBlock>
          <Ceia>
            <div className="text">
              <p className="kicker2">Especial de Natal</p>
              <h3>Ceia completa pra até 6 pessoas, sem você entrar na cozinha</h3>
              <p>
                Aproveite mais tempo com quem você ama e deixe a cozinha por nossa conta.
                Tudo em embalagens de alumínio separadas, prontinho para reaquecer e servir.
              </p>
              <ul>
                <li>Pernil, peru ou frango assado, à sua escolha</li>
                <li>4 acompanhamentos deliciosos</li>
                <li>5 sobremesas individuais</li>
                <li>Entregas nos dias 23 e 24 de dezembro</li>
              </ul>
              <div className="price"><b>€89</b><span>ceia completa, serve até 6 pessoas</span></div>
              <Btn $gold as="button" onClick={() => add({ id: 'ceia-natal', name: 'Ceia de Natal completa (até 6 pessoas)', price: 89 })}>
                Adicionar a ceia ao pedido
              </Btn>
            </div>
            <div className="photo">
              <img src={cozinha} alt="Cozinha da FitChef em Dublin com o logo na parede" loading="lazy" />
            </div>
          </Ceia>
        </RevealBlock>
      </Section>

      <Section id="como-funciona">
        <RevealBlock>
          <p className="kicker">Como funciona</p>
          <h2>Sua semana organizada em 3 passos</h2>
          <p className="lead">Comer bem nunca foi tão fácil, mesmo longe de casa.</p>
          <Steps>
            <div className="step"><div className="num">1</div>
              <h3>Receba o cardápio semanal</h3>
              <p>Chame no WhatsApp e entre na lista: você recebe todas as opções atualizadas direto no celular.</p></div>
            <div className="step"><div className="num">2</div>
              <h3>Monte seu pedido</h3>
              <p>Escolha os pratos aqui no site ou pelo WhatsApp, na quantidade que a sua semana pede.</p></div>
            <div className="step"><div className="num">3</div>
              <h3>Receba em casa</h3>
              <p>Entregamos em Dublin e em toda a Irlanda. É só aquecer e aproveitar o gostinho do Brasil.</p></div>
          </Steps>
        </RevealBlock>
      </Section>

      <Section id="sobre">
        <RevealBlock>
          <About>
            <div className="photo"><img src={chef} alt="Chef da FitChef trabalhando na cozinha em Dublin" loading="lazy" /></div>
            <div>
              <p className="kicker">Sobre a FitChef</p>
              <h2>Comida de verdade, feita com carinho</h2>
              <p>
                A FitChef nasceu pra matar a saudade do brasileiro na Irlanda sem abrir mão da saúde:
                refeições equilibradas, bem servidas e com aquele temperinho especial que faz toda a diferença.
              </p>
              <p>
                Trabalhando, estudando ou treinando, a gente cuida das suas refeições pra você
                comer bem, economizar tempo e viver melhor. Eat well. Save time. Live better.
              </p>
              <div className="chips">
                <span>Brazilian Healthy Meals</span><span>High Protein</span>
                <span>Cardápio semanal</span><span>Entrega em toda a Irlanda</span>
              </div>
            </div>
          </About>
        </RevealBlock>
      </Section>

      <Section>
        <RevealBlock>
          <p className="kicker">Dúvidas frequentes</p>
          <h2>Antes de pedir</h2>
          <p className="lead">O essencial, direto ao ponto.</p>
          <Faq>
            <details><summary>Qual o tamanho das marmitas?</summary>
              <p>Nossas marmitas variam de 400g a 500g, pra garantir sabor e saciedade de verdade.</p></details>
            <details><summary>Vocês entregam fora de Dublin?</summary>
              <p>Sim, entregamos em Dublin e em toda a Irlanda. Chame no WhatsApp e confirme a entrega no seu endereço.</p></details>
            <details><summary>Como recebo o cardápio atualizado?</summary>
              <p>Salve nosso número e mande uma mensagem no WhatsApp para entrar na lista. Assim você recebe todas as opções atualizadas diretamente no celular.</p></details>
            <details><summary>Como funciona a ceia de Natal?</summary>
              <p>Ceia completa por €89, serve até 6 pessoas, com pernil, peru ou frango assado à sua escolha, 4 acompanhamentos e 5 sobremesas individuais. Entregas nos dias 23 e 24 de dezembro, encomenda pelo WhatsApp.</p></details>
          </Faq>
          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <Btn href={waLink('Olá, FitChef! Quero montar meu pedido da semana. Pode me enviar o cardápio atualizado?')} target="_blank" rel="noreferrer">
              Começar meu pedido no WhatsApp
            </Btn>
          </div>
        </RevealBlock>
      </Section>

      <Footer>
        <div className="wrap">
          <img src={logo} alt="Logo FitChef" />
          <p><b>FitChef Dublin</b> · Brazilian Healthy Meals · Dublin, Irlanda<br />
          Pedidos pelo WhatsApp +353 87 397 3838 · Instagram @fitchefdublin</p>
          <p className="credit">Prévia de site criada pela E.F Solutions</p>
        </div>
      </Footer>

      {count > 0 && (
        <FloatCart onClick={() => setDrawer(true)}>
          Ver meu pedido <span className="n">{count}</span>
        </FloatCart>
      )}

      {toast && (
        <div style={{
          position: 'fixed', left: '50%', bottom: 92, transform: 'translateX(-50%)', zIndex: 160,
          background: 'rgba(11,61,46,.95)', color: '#fff', padding: '12px 22px', borderRadius: 14,
          border: '1px solid rgba(245,197,24,.5)', fontWeight: 600, boxShadow: '0 18px 40px rgba(0,0,0,.5)',
          animation: 'none', maxWidth: '92vw', textAlign: 'center',
        }}>{toast}</div>
      )}

      <DrawerWrap $open={drawer}>
        <div className="back" onClick={() => setDrawer(false)} />
        <aside className="drawer" aria-label="Seu pedido">
          <button className="close" onClick={() => setDrawer(false)} aria-label="Fechar">✕</button>
          <h3>Seu pedido</h3>
          {items.length === 0 ? (
            <p className="empty">Nenhum prato ainda.<br />Escolha suas marmitas no cardápio e elas aparecem aqui.</p>
          ) : (
            <>
              {items.map((i) => (
                <div className="item" key={i.id}>
                  <div><b>{i.name}</b><small>{i.price ? `€${i.price} cada` : 'valor confirmado no WhatsApp'}</small></div>
                  <div className="qty">
                    <button onClick={() => setItems((p) => changeQty(p, i.id, -1))} aria-label="Diminuir">−</button>
                    <b>{i.qty}</b>
                    <button onClick={() => setItems((p) => changeQty(p, i.id, 1))} aria-label="Aumentar">+</button>
                  </div>
                </div>
              ))}
              {total > 0 && <div className="total"><span>Total com preço publicado</span><span>€{total}</span></div>}
              <label>Seu nome
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos te chamar?" />
              </label>
              <label>Endereço de entrega
                <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rua, número, cidade e Eircode" />
              </label>
              <label>Observação
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
                  placeholder="Alguma preferência ou restrição?" />
              </label>
              <Btn as="button" onClick={checkout} style={{ justifyContent: 'center', border: 'none' }}>
                Finalizar pedido no WhatsApp
              </Btn>
              <p style={{ color: '#9fc3ab', fontSize: '.88rem', lineHeight: 1.55 }}>
                O pedido chega organizado no WhatsApp da FitChef. A gente confirma o cardápio da semana,
                os valores das marmitas e a entrega com você.
              </p>
            </>
          )}
        </aside>
      </DrawerWrap>
    </>
  );
}
