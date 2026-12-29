// Tudo o que muda de uma barbearia para outra fica aqui.
// Fonte: site e Instagram públicos da BragaMen (dezembro de 2026).
// `min` (duração) é ESTIMATIVA nossa, para a agenda funcionar. Confirmar com a barbearia.
window.D = {
  zap: "5583986610100", zapTxt: "(83) 98661-0100", insta: "barbeariabragamen",
  endereco: ["Av. João Maurício, 1079, loja 104", "Wave Mall, Orla de Manaíra", "João Pessoa, PB"],
  mapa: "https://maps.google.com/?q=Av.+Jo%C3%A3o+Maur%C3%ADcio+1079+Wave+Mall+Mana%C3%ADra+Jo%C3%A3o+Pessoa",
  abre: 9, fecha: 20, dias: [1, 2, 3, 4, 5],          // segunda a sexta
  fechados: ["12-25", "01-01"],
  servicos: [
    { id: "corte-barba", n: "Corte + Barba", c: "Principais", min: 60, d: "O completo: corte sob medida e barba com toalha quente.", top: 1 },
    { id: "corte", n: "Corte masculino", c: "Principais", min: 30, d: "Análise de visagismo, lavagem e finalização." },
    { id: "barba", n: "Design de barba", c: "Principais", min: 30, d: "Toalha quente, navalha e bálsamo." },
    { id: "infantil", n: "Corte infantil", c: "Principais", min: 30, d: "Com calma e paciência para os pequenos." },
    { id: "pezinho", n: "Acabamento (pezinho)", c: "Principais", min: 15, d: "Contorno da nuca e das têmporas em dia." },
    { id: "hidratacao", n: "Hidratação capilar", c: "Cabelo e cor", min: 30, d: "Nutrição e brilho para os fios." },
    { id: "selagem", n: "Selagem", c: "Cabelo e cor", min: 90, d: "Menos volume, com efeito natural." },
    { id: "cor-cabelo", n: "Coloração capilar", c: "Cabelo e cor", min: 60, d: "Disfarça os brancos com discrição." },
    { id: "cor-barba", n: "Coloração de barba", c: "Cabelo e cor", min: 30, d: "Tom uniforme, sem parecer pintado." },
    { id: "finalizacao", n: "Consultoria de estilo", c: "Cabelo e cor", min: 30, d: "Aprenda a finalizar em casa." },
    { id: "spa", n: "Spa facial", c: "Rosto", min: 60, d: "Limpeza de pele, máscara e hidratação." },
    { id: "sobrancelha", n: "Sobrancelha", c: "Rosto", min: 15, d: "Desenho natural, só alinhado." },
    { id: "nariz", n: "Higienização de nariz", c: "Rosto", min: 15, d: "Remoção dos pelos com cera morna." },
    { id: "orelhas", n: "Higienização de orelhas", c: "Rosto", min: 15, d: "Limpeza e depilação cuidadosas." },
  ],
  combo: { id: "combo", n: "Combo Experiência", c: "Combo", min: 120, d: "Corte, barba, mini spa facial, massagem capilar e bebida." },
  barbeiros: [
    { id: "roosevelt", n: "Roosevelt", i: "R" },
    { id: "matheus", n: "Matheus", i: "M" },
    { id: "miguel", n: "Miguel", i: "Mi" },
  ],
  // Proposta nossa: a barbearia ainda não divulga planos.
  planos: [
    { n: "Corte", d: "Para manter o corte sempre em dia.", itens: ["Cortes no mês", "Horário preferencial"] },
    { n: "Corte + Barba", d: "O ritual completo, sem pensar em agenda.", itens: ["Cortes e barbas no mês", "Horário preferencial", "Bebida em toda visita"], top: 1 },
    { n: "Barba", d: "Navalha e toalha quente toda semana.", itens: ["Barbas no mês", "Horário preferencial"] },
  ],
};
