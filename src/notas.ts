/**
 * Notas da versão. A mais nova vem primeiro.
 * Escreva para quem joga: o que ele vai notar, em uma ou duas frases. Nome de arquivo, assinatura de rede e teste ficam nas ETAPAs.
 * rascunho: true deixa a nota pronta sem aparecer no site; tire quando a versão estiver no itch.io.
 */
export interface Nota { versao: string; data: string; titulo: string; abre: string; aviso?: string; rascunho?: boolean; grupos: { nome: 'Novo' | 'Regras' | 'Armas e mãos' | 'Corrigido'; itens: [string, string][] }[] }
export const NOTAS: Nota[] = [
  { versao: '0.15.0', data: '2026-12-23', titulo: 'Fale, marque e reveja', abre: 'A Colagem ganhou formato de competição e o time ganhou voz. Quem caiu agora entende por quê.', aviso: 'Todo mundo precisa atualizar. Quem ficar na 0.14.9 não entra na mesma sala nem na mesma fila.', grupos: [
    { nome: 'Novo', itens: [
      ['Voz com rádio', 'Segure V para falar com o time. O microfone começa desligado, e o efeito de rádio se ajusta em Ajustes, Voz.'],
      ['Chat e marcas', 'Y escreve para o time, U para todos. O botão do meio do mouse marca um lugar ou um rival à vista. Segure para abrir a roda.'],
      ['Reprise da morte', 'Reveja os 3 segundos anteriores por cima do ombro de quem eliminou você. Espaço pula.'],
      ['Resumo da vida', 'Ao cair, veja quanto dano cada rival causou em você e quanto você causou nele.'],
      ['Tiro que atravessa', 'Papel de até 60 cm e madeira de até 30 cm deixam a bala passar, com menos dano. Escopetas não atravessam.'],
    ] },
    { nome: 'Regras', itens: [
      ['Partida até 13', 'No 5 × 5, os lados trocam depois da 12ª rodada. Na dupla, vence quem fizer 4. Se empatar, uma rodada decide.'],
      ['Cole na área inteira', 'Vale qualquer ponto do chão da área A ou B, sem correr. A Gráfica continua com o painel do meio.'],
      ['Remova em cima da cola', 'Suba nela, mire nela e segure por 2 segundos.'],
      ['Tiro na cabeça é na cabeça', 'O que passa ao lado do rosto agora conta como corpo. O dano das armas não mudou.'],
      ['Mais respiro', 'São 10 segundos entre rodadas e 4,5 para voltar no mata-mata.'],
    ] },
    { nome: 'Armas e mãos', itens: [
      ['As 13 armas foram refeitas', 'Ferrolho, cão e carregador se mexem de verdade, e o estojo salta a cada tiro. Dano e cadência continuam iguais.'],
      ['Quatro miras nos rifles', 'Ponto, Anel, Vértice e Ferro. Cada rifle vem com uma e você troca quando quiser.'],
      ['Arma inteira na tela', 'A coronha aparece em primeira pessoa. Prisma e Nanquim estão maiores e com vidro novo na luneta.'],
      ['Dedos no lugar', 'As mãos envolvem cada arma e o indicador fica no gatilho.'],
    ] },
    { nome: 'Corrigido', itens: [
      ['Tiro na hora do clique', 'Na sala de outra pessoa, seu tiro, sua recarga e sua troca de arma aparecem sem esperar a internet.'],
      ['Pé firme', 'O pé de apoio não escorrega mais ao andar.'],
      ['Cabeça onde ela está', 'A área de acerto acompanha quem olha para cima ou para baixo.'],
    ] },
  ] },
  { versao: '0.14.9', data: '2026-12-19', titulo: 'A alpha começa', abre: 'A primeira versão no itch.io. Até aqui, o DOBRA só tinha rodado entre amigos.', grupos: [
    { nome: 'Novo', itens: [
      ['Fila online', 'Colagem em 5 × 5 ou 2 × 2 e mata-mata. Se faltar gente, os bots completam e cedem o lugar a quem chegar.'],
      ['Sala com código', 'Crie a sala, mande o código e jogue pela internet com quem quiser.'],
      ['Entrar e voltar no meio', 'Quem chega assume o lugar de um bot. Quem cai tem 60 segundos com a vaga guardada.'],
      ['Skins para todos verem', 'O rival enxerga seu traje, cabelo e acabamento. Dá para desligar nas configurações, em Leitura.'],
    ] },
    { nome: 'Regras', itens: [
      ['Gráfica mais fechada', 'Duas pilhas novas cortam a visão direta entre as saídas dos times.'],
    ] },
  ] },
];
