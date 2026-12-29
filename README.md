# BragaMen Club: protótipo de agendamento

**Protótipo de demonstração. Não é o site nem o app oficial da BragaMen.** Nenhum agendamento é enviado; tudo fica só no aparelho de quem testa.

- **Site** (computador e celular): `index.html`
- **App** (celular): `app/`
- **Trocar serviços, barbeiros, horários e endereço:** `assets/dados.js`

Serviços, barbeiros, endereço e horário vêm do site e do Instagram públicos da barbearia. A logo foi vetorizada a partir da oficial.

## A confirmar com a barbearia
- Preços (hoje "sob consulta") e duração de cada serviço (hoje estimada por nós)
- Se abre aos sábados (o site informa só segunda a sexta)
- Clube de assinatura: é uma proposta nossa, sem valores
- Fotos do salão e da equipe

## Versão do dono

O seletor **Cliente / Dono** está no site e no app. O painel fica em `assets/painel.js` e `assets/painel.css`.

- Lê e grava a mesma agenda do cliente, no mesmo navegador. Não há servidor: outro aparelho não vê os dados.
- Não tem login. Em um sistema de verdade, o painel precisa de senha e de permissões por pessoa.
- Movimento passado, clientes, preços, contas, comissões, estoque e assinantes são simulados.
- Preço ou duração salvos em Cadastros aparecem na hora na versão do cliente.
