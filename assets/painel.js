/* Painel do dono. Lê a mesma agenda da versão do cliente.
   Todo o movimento passado é SIMULADO, para demonstrar as telas. */
window.P = (() => {
  const MENU = [
    ["dash", "Dashboard", "M4 11l8-7 8 7v9h-5v-6H9v6H4z"], ["performance", "Gestão de performance", "M5 20V11M12 20V4M19 20v-6"],
    ["estrategia", "Visão estratégica", "M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8M16 4h4v4"], ["jornada", "Jornada do cliente", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-4 2.5-6.5 6-6.5 1.5 0 2.8.4 3.8 1.2M15 18l2.5 2.5L22 16"],
    ["captacao", "Captação", "M4 10v4h4l8 5V5l-8 5zM19.5 9.5v5"], ["agenda", "Agenda", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"],
    ["comandas", "Comandas", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"], ["financeiro", "Financeiro", "M12 3v18M16.5 7.5C16 6 14.3 5.5 12 5.5c-2.5 0-4.3 1-4.3 3.2 0 4.5 9 2 9 6.6 0 2.2-2 3.2-4.7 3.2-2.5 0-4.3-.8-4.8-2.5"],
    ["estoque", "Estoque", "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"], ["recorrencia", "Recorrência", "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"],
    ["cadastros", "Cadastros", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M5.6 18.4l2-2M16.4 7.6l2-2"],
  ].map(([v, t, d]) => [v, t, d.replace(/(\.\d)00/g, "$1")]);
  // Valores de exemplo: servem só para o painel, o cliente não vê
  const PRECO = { combo: 250, "corte-barba": 100, corte: 60, barba: 50, infantil: 55, pezinho: 25, hidratacao: 50, selagem: 150, "cor-cabelo": 90, "cor-barba": 50, finalizacao: 60, spa: 120, sobrancelha: 25, nariz: 25, orelhas: 25 };
  const GRUPO = (id) => (["corte", "infantil", "pezinho"].includes(id) ? "Cabelo" : id === "barba" || id === "cor-barba" ? "Barba" : id === "corte-barba" || id === "combo" ? "Corte + Barba" : "Outros");
  const COR = { "Corte + Barba": "#C98500", Cabelo: "#3987e5", Barba: "#199e70", Outros: "#d95926" };
  const NOMES = "Rafael,Lucas,Bruno,Thiago,Gustavo,André,Felipe,Diego,Marcos,Pedro,João,Caio,Vinícius,Leonardo,Eduardo,Rodrigo,Daniel,Igor,Henrique,Fábio,Arthur,Renato,Otávio,Samuel,Victor".split(",");
  const SOBRE = "Alves,Barbosa,Cavalcanti,Dantas,Farias,Gomes,Lima,Medeiros,Nóbrega,Pereira,Queiroz,Ramos,Souza,Tavares,Vasconcelos,Xavier".split(",");
  const PLANO = [["Corte", 99], ["Corte + Barba", 169], ["Barba", 89]];
  const ORIGEM = [["Instagram", 0.38], ["Indicação", 0.27], ["Google", 0.2], ["Passou na frente", 0.15]];
  const PAG = ["Pix", "Crédito", "Débito", "Dinheiro"];
  const guardados = {
    metas: { dia: 1500, ticket: 80, ocup: 60 }, com: { roosevelt: 45, matheus: 45, miguel: 45 }, mudou: {}, solta: [],
    contas: [["Aluguel", 4500, 5], ["Energia", 620, 10], ["Produtos de uso", 900, 12], ["Internet", 130, 15], ["Contador", 450, 20]].map(([n, v, d], i) => ({ id: "c" + i, n, v, d, pg: i < 4 })),
    estoque: [["Pomada modeladora", 55, 14, 6], ["Óleo de barba", 48, 4, 5], ["Shampoo masculino", 42, 9, 5], ["Balm pós-barba", 45, 7, 4], ["Cerveja artesanal", 16, 22, 12], ["Lâminas (caixa)", 0, 3, 4]].map(([n, v, q, min], i) => ({ id: "p" + i, n, v, q, min })),
  };
  const g = (k) => ler("d_" + k, guardados[k]), s = (k, v) => { gravar("d_" + k, v); cache = {}; };
  let cache = {}, est = { aba: "perf", per: 21, dia: null, cad: "servicos", q: "", fst: "Todas", fin: "contas", sim: null, com: null };

  /* ── Movimento ── */
  const preco = (id) => serv(id).p ?? PRECO[id];
  const aberto = (d) => D.dias.includes(d.getDay()) && !D.fechados.includes(iso(d).slice(5));
  const cliente = (i) => ({ i, n: `${NOMES[i % 25]} ${SOBRE[Math.floor(i / 25)]}`, plano: sorte("as" + i) < 0.1 ? Math.floor(sorte("pl" + i) * 3) : null, o: (() => { let r = sorte("or" + i); for (const [n, p] of ORIGEM) if ((r -= p) < 0) return n; return "Instagram"; })() });
  const hoje = () => { const d = new Date(); d.setHours(12, 0, 0, 0); while (!aberto(d)) d.setDate(d.getDate() - 1); return iso(d); };
  function uteis(n, pula = 0) { const r = [], d = dt(hoje()); while (r.length < n + pula) { if (aberto(d)) r.push(iso(d)); d.setDate(d.getDate() - 1); } return r.slice(pula).reverse(); }
  function estado(dia, h, min, m) {
    if (m?.st) return m.st;
    const ini = new Date(`${dia}T${hm(h)}`), a = new Date();
    return a >= new Date(+ini + min * 6e4) ? "finalizada" : a >= ini ? "atendendo" : "agendada";
  }
  function comandas(dia) {
    if (cache[dia]) return cache[dia];
    const l = [], mud = g("mudou"), est60 = ["corte-barba", "corte-barba", "corte-barba", "corte-barba", "cor-cabelo", "spa"], est30 = ["corte", "corte", "corte", "corte", "barba", "barba", "infantil", "pezinho", "hidratacao", "cor-barba", "sobrancelha"];
    const junta = (c) => { const m = mud[c.id]; c.st = estado(dia, c.h, c.min, m) === "finalizada" && !m && sorte("f" + c.id) < 0.04 ? "faltou" : estado(dia, c.h, c.min, m); if (c.st === "cancelada") return; c.pag = m?.pag || (c.st === "finalizada" ? PAG[Math.floor(sorte("pg" + c.id) ** 1.6 * 4)] : null); c.itens.push(...(m?.add || [])); c.total = c.itens.reduce((t, i) => t + i.v, 0); l.push(c); };
    for (const b of D.barbeiros) for (let m = D.abre * 60; m < D.fecha * 60; m += PASSO) {
      if (!cheio(b.id, dia, m)) continue;
      const id = `${b.id}|${dia}|${m}`, dois = m + PASSO < D.fecha * 60 && cheio(b.id, dia, m + PASSO) && sorte("t" + id) < 0.55, op = dois ? est60 : est30, sv = op[Math.floor(sorte("s" + id) * op.length)], cl = cliente(Math.floor(sorte("c" + id) ** 1.3 * 400));
      const itens = [{ t: cl.plano != null ? "Recorrência" : "Avulsos", n: serv(sv).n, v: PRECO[sv] === undefined ? 0 : preco(sv) }];
      if (sv !== "sobrancelha" && sorte("x" + id) < 0.18) itens.push({ t: "Extras", n: "Sobrancelha", v: preco("sobrancelha") });
      if (sorte("p" + id) < 0.13) { const p = guardados.estoque[Math.floor(sorte("q" + id) * 5)]; itens.push({ t: "Produtos", n: p.n, v: p.v }); }
      junta({ id, dia, h: m, min: dois ? 60 : 30, b: b.id, s: sv, cli: cl.n, ci: cl.i, itens });
      if (dois) m += PASSO;
    }
    for (const a of todas()) if (a.dia === dia) junta({ id: a.id, dia, h: a.h, min: a.min, b: a.b, s: a.s, cli: a.nome || "Cliente do app", fone: a.fone, novo: !a.dono, manual: true, itens: [{ t: "Avulsos", n: serv(a.s).n, v: preco(a.s) }] });
    return (cache[dia] = l.sort((x, y) => x.h - y.h || x.b.localeCompare(y.b)));
  }
  function soma(dias, b) {
    const r = { fat: 0, n: 0, cli: {}, tipo: { Recorrência: 0, Extras: 0, Produtos: 0, Avulsos: 0 }, grupo: {}, pag: {}, slots: 0, faltas: 0, com: 0 }, pc = g("com");
    for (const d of dias) for (const c of comandas(d)) {
      if (b && c.b !== b) continue;
      if (c.st === "faltou") { r.faltas++; continue; }
      r.slots += Math.ceil(c.min / PASSO);
      if (c.st !== "finalizada") continue;
      r.fat += c.total; r.n++; r.com += (c.total * (pc[c.b] ?? 45)) / 100; r.cli[c.cli] = (r.cli[c.cli] || 0) + 1;
      c.itens.forEach((i) => (r.tipo[i.t] += i.v)); const gr = GRUPO(c.s); (r.grupo[gr] ??= { v: 0, n: 0 }).v += c.total; r.grupo[gr].n++; r.pag[c.pag] = (r.pag[c.pag] || 0) + c.total;
    }
    r.nc = Object.keys(r.cli).length; r.tk = r.n ? r.fat / r.n : 0; r.tc = r.nc ? r.fat / r.nc : 0; r.freq = r.nc ? r.n / r.nc : 0;
    r.volta = r.nc ? (Object.values(r.cli).filter((x) => x > 1).length / r.nc) * 100 : 0;
    r.oc = (r.slots / (dias.length * ((D.fecha - D.abre) * 60 / PASSO) * (b ? 1 : D.barbeiros.length))) * 100;
    return r;
  }

  /* ── Peças ── */
  const n0 = (v) => Math.round(v).toLocaleString("pt-BR"), n1 = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const rs = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), r0 = (v) => "R$ " + n0(v);
  const din = (v) => { const [a, c] = Math.abs(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(","); return `<p class="din">${v < 0 ? "−" : ""}<small>R$</small>${a}<small>,${c}</small></p>`; };
  const par = (k, v) => `<div class="par"><span>${k}</span><b>${v}</b></div>`;
  const prog = (t, pct, ok) => `<div class="prog"><div class="par"><span>${t}</span><b>${n0(pct)}%</b></div><div class="tr"><i class="${ok === false ? "neutro" : ""}" style="width:${Math.min(100, Math.max(0, pct))}%"></i></div></div>`;
  const selo = (t, k = "bom") => `<span class="selo-st ${k}">${t}</span>`;
  const cx = (t, corpo, cls = "", dir = "") => `<article class="cx ${cls}">${t ? `<header><h2>${t}</h2>${dir}</header>` : ""}${corpo}</article>`;
  const seg = (l, on, act, rot) => `<div class="abinhas" role="group" aria-label="${rot}">${l.map(([v, t]) => `<button data-a="${act}" data-v="${v}" class="${String(v) === String(on) ? "on" : ""}" aria-pressed="${String(v) === String(on)}">${t}</button>`).join("")}</div>`;
  const cab = (t, sub, dir = "") => `<header class="cabd"><div><h1 tabindex="-1">${t}</h1><p>${sub}</p></div>${dir}</header>`;
  const bt = (t, a, v = "", c = "linha") => `<button class="bt mini ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
  const tab = (cols, lin, rot) => `<div class="tabw" data-rol="${rot}"><table><caption class="sr">${rot}</caption><thead><tr>${cols.map((c) => `<th class="${c[0] === ">" ? "r" : ""}">${c.replace(">", "")}</th>`).join("")}</tr></thead><tbody>${lin.map((l) => `<tr>${l.map((c, i) => `<td class="${cols[i][0] === ">" ? "r" : ""}">${c}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${cols.length}">Nada por aqui.</td></tr>`}</tbody></table></div>`;
  const STN = { agendada: ["Agendada", "neu"], atendendo: ["Atendendo", "bom"], finalizada: ["Finalizada", "fim"], faltou: ["Faltou", "ruim"] };
  const st = (c) => selo(...STN[c.st]);
  const PER = [[1, "Hoje"], [5, "5 dias úteis"], [21, "21 dias úteis"]];

  function colunas(dias, meta) {
    const v = dias.map((d) => soma([d]).fat), mx = Math.max(meta * 1.1, ...v) || 1, L = 640, H = 200, pb = 26, w = L / dias.length, y = (x) => 8 + (H - pb - 8) * (1 - x / mx);
    return `<svg class="gr" viewBox="0 0 ${L} ${H}" role="img" aria-label="Faturamento por dia; valores ao passar o mouse ou na tabela de comandas">${dias.map((d, i) => { const t = y(v[i]), b = H - pb, x = i * w + w * 0.2, l = Math.min(24, w * 0.6), q = Math.min(4, b - t); return `<g data-tip="${fmt(d)}: ${r0(v[i])}, ${n0((v[i] / meta) * 100)}% da meta" tabindex="0"><rect x="${i * w}" y="0" width="${w}" height="${H}" fill="transparent"/><path d="M${x} ${b}V${t + q}q0 -${q} ${q} -${q}h${l - 2 * q}q${q} 0 ${q} ${q}V${b}z" class="${i === dias.length - 1 ? "ult" : ""}"/><text x="${x + l / 2}" y="${H - 7}">${dt(d).getDate()}</text></g>`; }).join("")}<line x1="0" x2="${L}" y1="${y(meta)}" y2="${y(meta)}"/></svg><p class="leg"><span><i class="tra"></i>meta do dia, ${r0(meta)}</span></p>`;
  }
  function rosca(gr) {
    const ks = Object.keys(COR).filter((k) => gr[k]), tot = ks.reduce((t, k) => t + gr[k].v, 0) || 1, C = 2 * Math.PI * 42; let a = 0;
    return `<div class="rosca"><svg viewBox="0 0 110 110" role="img" aria-label="Faturamento por perfil de serviço">${ks.map((k) => { const f = (gr[k].v / tot) * C, o = `<circle cx="55" cy="55" r="42" stroke="${COR[k]}" stroke-dasharray="${Math.max(0, f - 2)} ${C}" stroke-dashoffset="${-a}" data-tip="${k}: ${r0(gr[k].v)}"/>`; a += f; return o; }).join("")}<text x="55" y="60">${n0(ks.reduce((t, k) => t + gr[k].n, 0))}</text></svg><ul>${ks.map((k) => `<li><i style="background:${COR[k]}"></i><span>${k}<small>${gr[k].n} comandas</small></span><b>${n0((gr[k].v / tot) * 100)}%<small>${r0(gr[k].v)}</small></b></li>`).join("")}</ul></div>`;
  }
  const faixas = (l, f = r0) => { const mx = Math.max(...l.map((x) => x[1]), 1); return `<ul class="faixas">${l.map(([k, v, e]) => `<li><div class="par"><span>${k}</span><b>${f(v)}${e ? ` <small>${e}</small>` : ""}</b></div><div class="tr"><i style="width:${(v / mx) * 100}%"></i></div></li>`).join("")}</ul>`; };
  const linhaC = (c, dia) => `<button class="lc" data-a="d_abre" data-v="${esc(c.dia + "~" + c.id)}"><span class="hora">${hm(c.h)}</span><span><b>${esc(c.cli)}${c.novo ? ' <em class="tag">pelo app</em>' : ""}</b><small>${serv(c.s).n} com ${barb(c.b).n}${dia ? `, ${fmt(c.dia)}` : ""}</small></span>${st(c)}</button>`;

  /* ── Telas ── */
  const T = {
    dash() {
      const h = hoje(), M = g("metas"), d = soma([h]), a = soma(uteis(21)), p = soma(uteis(21, 21)), hr = new Date().getHours(), pct = (d.fat / M.dia) * 100, falta = Math.max(0, M.dia - d.fat);
      const varia = (x, y) => `${x >= y ? "+" : "−"}${n1(Math.abs(y ? ((x - y) / y) * 100 : 0))}%`, prox = comandas(h).filter((c) => c.st === "agendada" || c.st === "atendendo").slice(0, 6), seguintes = prox.length ? prox : proximosDias(3).flatMap((x) => comandas(x)).filter((c) => c.st === "agendada").slice(0, 6);
      const kp = [["Clientes", n0(a.nc), n0(p.nc), a.nc >= p.nc], ["Tkt. médio alvo", n0((a.tk / M.ticket) * 100) + "%", "meta 100%", a.tk >= M.ticket], ["Frequência", n1(a.freq) + "x", n1(p.freq) + "x", a.freq >= p.freq], ["Ocupação", n1(a.oc) + "%", `meta ${M.ocup}%`, a.oc >= M.ocup], ["% Retorno", n1(a.volta) + "%", n1(p.volta) + "%", a.volta >= p.volta], ["Faturamento", r0(a.fat), varia(a.fat, p.fat), a.fat >= p.fat]];
      const topo = cab(`${hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite"}, <b>BragaMen</b>`, `Sua barbearia faturou <strong>${rs(d.fat)}</strong> em ${fmt(h)}. Aqui está o resumo.`) +
        `<div class="abas2" role="group" aria-label="Visão">${[["perf", "Performance"], ["ger", "Financeiro gerencial"]].map(([v, t]) => `<button data-a="d_aba" data-v="${v}" class="${est.aba === v ? "on" : ""}" aria-pressed="${est.aba === v}">${t}</button>`).join("")}</div>`;
      if (est.aba === "ger") return topo + gerencial(a, p);
      return topo + `<div class="kpis" data-rol="k" tabindex="0" aria-label="Indicadores dos últimos 21 dias úteis">${kp.map(([k, v, o, bom]) => `<div class="${bom ? "sobe" : "desce"}"><span>${k}</span><b>${v}</b><small>${bom ? "▲" : "▼"} ${o}</small></div>`).join("")}</div><p class="nota">Últimos 21 dias úteis, comparados com os 21 anteriores ou com a meta.</p>
      <div class="gd">${cx("Desafio do dia", `${din(M.dia)}<h3>Faturamento atual do dia</h3>${din(d.fat)}${prog("Progresso", pct)}${selo(pct >= 100 ? "Desafio atingido" : `Faltam ${r0(falta)}`, pct >= 100 ? "bom" : "neu")}<div class="fundo" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="height:${20 + i * 10}%"></i>`).join("")}</div>`, "luz", bt("Editar metas", "d_metas"))}
      ${cx("Ticket médio por cliente", `${din(a.tc)}${par("Ticket alvo", rs(M.ticket))}${prog("Progresso vs. alvo", (a.tc / M.ticket) * 100)}<div class="dois">${Object.entries(a.tipo).map(([k, v]) => par(k, rs(a.nc ? v / a.nc : 0))).join("")}</div>`)}
      ${cx("Desafio restante do dia", `${selo(falta ? "Em andamento" : "Desafio atingido", falta ? "neu" : "bom")}${din(falta)}${par("Atendimentos feitos", d.n)}${par("Ainda na agenda", comandas(h).filter((c) => c.st === "agendada" || c.st === "atendendo").length)}${par("Previsto se todos vierem", rs(comandas(h).filter((c) => c.st !== "faltou").reduce((t, c) => t + c.total, 0)))}`)}
      ${cx("Ticket médio por atendimento", `${din(a.tk)}${par("Ticket alvo", rs(M.ticket))}${prog(a.tk >= M.ticket ? "Alvo atingido" : "Progresso vs. alvo", (a.tk / M.ticket) * 100)}${par("Hoje", rs(d.tk))}`)}
      ${cx("Faturamento por dia", colunas(uteis(14), M.dia), "larga")}
      ${cx("Perfil de serviço", rosca(a.grupo))}
      ${cx(prox.length ? "Próximos atendimentos" : "Próximos dias", seguintes.map((c) => linhaC(c, !prox.length)).join("") || "<p>Agenda livre.</p>", "", bt("Ver agenda", "ir", "dono/agenda"))}
      ${cx("Barbeiros hoje", faixas(D.barbeiros.map((b) => { const x = soma([h], b.id); return [b.n, x.fat, `${x.n} atend.`]; }).sort((x, y) => y[1] - x[1])), "", bt("Ver performance", "ir", "dono/performance"))}</div>`;
    },
    performance() {
      const dias = uteis(est.per), M = g("metas"), l = D.barbeiros.map((b) => ({ b, x: soma(dias, b.id) })), m1 = (M.dia * dias.length) / D.barbeiros.length;
      return cab("Gestão de <b>performance</b>", "Quem está batendo a meta e onde dá para melhorar.", seg(PER, est.per, "d_per", "Período")) +
        `<div class="gd tres">${l.map(({ b, x }) => cx("", `<div class="quemd">${avatar(b)}<div><b>${b.n}</b><small>${x.n} atendimentos</small></div>${selo(x.fat >= m1 ? "Meta batida" : "Abaixo da meta", x.fat >= m1 ? "bom" : "neu")}</div>${din(x.fat)}${prog(`Meta de ${r0(m1)}`, (x.fat / m1) * 100)}${par("Ticket médio", rs(x.tk))}${par("Ocupação", n1(x.oc) + "%")}${par("Extras", rs(x.tipo.Extras))}${par("Produtos", rs(x.tipo.Produtos))}${par("Faltas", x.faltas)}${par("Comissão", rs(x.com))}`)).join("")}</div>
        <div class="gd">${l.map(({ b, x }) => cx(`Perfil de serviço, ${b.n}`, rosca(x.grupo))).join("")}</div>`;
    },
    estrategia() {
      const M = g("metas"), h = hoje(), mes = h.slice(0, 7), dm = [], d = new Date(h.slice(0, 4), h.slice(5, 7) - 1, 1, 12); while (iso(d).slice(0, 7) === mes) { if (aberto(d)) dm.push(iso(d)); d.setDate(d.getDate() + 1); }
      const pas = dm.filter((x) => x <= h), fat = soma(pas).fat, meta = M.dia * dm.length, proj = (fat / pas.length) * dm.length, a = soma(uteis(21));
      const sm = est.sim || (est.sim = { tk: Math.round(a.tk), oc: Math.round(a.oc) });
      let ac = 0; const ptos = pas.map((x, i) => [(i / (dm.length - 1)) * 600, (ac += soma([x]).fat), x]), mx = Math.max(meta, ac) * 1.05, y = (v) => 190 - (v / mx) * 175;
      const hs = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], base = uteis(30), cal = hs.map((H) => [1, 2, 3, 4, 5].map((w) => { let t = 0, o = 0; for (const x of base) if (dt(x).getDay() === w) for (const c of comandas(x)) if (c.st !== "faltou" && c.h < (H + 1) * 60 && c.h + c.min > H * 60) o += Math.min(c.h + c.min, (H + 1) * 60) - Math.max(c.h, H * 60); t = base.filter((x) => dt(x).getDay() === w).length * 60 * D.barbeiros.length; return t ? (o / t) * 100 : 0; }));
      return cab("Visão <b>estratégica</b>", `O mês de ${["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][+mes.slice(5) - 1]} contra a meta.`, bt("Editar metas", "d_metas")) +
        `<div class="gd">${cx("Faturamento acumulado no mês", `${din(fat)}<svg class="gr lin" viewBox="0 0 600 200" role="img" aria-label="Acumulado de ${r0(fat)} em ${pas.length} de ${dm.length} dias, meta de ${r0(meta)}"><line x1="0" y1="${y(0)}" x2="600" y2="${y(meta)}"/><polyline points="${ptos.map((p) => `${p[0]},${y(p[1])}`).join(" ")}"/>${ptos.map((p) => `<g data-tip="${fmt(p[2])}: ${r0(p[1])} acumulado" tabindex="0"><rect x="${p[0] - 13}" y="0" width="26" height="200" fill="transparent"/><circle cx="${p[0]}" cy="${y(p[1])}" r="${p[2] === h ? 5 : 3}"/></g>`).join("")}</svg><p class="leg"><span><i class="che"></i>realizado</span><span><i class="tra"></i>ritmo da meta</span></p>`, "larga")}
        ${cx("Projeção do mês", `${din(proj)}${prog(`Meta de ${r0(meta)}`, (proj / meta) * 100)}${par("Dias trabalhados", `${pas.length} de ${dm.length}`)}${par("Média por dia", rs(fat / pas.length))}${par("Necessário por dia restante", dm.length > pas.length ? rs(Math.max(0, (meta - fat) / (dm.length - pas.length))) : "mês encerrado")}`)}
        ${cx("Simulador", `<label class="desl">Ticket médio <output id="o_tk">${r0(sm.tk)}</output><input type="range" min="40" max="160" value="${sm.tk}" data-i="sim_tk"></label><label class="desl">Ocupação <output id="o_oc">${sm.oc}%</output><input type="range" min="20" max="100" value="${sm.oc}" data-i="sim_oc"></label><h3>Faturamento estimado por mês</h3><div id="sim">${simula()}</div>`)}
        ${cx("Ocupação por dia e horário", `<div class="calor" role="table" aria-label="Ocupação média por dia da semana e horário"><div role="row"><span role="columnheader"></span>${["seg", "ter", "qua", "qui", "sex"].map((x) => `<span role="columnheader">${x}</span>`).join("")}</div>${hs.map((H, i) => `<div role="row"><span role="rowheader">${H}h</span>${cal[i].map((v, j) => `<span role="cell" class="${v > 60 ? "esc" : ""}" style="--p:${Math.round(v)}%" data-tip="${["seg", "ter", "qua", "qui", "sex"][j]}, ${H}h: ${n0(v)}% ocupado">${n0(v)}%</span>`).join("")}</div>`).join("")}</div>`, "larga")}</div>`;
    },
    jornada() {
      const v = jornada(), et = [["Novos", "Primeira visita nos últimos 30 dias", v.novo], ["Recorrentes", "Voltaram e vieram nos últimos 30 dias", v.rec], ["Em risco", "Sem vir há 31 a 60 dias", v.risco], ["Perdidos", "Sem vir há mais de 60 dias", v.perd]];
      return cab("Jornada do <b>cliente</b>", "Quem chegou, quem voltou e quem está sumindo.") + `<div class="gd quatro">${et.map(([t, d, l]) => cx(t, `<p class="din">${l.length}</p><p>${d}</p>`)).join("")}</div>
      <div class="gd uma">${cx("Clientes em risco: chame de volta", tab(["Cliente", "Última visita", ">Visitas", ""], v.risco.slice(0, 12).map((c) => [c.n, `há ${c.d} dias`, c.q, bt("Copiar mensagem", "d_msg", c.n)]), "Clientes em risco"))}</div>`;
    },
    captacao() {
      const v = {}; for (const c of todosCli()) v[c.o] = (v[c.o] || 0) + 1; const app = todas().filter((a) => !a.dono).length;
      return cab("<b>Captação</b>", "De onde vêm os clientes e o link para trazer mais.") + `<div class="gd">${cx("Origem dos clientes", faixas(Object.entries(v).sort((a, b) => b[1] - a[1]), (x) => `${x} clientes`))}
      ${cx("Seu link de agendamento", `<p>Coloque na bio do Instagram e no WhatsApp. O cliente marca sozinho, sem esperar resposta.</p>${par("Marcados pelo app neste aparelho", app)}<div class="acoes">${bt("Copiar link", "d_link", "", "ouro")}${bt("Ver como cliente", "ir", "inicio")}</div>`, "luz")}
      ${cx("Mensagens prontas", ["Oi! Agora você marca seu horário na BragaMen direto pelo link, em menos de um minuto:", "Abriu um horário hoje na BragaMen. Quer aproveitar? É só escolher aqui:"].map((m) => `<div class="msg"><p>${m}</p>${bt("Copiar", "d_copia", m)}</div>`).join(""), "larga")}</div>`;
    },
    agenda() {
      const dia = est.dia || (est.dia = proximosDias(1)[0]), l = comandas(dia), ds = [...new Set([...uteis(3, hoje() === dia || proximosDias(1)[0] === hoje() ? 1 : 0), ...proximosDias(10)])], ag0 = new Date();
      const lin = (h) => (h - D.abre * 60) / PASSO + 2;
      return cab("<b>Agenda</b>", `${fmt(dia)}: ${l.length} atendimentos, ${n0(soma([dia]).oc)}% de ocupação. Toque em um espaço livre para encaixar.`) +
        `<div class="diasd" data-rol="d" role="group" aria-label="Dia">${ds.map((d) => `<button data-a="d_dia" data-v="${d}" class="${d === dia ? "on" : ""}" aria-pressed="${d === dia}"><span>${SEM[dt(d).getDay()]}</span><b>${dt(d).getDate()}</b></button>`).join("")}</div>
        <div class="agd" style="--n:${D.barbeiros.length}"><span></span>${D.barbeiros.map((b, i) => `<b class="cb" style="grid-column:${i + 2}">${b.n}</b>`).join("")}${grade.map((h) => `<span class="hh" style="grid-row:${lin(h)}">${h % 60 ? "" : hm(h)}</span>${D.barbeiros.map((b, i) => { const oc = l.some((c) => c.b === b.id && c.h < h + PASSO && c.h + c.min > h); return oc ? "" : `<button class="vz2" style="grid-area:${lin(h)}/${i + 2}" ${new Date(`${dia}T${hm(h)}`) > ag0 ? `data-a="d_encaixe" data-v="${b.id}~${dia}~${h}" aria-label="Encaixar ${b.n} às ${hm(h)}"` : "disabled aria-hidden=true tabindex=-1"}>+</button>`; }).join("")}`).join("")}
        ${l.map((c) => `<button class="blo ${c.st} ${c.novo ? "novo" : ""}" style="grid-column:${D.barbeiros.findIndex((b) => b.id === c.b) + 2};grid-row:${lin(c.h)}/span ${Math.ceil(c.min / PASSO)}" data-a="d_abre" data-v="${esc(dia + "~" + c.id)}" aria-label="${hm(c.h)}, ${esc(c.cli)}, ${serv(c.s).n} com ${barb(c.b).n}, ${STN[c.st][0]}"><b>${esc(c.cli)}</b><small>${hm(c.h)} ${serv(c.s).n}</small></button>`).join("")}</div>
        <p class="leg"><span><i class="q ag"></i>agendada</span><span><i class="q at"></i>atendendo</span><span><i class="q fi"></i>finalizada</span><span><i class="q fa"></i>faltou</span><span><i class="q no"></i>veio pelo app</span></p>`;
    },
    comandas() {
      const h = est.dia && est.dia <= hoje() ? est.dia : hoje(), l = comandas(h).filter((c) => est.fst === "Todas" || STN[c.st][0] === est.fst), t = soma([h]);
      return cab("<b>Comandas</b>", `${fmt(h)}: ${t.n} finalizadas, ${rs(t.fat)}.`) + `<div class="linhaf">${seg(["Todas", "Agendada", "Atendendo", "Finalizada", "Faltou"].map((x) => [x, x]), est.fst, "d_fst", "Situação")}</div><div class="gd uma">${cx("", tab(["Hora", "Cliente", "Serviço", "Barbeiro", "Situação", "Pagamento", ">Total", ""], l.map((c) => [hm(c.h), esc(c.cli), c.itens.map((i) => i.n).join(" + "), barb(c.b).n, st(c), c.pag && c.st === "finalizada" ? c.pag : "em aberto", rs(c.total), bt("Abrir", "d_abre", h + "~" + c.id)]), "Comandas do dia"))}</div>`;
    },
    financeiro() {
      const a = soma(uteis(21)), p = soma(uteis(21, 21)), ct = g("contas"), pc = g("com");
      return cab("<b>Financeiro</b>", "Contas, comissões e resultado dos últimos 21 dias úteis.", seg([["contas", "Contas"], ["comissoes", "Comissões"], ["resultado", "Resultado"]], est.fin, "d_fin", "Seção")) +
        (est.fin === "resultado" ? gerencial(a, p) : est.fin === "comissoes" ? `<div class="gd uma">${cx("Comissão por barbeiro", tab(["Barbeiro", ">Atendimentos", ">Produziu", ">Percentual", ">A pagar"], D.barbeiros.map((b) => { const x = soma(uteis(21), b.id); return [b.n, x.n, rs(x.fat), `<input class="cel" type="number" min="0" max="100" value="${pc[b.id]}" data-i="com|${b.id}" aria-label="Percentual de ${b.n}"> %`, `<b>${rs(x.com)}</b>`]; }), "Comissões"))}</div>`
          : `<div class="gd tres">${cx("Total do mês", din(ct.reduce((t, c) => t + c.v, 0)))}${cx("Pago", din(ct.filter((c) => c.pg).reduce((t, c) => t + c.v, 0)))}${cx("Em aberto", din(ct.filter((c) => !c.pg).reduce((t, c) => t + c.v, 0)))}</div><div class="gd uma">${cx("Contas a pagar", tab(["Conta", "Vence", "Situação", ">Valor", ""], ct.map((c) => [esc(c.n), `dia ${c.d}`, selo(c.pg ? "Paga" : "Em aberto", c.pg ? "bom" : "neu"), rs(c.v), bt(c.pg ? "Reabrir" : "Marcar paga", "d_paga", c.id) + bt("Excluir", "d_xconta", c.id)]), "Contas a pagar"), "", bt("Nova conta", "d_conta", "", "ouro"))}</div>`);
    },
    estoque() {
      const e = g("estoque"), b = e.filter((p) => p.q <= p.min);
      return cab("<b>Estoque</b>", b.length ? `${b.length} ${b.length > 1 ? "itens precisam" : "item precisa"} de reposição.` : "Tudo abastecido.") + `<div class="gd uma">${cx("Produtos", tab(["Produto", "Situação", ">Venda", ">Mínimo", ">Quantidade"], e.map((p) => [p.n, p.q <= p.min ? selo("Repor", "ruim") : selo("Ok", "bom"), p.v ? rs(p.v) : "uso interno", p.min, `<span class="qtd"><button data-a="d_est" data-v="${p.id}|-1" aria-label="Tirar 1 de ${p.n}">−</button><b>${p.q}</b><button data-a="d_est" data-v="${p.id}|1" aria-label="Somar 1 em ${p.n}">+</button></span>`]), "Estoque"))}</div>`;
    },
    recorrencia() {
      const l = todosCli().filter((c) => c.plano != null), mrr = l.reduce((t, c) => t + PLANO[c.plano][1], 0), a = soma(uteis(21));
      return cab("<b>Recorrência</b>", "Clube de assinatura. Proposta, com planos e valores de exemplo.") + `<div class="gd tres">${cx("Receita recorrente por mês", din(mrr), "luz")}${cx("Assinantes", `<p class="din">${l.length}</p>${par("Valor médio", rs(mrr / l.length))}`)}${cx("Uso pelos assinantes", `${din(a.tipo.Recorrência)}<p>em serviços nos últimos 21 dias úteis</p>`)}</div>
      <div class="gd">${cx("Assinantes por plano", faixas(PLANO.map(([n, v], i) => [n, l.filter((c) => c.plano === i).length, `${rs(v)} por mês`]), (x) => `${x} assinantes`))}${cx("Assinantes", tab(["Cliente", "Plano", ">Mensalidade"], l.slice(0, 6).map((c) => [c.n, PLANO[c.plano][0], rs(PLANO[c.plano][1])]), "Lista de assinantes"))}</div>`;
    },
    cadastros() {
      const q = est.q.toLowerCase(), topo = cab("<b>Cadastros</b>", "O que você muda aqui aparece na versão do cliente.", seg([["servicos", "Serviços"], ["clientes", "Clientes"]], est.cad, "d_cad", "Cadastro"));
      if (est.cad === "clientes") { const l = todosCli().filter((c) => c.n.toLowerCase().includes(q)); return topo + `<div class="gd uma">${cx(`${l.length} clientes${q ? ` com "${esc(est.q)}"` : ""}`, tab(["Cliente", "Origem", "Plano", ">Visitas", "Última visita"], l.slice(0, 25).map((c) => [c.n, c.o, c.plano != null ? selo(PLANO[c.plano][0]) : "Avulso", c.q, `há ${c.d} dias`]), "Clientes") + (l.length > 25 ? '<p class="nota">Mostrando os 25 mais frequentes. Use a busca para achar os outros.</p>' : ""), "", q ? bt("Limpar busca", "d_limpa") : "")}</div>`; }
      return topo + `<div class="gd uma">${cx("Serviços", `<p class="nota">Sem preço salvo, o cliente vê "sob consulta". O painel usa valores de exemplo até você preencher.</p>` + tab(["Serviço", ">Preço (R$)", ">Duração (min)", "No app"], todos.map((x) => [x.n, `<input class="cel" type="number" min="0" step="5" value="${x.p ?? ""}" placeholder="${PRECO[x.id]}" data-i="serv|${x.id}|p" aria-label="Preço de ${x.n}">`, `<input class="cel" type="number" min="15" max="240" step="15" value="${x.min}" data-i="serv|${x.id}|min" aria-label="Duração de ${x.n}">`, x.id === "combo" ? "Sempre" : `<button class="liga ${x.off ? "" : "on"}" role="switch" aria-checked="${!x.off}" data-a="d_liga" data-v="${x.id}" aria-label="Mostrar ${x.n} no app"><i></i></button>`]), "Serviços"))}</div>`;
    },
  };
  function gerencial(a, p) {
    const ct = g("contas").reduce((t, c) => t + c.v, 0), res = a.fat - a.com - ct;
    return `<div class="gd">${cx("Resultado do período", `${din(res)}${par("Faturamento", rs(a.fat))}${par("Comissões", "− " + rs(a.com))}${par("Contas do mês", "− " + rs(ct))}${prog("Margem", a.fat ? (res / a.fat) * 100 : 0)}`, "luz")}${cx("De onde vem a receita", faixas(Object.entries(a.tipo).sort((x, y) => y[1] - x[1]).map(([k, v]) => [k, v, n0(a.fat ? (v / a.fat) * 100 : 0) + "%"])))}${cx("Formas de pagamento", faixas(Object.entries(a.pag).sort((x, y) => y[1] - x[1])))}${cx("Contra os 21 dias anteriores", [["Faturamento", a.fat, p.fat], ["Ticket médio", a.tk, p.tk], ["Comissões", a.com, p.com]].map(([k, x, y]) => par(k, `${rs(x)} <small>antes ${rs(y)}</small>`)).join("") + par("Atendimentos", `${a.n} <small>antes ${p.n}</small>`))}</div>`;
  }
  function simula() { const m = est.sim, v = m.tk * 21 * D.barbeiros.length * ((D.fecha - D.abre) * 60 / PASSO) * (m.oc / 100) / 1.35; return din(v) + "<p>21 dias úteis, atendimentos de 40 minutos em média.</p>"; }
  function todosCli() {
    if (cache.cli) return cache.cli; const m = {}, H = dt(hoje());
    for (const d of uteis(66)) for (const c of comandas(d)) if (c.ci != null && c.st === "finalizada") { const x = (m[c.ci] ??= { ...cliente(c.ci), q: 0 }); x.q++; x.d = Math.round((H - dt(d)) / 864e5); x.p ??= x.d; }
    return (cache.cli = Object.values(m).sort((a, b) => b.q - a.q));
  }
  function jornada() { const r = { novo: [], rec: [], risco: [], perd: [] }; for (const c of todosCli()) (c.d > 60 ? r.perd : c.d > 30 ? r.risco : c.q === 1 ? r.novo : r.rec).push(c); return r; }

  /* ── Janelas ── */
  const jan = (k, t, corpo) => { const d = $("#aval"); d.innerHTML = `<button class="fecha" data-a="fecha" aria-label="Fechar">${I.x}</button><p class="k">${k}</p><h2 id="avt" class="tj">${t}</h2>${corpo}`; if (!d.open) d.showModal(); };
  const acha = (v) => { const i = v.indexOf("~"), dia = v.slice(0, i); return comandas(dia).find((c) => c.id === v.slice(i + 1)); };
  const altera = (id, x) => { const m = g("mudou"); m[id] = { ...m[id], ...x }; s("mudou", m); };
  function comanda(c) {
    const v = esc(c.dia + "~" + c.id), viva = c.st === "agendada" || c.st === "atendendo", op = [["sobrancelha", "nariz", "orelhas", "hidratacao"].map((i) => ["s:" + i, serv(i).n, preco(i)]), g("estoque").filter((p) => p.v && p.q > 0).map((p) => ["p:" + p.id, p.n, p.v])];
    jan(`${fmt(c.dia)}, ${hm(c.h)} com ${barb(c.b).n}`, esc(c.cli), `<p>${st(c)} ${c.novo ? '<em class="tag">marcou pelo app</em>' : ""}</p>${c.fone ? `<p class="mut">WhatsApp: ${esc(c.fone)}</p>` : ""}<div class="itens">${c.itens.map((i) => par(`${i.n} <small>${i.t}</small>`, rs(i.v))).join("")}<div class="par tot"><span>Total</span><b>${rs(c.total)}</b></div></div>
    ${viva ? `<label class="campo">Adicionar à comanda<select data-i="add|${v}"><option value="">Escolha um item</option><optgroup label="Extras">${op[0].map((o) => `<option value="${o[0]}">${o[1]}, ${rs(o[2])}</option>`).join("")}</optgroup><optgroup label="Produtos">${op[1].map((o) => `<option value="${o[0]}">${o[1]}, ${rs(o[2])}</option>`).join("")}</optgroup></select></label><p class="k">Finalizar com</p><div class="chips">${PAG.map((p) => `<button data-a="d_fim" data-v="${p}~${v}">${p}</button>`).join("")}</div><div class="acoes">${c.st === "agendada" ? bt("Iniciar", "d_ini", c.dia + "~" + c.id, "ouro") : ""}${bt("Faltou", "d_falta", c.dia + "~" + c.id)}${bt("Cancelar", "d_canc", c.dia + "~" + c.id)}</div>` : par("Pagamento", c.st === "finalizada" ? c.pag : "sem cobrança") + `<div class="acoes">${bt("Reabrir comanda", "d_ini", c.dia + "~" + c.id)}</div>`}`);
  }
  const fechaR = () => { $("#aval").close(); render(); };
  const copia = (t) => { const ok = () => aviso("Copiado."); navigator.clipboard?.writeText(t).then(ok, () => aviso("Não consegui copiar.")) ?? aviso("Não consegui copiar."); };
  function aviso(t) { $(".aviso")?.remove(); $("#shell").insertAdjacentHTML("beforeend", `<p class="aviso" role="status">${t}</p>`); setTimeout(() => $(".aviso")?.remove(), 2600); }
  const link = () => location.href.split("#")[0];
  const acoes = {
    d_aba: (v) => { est.aba = v; render(); }, d_per: (v) => { est.per = +v; render(); }, d_dia: (v) => { est.dia = v; render(); }, d_fst: (v) => { est.fst = v; render(); }, d_fin: (v) => { est.fin = v; render(); }, d_cad: (v) => { est.cad = v; est.q = ""; render(); }, d_limpa: () => { est.q = ""; render(); },
    d_abre: (v) => { const c = acha(v); if (c) comanda(c); },
    d_ini: (v) => { const c = acha(v); altera(c.id, { st: "atendendo", pag: null }); comanda(acha(v)); render(); },
    d_fim: (v) => { const i = v.indexOf("~"), c = acha(v.slice(i + 1)); altera(c.id, { st: "finalizada", pag: v.slice(0, i) }); fechaR(); aviso(`Comanda de ${rs(c.total)} finalizada.`); },
    d_falta: (v) => { altera(acha(v).id, { st: "faltou" }); fechaR(); },
    d_canc: (v) => { const c = acha(v); jan("Cancelar atendimento", `Liberar ${hm(c.h)} de ${barb(c.b).n}?`, `<p class="mut">O horário volta a aparecer livre para os clientes.</p><div class="acoes">${bt("Sim, cancelar", "d_cancs", v, "perigo")}${bt("Voltar", "d_abre", v)}</div>`); },
    d_cancs: (v) => { const c = acha(v); if (c.manual) gravar("agenda", todas().filter((a) => a.id !== c.id)); else { const l = g("solta"); for (let m = c.h; m < c.h + c.min; m += PASSO) l.push(`${c.b}|${c.dia}|${m}`); s("solta", l); altera(c.id, { st: "cancelada" }); } cache = {}; fechaR(); aviso("Horário liberado."); },
    d_encaixe: (v) => { const [b, dia, h] = v.split("~"), l = todos.filter((x) => !x.off && livre(b, dia, +h, x.min)); jan(`${fmt(dia)}, ${hm(+h)} com ${barb(b).n}`, "Novo encaixe", `<label class="campo">Cliente<input id="e_n" autocomplete="off" placeholder="Nome do cliente"></label><label class="campo">Serviço<select id="e_s">${l.map((x) => `<option value="${x.id}" ${x.id === "corte" ? "selected" : ""}>${x.n}, ${dur(x.min)}</option>`).join("")}</select></label><p class="erro" role="alert"></p><div class="acoes">${bt("Encaixar", "d_encs", v, "ouro")}</div>`); },
    d_encs: (v) => { const [b, dia, h] = v.split("~"), n = $("#e_n").value.trim(), x = $("#e_s").value; if (n.length < 2) { $("#aval .erro").textContent = "Escreva o nome do cliente."; return $("#e_n").focus(); } gravar("agenda", [...todas(), { id: Date.now().toString(36), s: x, b, dia, h: +h, min: serv(x).min, nome: n, dono: 1 }]); cache = {}; fechaR(); aviso("Encaixe marcado."); },
    d_metas: () => { const M = g("metas"); jan("Metas", "Seus desafios", `${[["dia", "Faturamento por dia (R$)"], ["ticket", "Ticket médio alvo (R$)"], ["ocup", "Ocupação alvo (%)"]].map(([k, t]) => `<label class="campo">${t}<input type="number" min="1" id="m_${k}" value="${M[k]}"></label>`).join("")}<div class="acoes">${bt("Salvar metas", "d_metass", "", "ouro")}</div>`); },
    d_metass: () => { const M = { ...g("metas") }; for (const k in M) M[k] = Math.max(1, +$("#m_" + k).value || M[k]); M.ocup = Math.min(100, M.ocup); s("metas", M); fechaR(); aviso("Metas salvas."); },
    d_paga: (v) => { s("contas", g("contas").map((c) => (c.id === v ? { ...c, pg: !c.pg } : c))); render(); }, d_xconta: (v) => { s("contas", g("contas").filter((c) => c.id !== v)); render(); aviso("Conta excluída."); },
    d_conta: () => jan("Contas a pagar", "Nova conta", `<label class="campo">Descrição<input id="k_n"></label><label class="campo">Valor (R$)<input id="k_v" type="number" min="1"></label><label class="campo">Dia do vencimento<input id="k_d" type="number" min="1" max="31" value="10"></label><p class="erro" role="alert"></p><div class="acoes">${bt("Salvar conta", "d_contas", "", "ouro")}</div>`),
    d_contas: () => { const n = $("#k_n").value.trim(), v = +$("#k_v").value, d = Math.min(31, Math.max(1, +$("#k_d").value || 1)); if (!n || !(v > 0)) return void ($("#aval .erro").textContent = "Preencha a descrição e o valor."); s("contas", [...g("contas"), { id: Date.now().toString(36), n, v, d, pg: false }]); fechaR(); },
    d_est: (v) => { const [id, q] = v.split("|"); s("estoque", g("estoque").map((p) => (p.id === id ? { ...p, q: Math.max(0, p.q + +q) } : p))); render(); },
    d_liga: (v) => { cadastra(v, { off: !serv(v).off }); render(); },
    d_msg: (v) => copia(`Oi, ${v.split(" ")[0]}! Faz um tempo que você não passa na BragaMen. Quer marcar um horário? ${link()}`), d_link: () => copia(link()), d_copia: (v) => copia(`${v} ${link()}`),
    d_mais: () => jan("Painel", "Todas as áreas", `<nav class="menuj">${MENU.map(itemM).join("")}</nav>`),
  };
  function mudar(el) {
    const [k, a, b] = el.dataset.i.split("|");
    if (k === "sim_tk" || k === "sim_oc") { est.sim[k.slice(4)] = +el.value; $("#o_" + k.slice(4)).textContent = k === "sim_tk" ? r0(+el.value) : el.value + "%"; $("#sim").innerHTML = simula(); }
    if (k === "com") { s("com", { ...g("com"), [a]: Math.min(100, Math.max(0, +el.value || 0)) }); render(); }
    if (k === "serv") { const v = +el.value; cadastra(a, b === "p" ? { p: el.value === "" ? undefined : Math.max(0, v) } : { min: Math.min(240, Math.max(15, v || 30)) }); render(); aviso("Salvo. O cliente já vê."); }
    if (k === "busca") { est.q = el.value.trim(); est.cad = "clientes"; ir("dono/cadastros"); }
    if (k === "add" && el.value) { const v = el.dataset.i.slice(4), c = acha(v), [t, id] = el.value.split(":"), p = t === "p" && g("estoque").find((x) => x.id === id), it = p ? { t: "Produtos", n: p.n, v: p.v } : { t: "Extras", n: serv(id).n, v: preco(id) }; altera(c.id, { add: [...(g("mudou")[c.id]?.add || []), it] }); if (p) s("estoque", g("estoque").map((x) => (x.id === id ? { ...x, q: x.q - 1 } : x))); comanda(acha(v)); render(); }
  }
  const itemM = ([v, t, d]) => `<a href="#dono${v === "dash" ? "" : "/" + v}" data-m="${v}">${ic(d)}<span>${t}</span></a>`;
  const casca = () => `<aside class="lat">${marca}<nav aria-label="Painel">${MENU.map(itemM).join("")}</nav>${troca}</aside><div class="corpo"><header class="topod"><span class="so-m">${marca}</span><label class="busca">${ic("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4")}<span class="sr">Buscar cliente</span><input type="search" placeholder="Buscar cliente" data-i="busca"></label><span class="pill">dados simulados</span><span class="so-m">${troca}</span></header><main id="v" class="dono"></main></div>
    <nav class="barra" aria-label="Painel">${["dash", "agenda", "comandas", "performance"].map((v) => { const m = MENU.find((x) => x[0] === v); return `<a href="#dono${v === "dash" ? "" : "/" + v}" data-m="${v}">${ic(m[2])}<span>${v === "dash" ? "Painel" : v === "performance" ? "Equipe" : m[1]}</span></a>`; }).join("")}<button data-a="d_mais">${ic("M5 12h.01M12 12h.01M19 12h.01")}<span>Mais</span></button></nav>`;
  return { acoes, mudar, casca, tela: (v) => { cache = {}; return (T[v] || T.dash)(); }, qual: (h) => (T[h] ? h : "dash") };
})();
/* Dica ao passar o mouse ou focar em um ponto do gráfico */
{ let d; const mostra = (e) => { const t = e.target.closest?.("[data-tip]"); if (!t) return d?.remove(); (d ??= Object.assign(document.createElement("div"), { className: "dica" })).textContent = t.dataset.tip; document.body.append(d); const r = t.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientX ? e.clientY : r.top; d.style.left = Math.min(innerWidth - d.offsetWidth - 8, Math.max(8, x - d.offsetWidth / 2)) + "px"; d.style.top = Math.max(8, y - d.offsetHeight - 12) + "px"; };
  document.addEventListener("pointermove", mostra); document.addEventListener("focusin", mostra); document.addEventListener("scroll", () => d?.remove(), true); }
