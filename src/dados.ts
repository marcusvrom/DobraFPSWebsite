/**
 * Conteúdo do site. Os números vêm do código do jogo:
 *   armas   -> Runtime/Catalogo.cs      perfis -> Runtime/Truques.cs
 *   formato -> Runtime/Formato.cs       mapas  -> MARE-ALTA.md, MOINHO.md, LANTERNAS.md
 * Mudou lá, mude aqui.
 */
export type Classe = 'pistola' | 'sub' | 'escopeta' | 'rifle' | 'precisao';

export interface Arma {
  id: string; nome: string; tipo: string; nota: string; classe: Classe;
  preco: number; pente: number; corpo: number; cabeca: number; chumbos?: number;
  /** segundos entre disparos */ cadencia: number;
  /** fração da corrida base */ passo: number;
  /** mira avulsa montada no trilho */ mira?: 'MiraPonto' | 'MiraAnel' | 'MiraVertice';
}

export const CLASSES: Record<Classe, { nome: string; cor: string; tinta: string }> = {
  pistola: { nome: 'Pistolas', cor: '#ff4f8b', tinta: '#d92c6b' },
  sub: { nome: 'Submetralhadoras', cor: '#33dbcc', tinta: '#12a89f' },
  escopeta: { nome: 'Escopetas', cor: '#ffb62e', tinta: '#ee8a12' },
  rifle: { nome: 'Rifles', cor: '#ff753d', tinta: '#dd4b17' },
  precisao: { nome: 'Precisão', cor: '#7a5cf0', tinta: '#5334c4' },
};

export const ARMAS: Arma[] = [
  { id: 'Pulso', nome: 'Pulso', tipo: 'Pistola', nota: 'Sempre com você.', classe: 'pistola', preco: 0, pente: 12, corpo: 26, cabeca: 88, cadencia: .225, passo: 1 },
  { id: 'Clipe', nome: 'Clipe', tipo: 'Pistola', nota: 'Precisa até de longe.', classe: 'pistola', preco: 300, pente: 9, corpo: 34, cabeca: 100, cadencia: .27, passo: .99 },
  { id: 'Grampo', nome: 'Grampo', tipo: 'Pistola automática', nota: 'Esvazia o pente num susto. Só funciona de perto.', classe: 'pistola', preco: 500, pente: 18, corpo: 20, cabeca: 55, cadencia: .082, passo: .98 },
  { id: 'Carimbo', nome: 'Carimbo', tipo: 'Pistola pesada', nota: 'Dois no peito resolvem. Cada tiro precisa contar.', classe: 'pistola', preco: 800, pente: 6, corpo: 56, cabeca: 100, cadencia: .44, passo: .96 },
  { id: 'Reticula', nome: 'Retícula', tipo: 'Submetralhadora', nota: 'Leve e rápida. Eliminar com ela rende o dobro.', classe: 'sub', preco: 1150, pente: 28, corpo: 25, cabeca: 70, cadencia: .076, passo: .92 },
  { id: 'Serrilha', nome: 'Serrilha', tipo: 'Submetralhadora', nota: 'Silenciosa e sem clarão. O traço do tiro quase some.', classe: 'sub', preco: 1500, pente: 24, corpo: 28, cabeca: 80, cadencia: .095, passo: .9 },
  { id: 'Guilhotina', nome: 'Guilhotina', tipo: 'Escopeta de dois canos', nota: 'Dois tiros. De perto, um basta. Errar custa a rodada.', classe: 'escopeta', preco: 900, pente: 2, corpo: 14, cabeca: 20, chumbos: 10, cadencia: .3, passo: .87 },
  { id: 'Picote', nome: 'Picote', tipo: 'Escopeta de bomba', nota: 'Seis cartuchos e um recuo de respeito. Dona dos corredores.', classe: 'escopeta', preco: 1400, pente: 6, corpo: 12, cabeca: 17, chumbos: 9, cadencia: .8, passo: .84 },
  { id: 'Rascunho', nome: 'Rascunho', tipo: 'Rifle de rajada', nota: 'Três tiros por vez, sempre juntos. Preciso para quem tem calma.', classe: 'rifle', preco: 1800, pente: 21, corpo: 30, cabeca: 92, cadencia: .28, passo: .82, mira: 'MiraVertice' },
  { id: 'Vinco', nome: 'Vinco', tipo: 'Rifle automático', nota: 'Faz tudo bem. Controle o recuo em rajadas curtas.', classe: 'rifle', preco: 2700, pente: 24, corpo: 36, cabeca: 100, cadencia: .112, passo: .79, mira: 'MiraPonto' },
  { id: 'Matriz', nome: 'Matriz', tipo: 'Rifle pesado', nota: 'Fura colete e derruba em três. Pesado para correr e difícil de domar.', classe: 'rifle', preco: 3100, pente: 18, corpo: 48, cabeca: 100, cadencia: .135, passo: .75, mira: 'MiraAnel' },
  { id: 'Nanquim', nome: 'Nanquim', tipo: 'Rifle de precisão', nota: 'Luneta sem puxar ferrolho. Dois acertos no peito, sem pausa.', classe: 'precisao', preco: 2800, pente: 8, corpo: 62, cabeca: 100, cadencia: .36, passo: .72 },
  { id: 'Prisma', nome: 'Prisma', tipo: 'Rifle de ferrolho', nota: 'Um acerto no peito quase decide. Entre um tiro e outro, você está exposto.', classe: 'precisao', preco: 3600, pente: 5, corpo: 112, cabeca: 130, cadencia: 1.2, passo: .68 },
];
/** Catalogo.cs: corrida base 8,1 m/s; armas pesadas recuperam 12% do peso. */
export const corrida = (a: Arma) => 8.1 * (a.passo + (1 - a.passo) * .12);

export const ELENCO = [
  { id: 'mica', nome: 'Mica', lado: 'Defesa', nota: 'Mira fria.', texto: 'Contida e precisa. Fala pouco no rádio e acerta de longe.', cor: '#ff4f8b' },
  { id: 'icaro', nome: 'Ícaro', lado: 'Defesa', nota: 'Linha de frente.', texto: 'Firme, de peito aberto. Segura a entrada para o resto do time respirar.', cor: '#ff9d2e' },
  { id: 'kira', nome: 'Kira', lado: 'Ataque', nota: 'Corte limpo.', texto: 'Na ponta dos pés o tempo todo. Quando você ouve, ela já passou.', cor: '#33dbcc' },
  { id: 'nico', nome: 'Nico', lado: 'Ataque', nota: 'Estouro.', texto: 'Ombro solto, tesoura na mão. Entra primeiro e pergunta depois.', cor: '#7a5cf0' },
] as const;

export const FUNCOES = [
  { nome: 'Abrir', icone: 30, cor: '#ff8a3d' }, { nome: 'Enganar', icone: 31, cor: '#b38fff' }, { nome: 'Informar', icone: 32, cor: '#5ee0b8' },
  { nome: 'Segurar', icone: 33, cor: '#ffd42e' }, { nome: 'Apoiar', icone: 34, cor: '#ff80b3' },
] as const;

export interface Truque { nome: string; icone: number; texto: string; resposta: string }
export interface Perfil { nome: string; icone: number; estilo: string; frase: string; funcao: number; armas: string; truques: [Truque, Truque]; combo: string }
const T = (nome: string, icone: number, texto: string, resposta: string): Truque => ({ nome, icone, texto, resposta });
/** Ordem das cartas: uma coluna por função, duas linhas. */
export const PERFIS: Perfil[] = [
  { nome: 'Pyro', icone: 2, estilo: 'Invasor', frase: 'Entra primeiro e tira o rival do canto.', funcao: 0, armas: 'Retícula e Picote', combo: 'Rede + Molotov: quem cai na Rede leva o dobro para sair do fogo.',
    truques: [T('Molotov', 14, 'Tinta em chamas por 5 s. Cruzar o fogo custa perto de 20 de vida.', 'Saia andando. Colete ajuda pouco.'), T('Impulso', 15, '25% mais rápido por 3 s. Solta você da Rede e da Goma.', 'Segure o canto e recue.')] },
  { nome: 'Decoy', icone: 0, estilo: 'Blefador', frase: 'Faz o rival mirar no lugar errado.', funcao: 1, armas: 'Prisma e Vinco', combo: 'Clone + Ratoeira: quem confere o clone pisa na armadilha.',
    truques: [T('Ecos', 10, 'Passos falsos correm por 3 s para onde você olha e terminam com dois tiros.', 'Confira com os olhos antes de virar.'), T('Clone', 11, 'Cópia sua por 25 s. Quem atira nela fica marcado por 4 s.', 'Ele nunca sai de perto do mesmo ponto.')] },
  { nome: 'Inventor', icone: 1, estilo: 'Vigia', frase: 'Vigia uma entrada sem estar nela.', funcao: 2, armas: 'Rascunho e Vinco', combo: 'Sentinela + Goma: o sensor marca quem já está lento.',
    truques: [T('Sentinela', 12, 'Fixe numa superfície. Marca no mapa quem passar a até 12 m.', 'Um tiro, ou passe agachado.'), T('Rede', 13, 'Prende numa área por 2,5 s: ninguém corre, desliza ou escala.', 'Desvie do arremesso.')] },
  { nome: 'Biombo', icone: 6, estilo: 'Muralha', frase: 'Cria cobertura onde não existe.', funcao: 3, armas: 'Nanquim e Matriz', combo: 'Biombo + Fita: cobertura de 15 s para curar em 4.',
    truques: [T('Biombo', 22, 'Folha de 1,8 m que segura tiro e visão por 15 s.', 'Contorne, ou 9 tiros de Vinco.'), T('Dobradura', 23, 'Degrau de 1 m por 45 s. Cobertura baixa, ou impulso para subir mais alto.', 'Quebre com tiros.')] },
  { nome: 'Tinteiro', icone: 8, estilo: 'Estrategista', frase: 'Corta a visão na hora certa.', funcao: 4, armas: 'Vinco e Retícula', combo: 'Borrão + Impulso: a nuvem cobre a corrida.',
    truques: [T('Borrão', 26, 'Duas nuvens de tinta a até 26 m. Duram 8 s.', 'Espere ou atire no meio.'), T('Respingo', 27, 'Estoura em 0,6 s e mancha a tela de quem estiver olhando.', 'Vire o rosto.')] },
  { nome: 'Pipa', icone: 3, estilo: 'Acrobata', frase: 'Ataca de cima e atravessa a rua pelo ar.', funcao: 0, armas: 'Vinco e Grampo', combo: 'Avião + Rajada: o avião mostra quem guarda em cima. Suba mirando.',
    truques: [T('Rajada', 16, 'Vento que sobe 3,2 m por 5 s, para qualquer um. Só você plana.', 'Quem plana cai devagar: acompanhe e atire.'), T('Barbante', 17, 'Corda de até 14 m por 30 s, para cruzar a rua pelo alto.', 'Um tiro corta a corda.')] },
  { nome: 'Origami', icone: 4, estilo: 'Infiltrado', frase: 'Chega por trás sem ninguém ouvir.', funcao: 1, armas: 'Serrilha e corpo a corpo', combo: 'Clone + Folha: o clone puxa o tiro, a folha cruza de lado.',
    truques: [T('Folha', 18, 'Vira papel por 2,5 s: de lado, quase some. Não atira.', 'Mude o ângulo: de frente ele é igual.'), T('Passos de algodão', 19, '8 s sem som de passo, pulo ou slide.', 'Olhe o papel picado no chão.')] },
  { nome: 'Carteiro', icone: 5, estilo: 'Batedor', frase: 'Olha a sala antes e abastece quem entra.', funcao: 2, armas: 'Nanquim e Clipe', combo: 'Encomenda + Fita: vida e colete de volta antes de entrar.',
    truques: [T('Avião de papel', 20, 'Voa 25 m e curva para onde você olha. Marca pessoas e aparelhos.', 'Um tiro derruba.'), T('Encomenda', 21, 'Pacote para o time: 30 de colete e um pente de reserva.', 'Um tiro destrói o pacote.')] },
  { nome: 'Zelador', icone: 7, estilo: 'Armadilheiro', frase: 'Faz cada passagem custar tempo.', funcao: 3, armas: 'Guilhotina e Picote', combo: 'Ratoeira + Molotov: o estalo avisa a hora de lançar.',
    truques: [T('Ratoeira', 24, 'Armadilha no chão: prende por 1,1 s e tira 15 de vida.', 'Atire no vinco do chão ou pule.'), T('Goma', 25, 'Poça de 5 m por 12 s. Ninguém corre nem desliza em cima dela.', 'Pule e corte pela beirada.')] },
  { nome: 'Remendo', icone: 9, estilo: 'Socorrista', frase: 'Conserta o time e limpa o caminho.', funcao: 4, armas: 'Carimbo e Rascunho', combo: 'Borracha + Impulso: apague a armadilha e entre em seguida.',
    truques: [T('Fita', 28, 'Devolve 40 de vida em 4 s, para você ou para o aliado na mira.', 'Pressione logo depois do duelo.'), T('Borracha', 29, 'Apaga truques do rival e solta aliados.', 'Deixe os aparelhos separados.')] },
];

export interface Mapa {
  id: string; nome: string; formato: string; texto: string; jogada: string; ceu: [string, string];
  /** coordenadas do jogo, em metros: x, y, z */ pontos: { rotulo: string; tipo: 'painel' | 'ataque' | 'defesa' | 'marco'; at: [number, number, number] }[];
}
export const MAPAS: Mapa[] = [
  { id: 'mare', nome: 'Maré Alta', formato: '5 × 5', ceu: ['#7fd3ea', '#33b4c9'], texto: 'Bairro de porto em volta de uma fonte. A Ladeira sobe até o Arquivo, a Doca desce até a água.', jogada: 'Domine a Praça e escolha o lado depois.',
    pontos: [{ rotulo: 'A', tipo: 'painel', at: [-30, 1.6, 18.5] }, { rotulo: 'B', tipo: 'painel', at: [28, 0, 13.5] }, { rotulo: 'Ataque', tipo: 'ataque', at: [0, 0, -49] }, { rotulo: 'Defesa', tipo: 'defesa', at: [1, 0, 46] }, { rotulo: 'Praça', tipo: 'marco', at: [1, 3, 0] }] },
  { id: 'moinho', nome: 'Moinho', formato: '5 × 5', ceu: ['#ffc98a', '#f08a4b'], texto: 'Fábrica de papel cortada por um canal. O jogo acontece em alturas: ponte, água, laje e mezanino.', jogada: 'Na água você anda mais devagar e faz mais barulho.',
    pontos: [{ rotulo: 'A', tipo: 'painel', at: [24, 0, 33.5] }, { rotulo: 'B', tipo: 'painel', at: [-27, -1.6, 9] }, { rotulo: 'Ataque', tipo: 'ataque', at: [4, 0, -53] }, { rotulo: 'Defesa', tipo: 'defesa', at: [-11.5, 0, 55] }, { rotulo: 'Canal', tipo: 'marco', at: [10, -2, -6] }] },
  { id: 'lanternas', nome: 'Lanternas', formato: '5 × 5', ceu: ['#c58be0', '#7a4fc4'], texto: 'Vila em noite de festival. Sótãos, telhados e um túnel dão a volta no centro.', jogada: 'Do Telhado, uma janela derruba você dentro do Santuário.',
    pontos: [{ rotulo: 'A', tipo: 'painel', at: [21, 0, 35] }, { rotulo: 'B', tipo: 'painel', at: [-30, 1.6, 3.4] }, { rotulo: 'Ataque', tipo: 'ataque', at: [19, 0, -54] }, { rotulo: 'Defesa', tipo: 'defesa', at: [-9, 1.6, 53.6] }, { rotulo: 'Pátio do Sino', tipo: 'marco', at: [4, 2, 28] }] },
  { id: 'grafica', nome: 'Gráfica', formato: '2 × 2', ceu: ['#f7dfae', '#e9b45f'], texto: 'Galpão de impressão, um painel só no centro. Dez pilhas de papel e nenhum lugar para se esconder por muito tempo.', jogada: 'Rodadas curtas. Combine o lado antes de abrir.',
    pontos: [{ rotulo: 'Painel', tipo: 'painel', at: [0, 0, 0] }, { rotulo: 'Ataque', tipo: 'ataque', at: [0, 0, -17] }, { rotulo: 'Defesa', tipo: 'defesa', at: [0, 0, 17] }] },
];

export const FUTURO = [
  { tipo: 'Modo', nome: 'Duelo 1 × 1', texto: 'Sala privada, revanche na hora, partidas de 3 a 5 minutos.', estado: 'Planejado' },
  { tipo: 'Competitivo', nome: 'Temporada ranqueada', texto: 'Só para o 5 × 5. As faixas: Rascunho, Recorte, Vinco, Origami, Prisma, Holográfico, Obra-Prima e DOBRA.', estado: 'Planejado' },
  { tipo: 'Recurso', nome: 'Replay e jogada da partida', texto: 'Rever o lance que decidiu a rodada, escolher a câmera e guardar o recorte.', estado: 'Em construção' },
  { tipo: 'Mapa', nome: 'Caderno', texto: 'Uma escrivaninha gigante: régua, borracha e um monitor de tubo entre dois painéis.', estado: 'Planejado' },
  { tipo: 'Eventos', nome: 'Modos por tempo limitado', texto: 'Tesouraria, Papelada, Overclock, Uma Chance e Caos Criativo, um de cada vez.', estado: 'Ideia' },
  { tipo: 'Votação', nome: 'O próximo cenário', texto: 'Konbini noturno, Sticker Park vertical ou Arcade 2005. Quem joga escolhe.', estado: 'Ideia' },
] as const;

/* ------------------------------------------------------------------ cosméticos: Resources/Trajes/Catalogo.txt, Inventario.cs e Enfeites/Catalogo.txt */
export interface Traje { id: string; nome: string; tipo: string; texto: string; raridade?: string; sai?: string; parede: [string, string]; /** fundo de cada painel do biombo */ painel: [string, string, string, string]; /** coluna em img/tramas, -1 sem trama */ trama: number }
export const TRAJES: Traje[] = [
  { id: 'original', nome: 'Vista-se <br>para a briga.', tipo: 'Uniforme original', texto: 'Traje, cabelo, lâmina e adesivo mudam só a aparência. Nenhum deles dá vantagem. O rival vê o que você escolheu.', parede: ['#2d2670', '#1b1840'], painel: ['#ff4f8b', '#ff9d2e', '#33dbcc', '#7a5cf0'], trama: -1 },
  { id: 'jornal', nome: 'Edição <br>Extra', tipo: 'Coleção', texto: 'Notícia de primeira página, dobrada à mão. Vem com chapéu de jornal, câmera e credencial.', raridade: 'Rara', sai: 'Vitrine', parede: ['#e2483a', '#b92c26'], painel: ['#efe3ca', '#e4d5b6', '#efe3ca', '#e4d5b6'], trama: 0 },
  { id: 'festival', nome: 'Noite de <br>Festival', tipo: 'Coleção', texto: 'Ondas, lanternas e uma raposa que não tira a máscara.', raridade: 'Épica', sai: 'Vitrine', parede: ['#ffb43a', '#ee8a1f'], painel: ['#3b2778', '#2c1c60', '#3b2778', '#2c1c60'], trama: 1 },
  { id: 'correio', nome: 'Via <br>Aérea', tipo: 'Coleção', texto: 'Entrega urgente, sem escala. Asas de envelope, malote e um avião preso no cabelo.', raridade: 'Rara', sai: 'Passe', parede: ['#74c8f0', '#3b97d8'], painel: ['#fbf3e0', '#f0e3c6', '#fbf3e0', '#f0e3c6'], trama: 2 },
  { id: 'mesa', nome: 'Corte <br>Neon', tipo: 'Coleção', texto: 'A mesa de corte acesa no escuro. Até o cabelo muda.', raridade: 'Lendária', sai: 'Vitrine', parede: ['#262048', '#120f24'], painel: ['#0f4a4c', '#0c3a42', '#4a1c4e', '#3a4a12'], trama: 3 },
];

export const LAMINAS = [
  { id: 'Tesoura', nome: 'Tesoura', texto: 'A que vem com todo mundo. Duas lâminas, um parafuso e nenhuma paciência.', cor: '#ff753d' },
  { id: 'Lua', nome: 'Lua', texto: 'Curva, com argola no cabo. Dá uma volta no dedo antes de parar na mão.', cor: '#ff7762' },
  { id: 'Leque', nome: 'Leque', texto: 'Dois cabos articulados que escondem o fio. Abre com um estalo do pulso.', cor: '#55ecd4' },
] as const;
/** Figurino.cs, dyes e inks140 */
export const TINTAS = [['Original', ''], ['Íris', '#bf6eff'], ['Chiclete', '#ff4796'], ['Solar', '#ffc238'], ['Limão', '#5eff8c'], ['Safira', '#63baff'], ['Tangerina', '#ff7329'], ['Baunilha', '#faf0bd']] as const;
export const BRILHOS = ['Fosco', 'Chama', 'Estelar', 'Plasma'] as const;

/** Ordem das miniaturas em img/pecas, 8 por linha. */
export const PECAS = [
  { nome: 'Cabelo', itens: ['Longo liso', 'Tranças', 'Ondas', 'Chanel torto', 'Coque bagunçado', 'Topete', 'Samurai', 'Espetado', 'Lobo', 'Twists'] },
  { nome: 'Cabeça', itens: ['Boina', 'Laço grande', 'Orelhas de gato', 'Bandana', 'Coroa de dobradura', 'Chifres', 'Boné aba curva', 'Flor de papel', 'Auréola'] },
  { nome: 'Rosto', itens: ['Óculos redondos', 'Óculos escuros', 'Máscara dobrada', 'Brincos', 'Tapa-olho', 'Curativo', 'Pirulito'] },
] as const;
export const ESTAMPAS = [['seigaiha', 'Escamas', 'Vinco', 458], ['recorte', 'Recorte', 'Picote', 347], ['manga', 'Mangá', 'Retícula', 512], ['xadrez', 'Xadrez', 'Prisma', 338]] as const;
/** Ordem de img/adesivos, 4 por linha; a última linha são as danças. */
export const ADESIVOS = ['Koi', 'Onigiri', 'Tsuru', 'Olho', 'Cereja', 'Chama', 'Fita', 'Brilho'] as const;
export const DANCAS = ['Galinha', 'Cobra', 'Onda', 'Pião'] as const;

/* ------------------------------------------------------------------ discord: canais previstos no ROADMAP do jogo (14.2) */
/** quem: 0 Mica, 1 Ícaro, 2 Kira, 3 Nico. cara: 0 base, 1 foco, 2 feliz, 3 dor. */
export const CANAIS: { nome: string; para: string; notas: { quem: number; cara: number; texto: string }[] }[] = [
  { nome: 'avisos', para: 'Versão nova, o que mudou e quando tem partida marcada.', notas: [{ quem: 0, cara: 0, texto: 'Versão nova no ar. Atualize antes de entrar.' }, { quem: 3, cara: 2, texto: 'Mexeram na minha escopeta?' }, { quem: 0, cara: 1, texto: 'Leia o aviso, Nico.' }] },
  { nome: 'achar time', para: 'Falta gente? Chame aqui e entre na sala de voz.', notas: [{ quem: 3, cara: 2, texto: 'Falta um para fechar cinco. Eu entro primeiro.' }, { quem: 1, cara: 0, texto: 'Eu seguro a porta. Quem fica no B?' }, { quem: 2, cara: 2, texto: 'Já estou no B.' }] },
  { nome: 'problemas', para: 'Achou defeito? Conte onde foi e mande um vídeo, se tiver.', notas: [{ quem: 2, cara: 3, texto: 'Fiquei presa numa escada do Moinho.' }, { quem: 0, cara: 0, texto: 'Qual versão? Tem vídeo?' }, { quem: 2, cara: 1, texto: 'Tenho. É constrangedor.' }] },
  { nome: 'sugestões', para: 'Ideias para armas, truques, mapas e modos.', notas: [{ quem: 1, cara: 0, texto: 'Um mapa com menos janelas.' }, { quem: 0, cara: 2, texto: 'Um mapa com mais janelas.' }, { quem: 3, cara: 2, texto: 'Um mapa sem paredes.' }] },
  { nome: 'clipes', para: 'O lance que você precisa mostrar para alguém.', notas: [{ quem: 3, cara: 2, texto: 'Vale clipe em que eu caio?' }, { quem: 1, cara: 2, texto: 'Esses são os melhores.' }, { quem: 2, cara: 2, texto: 'Já mandei três.' }] },
  { nome: 'ateliê', para: 'Suas combinações de traje, cabelo e lâmina.', notas: [{ quem: 2, cara: 2, texto: 'Orelha de gato combina com tudo.' }, { quem: 0, cara: 0, texto: 'Combina.' }, { quem: 1, cara: 3, texto: 'Vocês me convenceram a usar chifres.' }] },
];

/* ------------------------------------------------------------------ instalação pelo app do itch
 * Rótulos entre aspas conferidos no código do app (itchio/itch 26.22, locales/pt_BR.json).
 * Se mudar o canal ou o número de arquivos na página do jogo, reveja o passo 5: a atualização só é automática com um arquivo para Windows. */
export interface Passo { nome: string; texto: string; nota: string; link?: [string, string] }
export const INSTALAR: Passo[] = [
  { nome: 'Vincule a chave à sua conta', texto: 'A chave é um link. Abra no navegador, entre na sua conta do itch.io (criar é grátis) e clique no botão que vincula o jogo a ela. O site está em inglês: procure por <i lang="en">claim</i>.', nota: 'Não poste o link. A chave fica com a primeira conta que vincular.', link: ['Criar conta no itch.io', 'https://itch.io/register'] },
  { nome: 'Instale o app do itch.io', texto: 'Baixe o app no site oficial e abra o instalador com dois cliques. DOBRA roda em Windows de 64 bits.', nota: 'O instalador verdadeiro é assinado por <i lang="en">itch corp.</i>', link: ['Baixar o app', 'https://itch.io/app'] },
  { nome: 'Entre com a mesma conta', texto: 'Abra o app e faça login com a conta que recebeu a chave. É por ela que o app sabe que o jogo é seu.', nota: 'Entrou com outra? O DOBRA não vai aparecer.' },
  { nome: 'Instale o DOBRA', texto: 'No menu do app, abra <b>Biblioteca</b> e procure o jogo em <b>Itens possuídos</b>. Clique em <b>Instalar</b> e escolha a pasta.', nota: 'Não apareceu? Volte ao link da chave e confira se ela ficou vinculada.' },
  { nome: 'Jogue. O resto se atualiza', texto: 'Clique em <b>Iniciar</b>. O app procura versão nova quando abre e a cada meia hora, e instala sozinho. Se o jogo avisar que saiu versão nova, feche e deixe o app trabalhar.', nota: 'Com pressa? Clique no jogo com o botão direito e escolha <b>Verificar atualizações</b>.' },
];
