const APP = document.body.classList.contains("app"), R = APP ? "../" : "";
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const todos = [D.combo, ...D.servicos];
const MIN0 = Object.fromEntries(todos.map((s) => [s.id, s.min]));
const aplica = () => { const c = ler("d_serv", {}); todos.forEach((s) => { s.p = c[s.id]?.p; s.min = c[s.id]?.min ?? MIN0[s.id]; s.off = !!c[s.id]?.off; }); };
const cadastra = (id, x) => { const c = ler("d_serv", {}); c[id] = { ...c[id], ...x }; gravar("d_serv", c); aplica(); };
const valor = (s) => (s.p != null ? `R$ ${s.p.toLocaleString("pt-BR")}` : "");
const serv = (id) => todos.find((s) => s.id === id), barb = (id) => D.barbeiros.find((b) => b.id === id);
const dur = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`);
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dt = (s) => new Date(s + "T12:00:00");
const fmt = (s) => { const d = dt(s); return `${SEM[d.getDay()]}, ${d.getDate()} ${MES[d.getMonth()]}`; };
const ler = (k, v) => { try { return JSON.parse(localStorage.getItem("bragamen." + k)) ?? v; } catch { return v; } };
const gravar = (k, v) => { try { localStorage.setItem("bragamen." + k, JSON.stringify(v)); } catch {} };
const ic = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  casa: ic("M4 11l8-7 8 7v9h-5v-6H9v6H4z"), lista: ic("M4 6h16M4 12h16M4 18h10"), mais: ic("M12 5v14M5 12h14"),
  cal: ic("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"), clube: ic("M12 3c3 1.4 5.5 2 8 2.4V12c0 4-3 6.5-8 9-5-2.5-8-5-8-9V5.4C6.5 5 9 4.4 12 3z"),
  seta: ic("M5 12h14M13 6l6 6-6 6"), volta: ic("M19 12H5M11 6l-6 6 6 6"), ok: ic("M5 12.5l4.5 4.5L19 7"), x: ic("M6 6l12 12M18 6L6 18"),
};

/* ── Agenda ─────────────────────────────────────────────────────────
   Horários ocupados são de exemplo, sempre iguais para o mesmo dia. */
const PASSO = 30;
const sorte = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const passou = (a) => new Date(+new Date(`${a.dia}T${hm(a.h)}`) + a.min * 6e4) < new Date();
const todas = () => ler("agenda", []);                                   // clientes e encaixes do dono
const meus = () => todas().filter((a) => !a.dono && !passou(a) && !["finalizada", "faltou"].includes(ler("d_mudou", {})[a.id]?.st));
const cheio = (b, dia, m) => sorte(`${b}|${dia}|${m}`) < (m >= 17 * 60 ? 0.62 : m >= 11 * 60 && m < 14 * 60 ? 0.5 : 0.3);
function ocupado(b, dia, m) {
  const k = `${b}|${dia}|${m}`;
  return (cheio(b, dia, m) && !ler("d_solta", []).includes(k)) || todas().some((a) => a.b === b && a.dia === dia && m < a.h + a.min && m + PASSO > a.h);
}
function livre(b, dia, h, min) {
  if (h + min > D.fecha * 60) return false;
  const agora = new Date();
  if (dia === iso(agora) && h <= agora.getHours() * 60 + agora.getMinutes()) return false;
  for (let m = h; m < h + min; m += PASSO) if (ocupado(b, dia, m)) return false;
  return true;
}
const quem = (b, dia, h, min) => (b === "qualquer" ? D.barbeiros.map((x) => x.id) : [b]).find((x) => livre(x, dia, h, min));
const grade = []; for (let m = D.abre * 60; m < D.fecha * 60; m += PASSO) grade.push(m);
function proximosDias(n = 10) {
  const r = [], d = new Date(); d.setHours(12, 0, 0, 0);
  while (r.length < n) { const s = iso(d); if (D.dias.includes(d.getDay()) && !D.fechados.includes(s.slice(5))) r.push(s); d.setDate(d.getDate() + 1); }
  return r;
}
const vagas = (b, dia, min) => grade.filter((h) => quem(b, dia, h, min));
function primeira(b, min) { for (const dia of proximosDias()) { const h = vagas(b, dia, min)[0]; if (h != null) return { dia, h }; } }
function visitaExemplo() { const d = new Date(); do d.setDate(d.getDate() - 1); while (d.getDay() !== 3); d.setDate(d.getDate() - 7); return iso(d); }

/* ── Estado ─────────────────────────────────────────────────────── */
const novo = () => ({ passo: 1, s: null, b: null, dia: null, h: null });
let ag = novo(), filtro = "Todos", cancelar = null, ultimo = null, nota = 0, elogios = new Set();
const VIEWS = { inicio: "Início", servicos: "Serviços", equipe: "Equipe", clube: "Clube", onde: "Onde estamos", horarios: "Meus horários" };
const view = () => { const v = location.hash.slice(1); if (v === "dono" || v.startsWith("dono/")) return v; return v in VIEWS || v === "agendar" || v === "pronto" ? v : "inicio"; };
const ir = (v) => { if (view() === v) render(true); else location.hash = v; };

/* ── Pedaços ────────────────────────────────────────────────────── */
const titulo = (k, it, forte, txt = "") => `<header class="tit"><p class="k">${k}</p><h1 tabindex="-1"><i>${it}</i> <b>${forte}</b></h1><div class="fio"></div>${txt && `<p class="sub">${txt}</p>`}</header>`;
const btn = (t, act, cls = "", v = "", extra = "") => `<button class="bt ${cls}" data-a="${act}" data-v="${v}" ${extra}>${t}</button>`;
const linhaServ = (s, act = "servico", on = false) => `<button class="sv ${on ? "on" : ""}" data-a="${act}" data-v="${s.id}" ${act === "escolheS" ? `aria-pressed="${on}"` : ""}>
  <span class="sv-n">${s.n}${s.top ? '<em class="tag">mais completo</em>' : ""}</span><span class="sv-d">${s.d}</span><span class="sv-m">${valor(s) && `<b>${valor(s)}</b>`}${dur(s.min)}</span>${act === "escolheS" ? `<span class="ck">${I.ok}</span>` : I.seta}</button>`;
const avatar = (b) => `<span class="av" aria-hidden="true">${b.i}</span>`;
const barras = (b, dia, min, alto = 0) => `<div class="barras" aria-hidden="true">${grade.map((h) => `<i class="${quem(b, dia, h, min) ? "l" : ""}" style="--h:${28 + Math.round(sorte(dia + h) * 72)}%"></i>`).join("")}</div>`;

function proximo() {
  const a = meus()[0]; if (!a) return "";
  return `<button class="prox" data-a="ir" data-v="horarios"><span class="pulso"></span><span><small class="k">Seu próximo horário</small><b>${fmt(a.dia)} · ${hm(a.h)}</b><span>${serv(a.s).n} com ${barb(a.b).n}</span></span>${I.seta}</button>`;
}
const V = {
  inicio() {
    const p = primeira("qualquer", 30), n = vagas("qualquer", p.dia, 30).length, nome = ler("nome", ""), hr = new Date().getHours();
    const oi = hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite", hoje = p.dia === iso(new Date());
    return `<section class="hero"><div class="gigante" aria-hidden="true">B</div>
      <div class="hero-t"><p class="k">${nome ? `${oi}, ${esc(nome.split(" ")[0])}` : "Orla de Manaíra, João Pessoa"}</p>
        <h1 tabindex="-1"><i>O padrão</i><b>mudou.</b></h1><div class="fio"></div>
        <p class="sub">Escolha o serviço, o barbeiro e o horário. Em quatro passos você está na cadeira.</p>
        <div class="acoes">${btn(`Agendar horário ${I.seta}`, "agendar", "ouro")}${btn("Ver serviços", "ir", "linha", "servicos")}</div></div>
      <div class="lado">${proximo()}
        <article class="card vaga"><div class="cab"><p class="k">Próxima vaga</p><p class="pill">${n} ${n === 1 ? "horário livre" : "horários livres"}</p></div>
          <p class="num">${hm(p.h)}</p><p class="mut">${hoje ? "hoje" : fmt(p.dia)}, para corte ou barba</p>${barras("qualquer", p.dia, 30)}
          <div class="eixo k"><span>9h</span><span>agenda de exemplo</span><span>20h</span></div>
          <div class="porb">${D.barbeiros.map((b) => { const q = primeira(b.id, 30); return `<button data-a="rapido" data-v="${b.id}|${q.dia}|${q.h}">${avatar(b)}<span><b>${b.n}</b><small>${q.dia === iso(new Date()) ? "hoje" : fmt(q.dia)}</small></span><span class="hora">${hm(q.h)}</span></button>`; }).join("")}</div>
        </article></div></section>
      <section class="combo card"><div><p class="k">Combo Experiência BragaMen</p><h2><i>duas horas</i> <b>só suas.</b></h2></div>
        <ol><li>Corte sob medida</li><li>Barba com toalha quente</li><li>Mini spa facial</li><li>Massagem capilar</li><li>Café, cerveja ou whisky</li></ol>
        ${btn(`Reservar o combo ${I.seta}`, "servico", "ouro", "combo")}</section>
      <nav class="atalhos" aria-label="Conheça a barbearia">${[["equipe", "Equipe", "Três barbeiros"], ["clube", "Clube", "Proposta de assinatura"], ["onde", "Onde estamos", "Wave Mall, loja 104"]].map(([v, t, d]) => `<a href="#${v}"><b>${t}</b><span>${d}</span>${I.seta}</a>`).join("")}</nav>`;
  },
  servicos() {
    const cats = ["Todos", ...new Set(D.servicos.map((s) => s.c))];
    return titulo(`${D.servicos.filter((s) => !s.off).length} serviços`, "o que vamos", "fazer?", `Toque em um serviço para escolher o horário.${todos.some((s) => s.p == null) ? " Os valores que não aparecem são sob consulta." : ""}`) + chips(cats, filtro) +
      `<div class="lista">${D.servicos.filter((s) => !s.off).filter((s) => filtro === "Todos" || s.c === filtro).map((s) => linhaServ(s)).join("")}</div>`;
  },
  equipe() {
    return titulo("Equipe", "em boas", "mãos.", "Escolha com quem você quer cortar e veja a primeira vaga de cada um.") +
      `<div class="time">${D.barbeiros.map((b) => { const q = primeira(b.id, 30); return `<article class="card"><span class="letra" aria-hidden="true">${b.i[0]}</span><h2>${b.n}</h2><p class="mut">Primeira vaga: <b>${q.dia === iso(new Date()) ? "hoje" : fmt(q.dia)}, ${hm(q.h)}</b></p>${barras(b.id, q.dia, 30)}${btn(`Agendar com ${b.n}`, "barbeiro", "linha", b.id)}</article>`; }).join("")}</div>`;
  },
  clube() {
    return titulo("Clube, proposta", "sempre em dia,", "todo mês.", "Uma ideia de assinatura para a BragaMen. Planos, regras e valores ainda serão definidos com a barbearia.") +
      `<div class="planos">${D.planos.map((p) => `<article class="card ${p.top ? "top" : ""}">${p.top ? '<p class="pill">mais completo</p>' : ""}<h2>${p.n}</h2><p class="mut">${p.d}</p><p class="preco">R$ <b>a definir</b></p><ul>${p.itens.map((i) => `<li>${I.ok}${i}</li>`).join("")}</ul></article>`).join("")}</div>`;
  },
  onde() {
    return titulo("Onde estamos", "de frente", "para o mar.") + `<div class="onde"><article class="card orla"><svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="mar">${[0, 1, 2, 3, 4, 5].map((i) => `<path style="--i:${i}" d="M-80 ${120 + i * 28} q40 -${14 - i} 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>`).join("")}</g><circle cx="430" cy="66" r="26"/></svg><p class="k">Orla de Manaíra</p></article>
      <article class="card info"><p class="k">Endereço</p><p class="gr">${D.endereco.join("<br>")}</p><p class="k">Horário</p><p class="gr">Segunda a sexta, das ${D.abre}h às ${D.fecha}h</p><p class="k">Contato</p><p class="gr"><a href="https://wa.me/${D.zap}" target="_blank" rel="noopener">${D.zapTxt}</a><br><a href="https://instagram.com/${D.insta}" target="_blank" rel="noopener">@${D.insta}</a></p><a class="bt ouro" href="${D.mapa}" target="_blank" rel="noopener">Como chegar ${I.seta}</a></article></div>`;
  },
  horarios() {
    const l = meus(), av = ler("avaliou", 0), ex = visitaExemplo();
    return titulo("Sua agenda", "meus", "horários.") + `<div class="agenda"><section><h2 class="k">Próximos</h2>${l.length ? l.map((a) => `<article class="card ficha"><div class="data"><span>${SEM[dt(a.dia).getDay()]}</span><b>${dt(a.dia).getDate()}</b><span>${MES[dt(a.dia).getMonth()]}</span></div><div><p class="num">${hm(a.h)}</p><p><b>${serv(a.s).n}</b></p><p class="mut">com ${barb(a.b).n}, ${dur(a.min)}</p></div>
      <div class="fim">${cancelar === a.id ? `<p>Cancelar este horário?</p>${btn("Sim, cancelar", "cancelaSim", "perigo", a.id)}${btn("Manter", "cancelaNao", "linha")}` : btn("Cancelar horário", "cancela", "linha", a.id)}</div></article>`).join("") : `<div class="card vazio"><p>Você ainda não tem horário marcado.</p>${btn(`Agendar horário ${I.seta}`, "agendar", "ouro")}</div>`}</section>
      <section><h2 class="k">Já atendidos (exemplo)</h2><article class="card ficha"><div class="data off"><span>${SEM[dt(ex).getDay()]}</span><b>${dt(ex).getDate()}</b><span>${MES[dt(ex).getMonth()]}</span></div><div><p><b>Corte + Barba</b></p><p class="mut">com Matheus</p></div><div class="fim">${av ? `<p class="deu">${"★".repeat(av)}<span>${"★".repeat(5 - av)}</span> Obrigado por avaliar!</p>` : btn("★ Avaliar Matheus", "avaliar", "linha")}</div></article></section></div>`;
  },
  agendar() {
    const s = ag.s && serv(ag.s), nomes = ["Serviço", "Barbeiro", "Horário", "Confirmar"];
    const topo = `<div class="passos"><button class="volta" data-a="volta" aria-label="Voltar">${I.volta}</button><ol>${nomes.map((n, i) => `<li class="${i + 1 < ag.passo ? "foi" : i + 1 === ag.passo ? "aqui" : ""}" ${i + 1 === ag.passo ? 'aria-current="step"' : ""}><span>${n}</span></li>`).join("")}</ol></div>`;
    let c = "";
    if (ag.passo === 1) c = titulo("Passo 1 de 4", "escolha o", "serviço.") + `<div class="lista">${todos.filter((x) => !x.off).map((x) => linhaServ(x, "escolheS", ag.s === x.id)).join("")}</div>`;
    if (ag.passo === 2) c = titulo("Passo 2 de 4", "com", "quem?") + `<div class="quem">${[{ id: "qualquer", n: "Sem preferência", i: "✦" }, ...D.barbeiros].map((b) => { const q = primeira(b.id, s.min); return `<button class="card ${ag.b === b.id ? "on" : ""}" data-a="escolheB" data-v="${b.id}" aria-pressed="${ag.b === b.id}">${avatar(b)}<b>${b.n}</b><small>${q ? `${fmt(q.dia)}, ${hm(q.h)}` : "Sem vaga nos próximos dias"}</small></button>`; }).join("")}</div>`;
    if (ag.passo === 3) {
      const dias = proximosDias(), min = s.min, v = vagas(ag.b, ag.dia, min);
      const blocos = [["Manhã", 0, 720], ["Tarde", 720, 1080], ["Noite", 1080, 1440]];
      c = titulo("Passo 3 de 4", "quando fica", "bom?") + `<div class="dias" role="group" aria-label="Dia">${dias.map((d) => { const n = vagas(ag.b, d, min).length; return `<button data-a="dia" data-v="${d}" class="${ag.dia === d ? "on" : ""}" aria-pressed="${ag.dia === d}" ${n ? "" : "disabled"}><span>${SEM[dt(d).getDay()]}</span><b>${dt(d).getDate()}</b><span>${n ? `${n} livre${n > 1 ? "s" : ""}` : "cheio"}</span></button>`; }).join("")}</div>` +
        blocos.map(([t, a, z]) => { const hs = grade.filter((h) => h >= a && h < z); return `<h2 class="k">${t}</h2><div class="horas">${hs.map((h) => `<button data-a="hora" data-v="${h}" class="${ag.h === h ? "on" : ""}" aria-pressed="${ag.h === h}" ${v.includes(h) ? "" : "disabled"}>${hm(h)}</button>`).join("")}</div>`; }).join("");
    }
    if (ag.passo === 4) c = titulo("Passo 4 de 4", "tudo", "certo?") + `<div class="form"><label>Seu nome<input id="nome" autocomplete="name" value="${esc(ler("nome", ""))}" placeholder="Como te chamamos"></label><label>WhatsApp<input id="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(83) 90000-0000" value="${esc(ag.fone || "")}"></label><p class="erro" role="alert"></p><p class="mut">Neste protótipo, seus dados ficam só neste aparelho.</p></div>`;
    const pode = [0, ag.s, ag.b, ag.h != null, true][ag.passo];
    const linhas = [["Serviço", s && s.n], ["Duração", s && `${dur(s.min)} (estimada)`], ["Barbeiro", ag.b && (ag.b === "qualquer" ? "Sem preferência" : barb(ag.b).n)], ["Quando", ag.h != null && ag.dia && `${fmt(ag.dia)}, ${hm(ag.h)}`], ["Valor", s && (valor(s) || "Sob consulta")]];
    return topo + `<div class="fluxo ${ag.passo === 4 ? "ult" : ""}"><div>${c}</div><aside class="card resumo"><p class="k">Seu horário</p><dl>${linhas.map(([k, x]) => `<div><dt>${k}</dt><dd class="${x ? "" : "vz"}">${x || "a escolher"}</dd></div>`).join("")}</dl>${btn(ag.passo === 4 ? "Confirmar horário" : `Continuar ${I.seta}`, ag.passo === 4 ? "confirmar" : "segue", "ouro", "", pode ? "" : "disabled")}</aside></div>`;
  },
  pronto() {
    const a = ultimo; if (!a) return V.horarios();
    return `<section class="pronto"><div class="selo">${escudo()}</div><p class="k">Horário marcado (demonstração)</p><h1 tabindex="-1"><i>te vejo</i> <b>${SEM[dt(a.dia).getDay()]}, ${hm(a.h)}.</b></h1><div class="fio"></div>
      <article class="card bilhete"><dl><div><dt>Serviço</dt><dd>${serv(a.s).n}</dd></div><div><dt>Barbeiro</dt><dd>${barb(a.b).n}</dd></div><div><dt>Dia</dt><dd>${fmt(a.dia)}</dd></div><div><dt>Onde</dt><dd>Wave Mall, loja 104</dd></div></dl></article>
      <div class="acoes">${btn("Ver meus horários", "ir", "ouro", "horarios")}${btn("Voltar ao início", "ir", "linha", "inicio")}</div></section>`;
  },
};
const chips = (l, on) => `<div class="chips" role="group" aria-label="Filtrar serviços">${l.map((c) => `<button data-a="filtro" data-v="${c}" class="${c === on ? "on" : ""}" aria-pressed="${c === on}">${c}</button>`).join("")}</div>`;
const escudo = () => `<svg class="escudo" viewBox="280 0 334 404" aria-hidden="true"><path class="e" pathLength="1" d="M447 14.5 C500 40 560 60 601.5 71 V232 C601.5 300 545 345 447 390.5 C349 345 291.5 300 291.5 232 V71 C334 60 394 40 447 14.5 Z"/><path class="b" fill-rule="evenodd" transform="translate(333.33 66.67) scale(.33333)" d="${LOGO_B}"/></svg>`;

/* ── Casca ──────────────────────────────────────────────────────── */
const marca = `<a class="marca" href="#inicio" aria-label="BragaMen, início"><img src="${R}assets/simbolo.svg" alt="" width="33" height="40"><img class="nm" src="${R}assets/nome.svg#svgView(viewBox(0,0,2700,285))" alt="" width="132" height="14"></a>`;
const troca = `<div class="seg" role="group" aria-label="Versão"><a href="#inicio" class="sg-c">Cliente</a><a href="#dono" class="sg-d">Dono</a></div>`;
const cascaCliente = () => APP
  ? `<header class="topo">${marca}${troca}</header><main id="v"></main><nav class="barra" aria-label="Principal">${[["inicio", "Início", I.casa], ["servicos", "Serviços", I.lista], ["agendar", "Agendar", I.mais], ["horarios", "Horários", I.cal], ["clube", "Clube", I.clube]].map(([v, t, i]) => (v === "agendar" ? `<button class="mais" data-a="agendar" aria-label="Agendar horário">${i}</button>` : `<a href="#${v}">${i}<span>${t}</span></a>`)).join("")}</nav>`
  : `<header class="topo">${marca}<nav class="abas" aria-label="Principal">${Object.entries(VIEWS).map(([v, t]) => `<a href="#${v}">${t}</a>`).join("")}</nav>${troca}${btn("Agendar horário", "agendar", "ouro")}</header><main id="v"></main><footer class="rod"><span>BragaMen Club Barber Shop</span><span>Wave Mall, Orla de Manaíra</span><span>Seg a sex, 9h às 20h</span></footer>`;
aplica();
$("#shell").innerHTML = '<div id="tela"></div>';
$("#shell").insertAdjacentHTML("beforeend", `<dialog id="aval" aria-labelledby="avt"></dialog>`);
if (APP && !sessionStorage.bragaAbriu && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  sessionStorage.bragaAbriu = 1;
  $("#shell").insertAdjacentHTML("beforeend", `<div class="abre" aria-hidden="true">${escudo()}<img src="${R}assets/nome.svg" alt="" width="190" height="55"></div>`);
  const a = $(".abre"); a.onclick = () => a.remove(); setTimeout(() => a.remove(), 2500);
}
let passoAnt = null, modo = null;
function render(troca) {
  const v = view(), dono = v.startsWith("dono"), foco = document.activeElement?.dataset?.a ? [document.activeElement.dataset.a, document.activeElement.dataset.v] : null;
  if (modo !== (modo = dono ? "dono" : "cliente")) { $("#tela").innerHTML = dono ? P.casca() : cascaCliente(); $("#shell").dataset.modo = modo; document.title = `BragaMen Club — protótipo, versão ${dono ? "do dono" : "do cliente"}`; document.querySelectorAll(dono ? ".sg-d" : ".sg-c").forEach((a) => a.setAttribute("aria-current", "true")); }
  const m = $("#v"), rol = $(".dias")?.scrollLeft, rols = [...document.querySelectorAll("[data-rol]")].map((e) => [e.dataset.rol, e.scrollLeft]);
  if (v === "agendar" && passoAnt !== ag.passo) troca = true;
  passoAnt = v === "agendar" ? ag.passo : null;
  if (dono) { const q = P.qual(v.split("/")[1]); m.innerHTML = P.tela(q); m.dataset.v = q; document.querySelectorAll("[data-m]").forEach((a) => (a.dataset.m === q ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"))); rols.forEach(([k, x]) => { const e = [...m.querySelectorAll("[data-rol]")].find((y) => y.dataset.rol === k); if (e && !troca) e.scrollLeft = x; }); }
  else { m.innerHTML = V[v](); m.dataset.v = v; }
  if (!dono) document.querySelectorAll(".topo .abas a, .barra a").forEach((a) => (a.hash === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  if (troca) { m.classList.remove("entra"); void m.offsetWidth; m.classList.add("entra"); if ($("#aval").open) $("#aval").close(); (APP ? m : window).scrollTo(0, 0); $("h1", m)?.focus({ preventScroll: true }); $(".abas [aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" }); }
  else if (foco) [...m.querySelectorAll(`[data-a="${foco[0]}"]`)].find((e) => e.dataset.v === foco[1])?.focus({ preventScroll: true });
  if (rol && $(".dias")) $(".dias").scrollLeft = rol;
}
function folha() {
  const d = $("#aval"), tags = ["Pontual", "Capricho no acabamento", "Boa conversa", "Ambiente"];
  d.innerHTML = `<button class="fecha" data-a="fecha" aria-label="Fechar">${I.x}</button><p class="k">Avaliar atendimento</p><h2 id="avt"><i>como foi com</i> <b>Matheus?</b></h2><div class="estrelas">${[1, 2, 3, 4, 5].map((n) => `<button data-a="nota" data-v="${n}" class="${n <= nota ? "on" : ""}" aria-label="${n} de 5" aria-pressed="${n === nota}">★</button>`).join("")}</div><div class="chips">${tags.map((t) => `<button data-a="elogio" data-v="${t}" class="${elogios.has(t) ? "on" : ""}" aria-pressed="${elogios.has(t)}">${t}</button>`).join("")}</div>${btn("Enviar avaliação", "enviaNota", "ouro", "", nota ? "" : "disabled")}`;
}
const diaCom = () => { const l = proximosDias(), m = serv(ag.s).min; if (!ag.dia || !vagas(ag.b, ag.dia, m).length) ag.dia = l.find((d) => vagas(ag.b, d, m).length) || l[0]; if (ag.h != null && !quem(ag.b, ag.dia, ag.h, m)) ag.h = null; };
const A = {
  ir: (v) => ir(v), filtro: (v) => { filtro = v; render(); },
  agendar: () => { ag = novo(); ir("agendar"); },
  servico: (v) => { ag = { ...novo(), s: v, passo: 2 }; ir("agendar"); },
  barbeiro: (v) => { ag = { ...novo(), b: v }; ir("agendar"); },
  rapido: (v) => { const [b, dia, h] = v.split("|"); ag = { ...novo(), b, dia, h: +h, s: "corte", passo: 4 }; ir("agendar"); },
  escolheS: (v) => { ag.s = v; render(); }, escolheB: (v) => { ag.b = v; render(); },
  dia: (v) => { ag.dia = v; ag.h = null; render(); }, hora: (v) => { ag.h = +v; render(); },
  segue: () => { ag.passo = ag.passo === 1 && ag.b ? 3 : ag.passo + 1; if (ag.passo === 3) diaCom(); render(); },
  volta: () => { guarda(); if (ag.passo === 1) ir("inicio"); else { ag.passo--; if (ag.passo === 3) diaCom(); render(); } },
  confirmar: () => {
    guarda(); const nome = $("#nome").value.trim(), n = $("#fone").value.replace(/\D/g, ""), er = $(".erro");
    if (nome.length < 2) { er.textContent = "Escreva seu nome."; return $("#nome").focus(); }
    if (n.length < 10 || n.length > 13) { er.textContent = "Escreva o WhatsApp com DDD."; return $("#fone").focus(); }
    const s = serv(ag.s), b = quem(ag.b, ag.dia, ag.h, s.min);
    if (!b) { ag.passo = 3; ag.h = null; diaCom(); return render(); }
    ultimo = { id: Date.now().toString(36), s: s.id, b, dia: ag.dia, h: ag.h, min: s.min };
    ultimo.nome = nome; ultimo.fone = $("#fone").value.trim();
    gravar("agenda", [...todas(), ultimo].sort((x, y) => (x.dia + hm(x.h)).localeCompare(y.dia + hm(y.h)))); ag = novo(); ir("pronto");
  },
  cancela: (v) => { cancelar = v; render(); }, cancelaNao: () => { cancelar = null; render(); },
  cancelaSim: (v) => { gravar("agenda", todas().filter((a) => a.id !== v)); cancelar = null; render(); },
  avaliar: () => { nota = 0; elogios.clear(); folha(); $("#aval").showModal(); }, fecha: () => $("#aval").close(),
  nota: (v) => { nota = +v; folha(); $(`#aval [data-v="${v}"]`).focus(); }, elogio: (v) => { elogios.has(v) ? elogios.delete(v) : elogios.add(v); folha(); $(`#aval [data-v="${v}"]`).focus(); },
  enviaNota: () => { gravar("avaliou", nota); $("#aval").close(); render(); },
};
Object.assign(A, P.acoes);
function guarda() { if ($("#nome")) { gravar("nome", $("#nome").value.trim()); ag.fone = $("#fone").value; } }
document.addEventListener("click", (e) => {
  if (e.target.id === "aval") return e.target.close();
  const b = e.target.closest("[data-a]"); if (b && !b.disabled) A[b.dataset.a](b.dataset.v);
});
document.addEventListener("change", (e) => { if (e.target.dataset?.i && e.target.type !== "range") P.mudar(e.target); });
// Site e app abertos juntos: o que um marca, o outro vê na hora
addEventListener("storage", () => { aplica(); if (!$("#aval").open && !document.activeElement.matches("input,select")) render(); });
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("#nome,#fone")) A.confirmar(); });
addEventListener("hashchange", () => { if (view() === "agendar" && ag.passo === 3) diaCom(); render(true); });
document.addEventListener("input", (e) => { if (e.target.type === "range") P.mudar(e.target); if (e.target.matches("#nome,#fone")) $(".erro").textContent = ""; });
// Guarda só os últimos 60 dias
{ const lim = new Date(); lim.setDate(lim.getDate() - 60); gravar("agenda", todas().filter((a) => a.dia > iso(lim))); }
render(false); $("#v").classList.add("entra");
