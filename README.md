# DOBRA, o site

Uma tira de papel dobrada em sanfona que se abre na horizontal. Three.js, TypeScript e Vite, sem framework de interface.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # checa os tipos e gera dist/
npm run preview  # serve o dist/ final
```

## Antes de divulgar

Os links ficam em `src/config.ts`. O trailer também: vale um arquivo em `public/video/` ou o código de um vídeo do YouTube, que tem preferência. Enquanto `alpha.link` estiver vazio, o final mostra só "Alpha fechado, liberando chaves". A seção do Discord diz que o servidor está em montagem. Com o convite ali, aparecem "Entrar no servidor", o botão no topo e o passo a passo no final. Quando a leva encher, use `alpha.aviso`.
A imagem das redes sociais aponta para o endereço do GitHub Pages. Com domínio próprio, gere com `SITE=https://seu.dominio/ npm run build`.

Para o capítulo Instalar ser verdade, a página do jogo no itch.io precisa de duas coisas: chaves geradas com a opção de serem vinculadas a uma conta (é o padrão), e **um só arquivo** marcado para Windows. Com dois, o app pergunta qual baixar em vez de atualizar sozinho. O link direto para mandar junto com a chave é `…/DobraFPSWebsite/#instalar`.

## A cada versão do jogo

Escreva a nota em `src/notas.ts`, no alto da lista, e envie à `main`. Com `rascunho: true` ela fica guardada sem aparecer. O número no topo do site, o painel e o link final se atualizam sozinhos. Links para o Discord: `…/#notas` abre a mais nova, `…/#notas-0.15.0` abre uma específica.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Números das armas, perfis, mapas, planos | `src/dados.ts` |
| Trajes, lâminas, cores, acessórios, canais do Discord | `src/dados.ts` |
| Passos da instalação pelo app do itch.io | `INSTALAR` em `src/dados.ts`; os desenhos ficam em `src/ui/instalar.ts` |
| Textos das seções | `index.html` |
| Links | `src/config.ts` |
| Cores e estampas de cada capítulo | `FAIXAS` em `src/cena/parede.ts` |
| Quais fotos aparecem e onde | `LARGA` e `EMPE` em `src/cena/fotos.ts` |
| Para onde cada peça vai ao desmontar | `RUMO` em `src/cena/arsenal.ts` |
| Largura e duração de cada seção | `--largura` e `--pino` em `src/estilo.css` |

```
src/
  nucleo/   rolagem (posição e pinos), palco (renderizador, câmera, qualidade), utilitários
  cena/     uma classe por cena 3D, todas com carrega / arruma / passo
  ui/       fichas em HTML, régua, minijogo de colagem, som
tools/      gera public/ a partir do projeto do jogo
```

## Decisões

**Rolagem nativa por baixo.** A página tem altura real e a posição vertical vira posição na tira. Roda, trackpad, teclado e barra de espaço funcionam sem capturar eventos. O custo é uma régua própria no lugar da barra do navegador.

**Uma régua só para HTML e WebGL.** A altura da tela vale 10 unidades no plano `z = 0`, e a câmera anda junto com o trilho de HTML. O texto continua selecionável e indexável, colado na cena. O que está em outra profundidade ganha paralaxe sem cálculo extra.

**Pinos.** `--pino` é o trecho, em alturas de tela, em que a tira para e o progresso continua. É o que desmonta a arma e levanta a maquete. Tudo é função da rolagem: voltar desfaz.

**Sanfona refeita a cada quadro** a partir do centro da câmera, com 72 painéis fixos. O custo não cresce com o tamanho do site.

**Adesivo em pós-processamento.** As armas são desenhadas num alvo à parte e o alfa é dilatado. Contorno correto em qualquer ângulo, por 25 leituras de textura por pixel, só com o arsenal ou as lâminas na tela. Casca invertida seria mais barata, mas quebra em peças com quina viva.

**Biombo dos trajes.** Cada painel soma o passo da rolagem com as voltas dadas por clique. A parte inteira diz a coleção e a fração diz o ângulo, então rolar e clicar nunca brigam. Os personagens são imagens, não modelos: 20 trajes em 1 MB, contra cerca de 20 MB de malha e textura.

**Cor em espaço de tela.** `ColorManagement` desligado: é impressão chapada, e assim as cores batem com o CSS.

## Desempenho

- Primeira tela: página, capa e textura do fundo. O resto chega depois, na ordem da tira.
- Quatro mapas em 1,2 MB, 13 armas em 0,7 MB e três lâminas em 0,35 MB (quantização e meshopt).
- Se o aparelho não acompanha 42 quadros por segundo, a resolução interna cai até 0,8. Sombras ficam desligadas em tela de toque.
- O trailer (28 MB) só baixa depois do clique. Os outros vídeos só tocam dentro da tela. Som só baixa depois do clique no botão.
- `prefers-reduced-motion`: sem inércia, sem voo na abertura, sem balanço. Sem WebGL 2, o conteúdo continua legível em cor chapada.

## Refazer os arquivos de `public/`

Precisa do projeto do jogo, Python com `Pillow`, `opencv-python`, `fonttools`, `brotli` e `bpy`, e `ffmpeg`.

```bash
python tools/01_imagens.py ../DobraFPS ../DobraFPS/Recordings
python tools/02_armas.py ../DobraFPS
python tools/03_mapas.py <Simulador>/dados/mapa   # antes, no Simulador: dotnet run -- mapas dump 1 2 3 ; dotnet run -- salao
node tools/04_empacota.mjs
python tools/05_trailer.py DOBRA-trailer-16x9-v2.mp4
```

Cosméticos: `tools/retratos/zz_laminas.cs` entra em `testes/` do Simulador e grava as lâminas e os acessórios. `corpos.py` e `fotografa.py` refazem os trajes e as armas estampadas com a luz de `Anime.shader`. Depois, `python tools/06_cosmeticos.py ../DobraFPS <peças> <retratos>` e `node tools/04_empacota.mjs`.

Os mapas saem do gerador real do jogo. Para o arquivo ficar leve, o `Obra.cs` copiado pelo Simulador foi alterado em três pontos: sem subdivisão (`grid`), sem chanfro em peças menores que 1,2 m e um terço das folhas das árvores.

## Publicar

`dist/` é estático e usa caminhos relativos: serve em qualquer pasta.

- **GitHub Pages (em uso):** todo envio à `main` compila e publica em https://marcusvrom.github.io/DobraFPSWebsite/. Se a compilação falhar, a versão anterior continua no ar. Pull request só compila.
- **S3 + CloudFront:** `dist/assets/*` pode ter cache de um ano (nome com hash). `index.html` precisa de `no-cache`. Os arquivos de `img/`, `modelos/`, `video/` e `som/` não têm hash: use um dia, ou invalide ao trocar. Mantenha o bucket privado com OAC.

## Créditos

Fontes Dela Gothic One (derivada) e Barlow Condensed, SIL OFL 1.1, licença em `public/fontes/LICENCAS.txt`. Trilhas *Vinco Fresco* e *Cola Quente* (trailer), do próprio jogo. Efeitos montados sobre gravações CC0. Capturas de partidas com bots.
