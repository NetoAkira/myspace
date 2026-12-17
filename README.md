# Mesa — área de trabalho virtual em 3D

Site conceitual de uma área de trabalho virtual vista em primeira pessoa: a pessoa está sentada diante de uma mesa e interage com os objetos dela. Cada objeto é uma ferramenta de produtividade (pomodoro, música, anotações, tarefas), num visual que mistura 3D com cara de ilustração.

O projeto usa Vite, módulos ES e three.js, sem framework. O protótipo original em arquivo único está guardado em `prototipo/index.html`, como referência visual.

## Como rodar

Precisa do [Node.js](https://nodejs.org/) 22.12 ou mais novo.

```bash
npm install
npm run dev
```

O endereço local aparece no terminal. Para gerar a versão de produção em `dist/` e conferir o resultado:

```bash
npm run build
npm run preview
```

### Publicar no GitHub Pages

O site publicado é a pasta `dist/`, não a raiz do repositório. Em **Settings → Pages**, use **GitHub Actions** como origem, com um workflow que rode `npm ci`, `npm run build` e publique `dist/`. Os caminhos gerados são relativos, então funciona em subpasta.

## O que existe na mesa

| Objeto | Função |
|---|---|
| Despertador | Pomodoro (foco, pausa, pausa longa, durações ajustáveis). O anel do mostrador mostra o tempo restante; os ponteiros mostram a hora real. |
| Player | Sons ambientes gerados no navegador (acordes calmos, chuva, ruído marrom), com volume. A telinha 3D mostra a estação e barras animadas. |
| Caderno | Bloco de notas. O texto aparece escrito à mão nas páginas 3D. |
| Kanban na parede | Colunas A fazer, Fazendo e Feito. Post-its em Feito ficam riscados. |
| Bloco de post-its | Arraste até a parede para criar uma tarefa (ou clique para criar em A fazer). |
| Lixeira | Arraste um post-it até ela, ou até logo acima dela, para apagar. Bolinhas de papel se acumulam dentro. |
| Luminária | Clique para acender e apagar. À noite é a luz principal. |
| Janela | O céu segue a hora real (dia, fim de tarde, noite). Chove quando a estação de chuva está tocando. Ao clicar, abre o WindowSwap numa nova aba para a pausa. |

### Interação

Clicar num objeto aproxima a câmera e abre o painel da ferramenta (à direita no desktop, embaixo no celular). Clicar fora ou apertar `Esc` volta à visão geral.

Atalhos: `1` pomodoro, `2` música, `3` caderno, `4` lista de tarefas, `5` janela, `L` luminária, `Espaço` inicia/pausa o pomodoro com o relógio aberto.

O controle no canto superior direito fixa a iluminação (automático pela hora real, dia, fim de tarde, noite) e liga/desliga os sons de interação.

## Decisões de design

- **Enquadramento:** primeira pessoa, sentado, olhando a mesa de cima em ângulo; leve movimento de câmera seguindo o mouse; zoom suave ao clicar num objeto.
- **Interface:** as ferramentas são painéis HTML ao lado do objeto em foco, não UI 3D, para manter texto nítido, digitação normal e acessibilidade.
- **Estilo:** objetos estilizados feitos com formas simples em código, materiais foscos, paleta pastel (sálvia, rosa antigo, madeira clara, azul-névoa), tinta índigo e letra manuscrita (Caveat) em papéis. A ideia é ficar entre o realista e a ilustração.
- **Cor e pós-processamento:** imagem limpa, sem brilho, desfoque, granulação ou vinheta. Saturação ×1,05 e contraste ×0,90 sobre uma correção de cor própria de cada horário (sombras azuladas de dia, dourado no fim de tarde, azul-noite à noite). Sombras de contato suaves sob os objetos.
- **Ambiência:** vapor na caneca, planta balançando, sons discretos de interação. Partículas de poeira foram testadas e removidas.

## Técnica

- [three.js](https://threejs.org/) r187, instalado pelo npm, com os módulos de pós-processamento de `three/addons`. A versão está fixada no `package.json`.
- O visual foi ajustado no three.js r128, que tratava cor, luz e sombra de outro jeito. `src/core/visual-r128.js` restaura essas regras na versão atual. Se uma atualização do three.js mudar os trechos de shader que ele adapta, o site para com um erro que indica o trecho, em vez de mudar o visual em silêncio.
- Toda a geometria é procedural (primitivas e formas extrudadas); texturas de papel, tela do player, janela e post-its são desenhadas em `<canvas>`.
- Áudio com Web Audio API (síntese, sem arquivos de som).
- Dados salvos no `localStorage` do navegador com o prefixo `mesa:` (tarefas, notas, durações do pomodoro, ciclos do dia, estação e volume, modo de iluminação, luminária, sons, contador da lixeira). Não há backend nem login.

### Organização do código

```
index.html                 estrutura da página e painéis
src/main.js                inicialização e loop de animação
src/style.css
src/core/                  base: cena, câmera, formas, áudio, armazenamento, visual-r128
src/objetos/
  relogio.js               despertador e pomodoro
  player.js                player, estações e painel de música
  caderno.js               caderno e anotações
  janela.js                janela, céu e chuva
  kanban/                  quadro, tarefas, edição no post-it e arraste
  lixeira.js  luminaria.js  caneca.js  planta.js  cenario.js
src/ambiencia/             iluminação por horário e pós-processamento
src/interacao/             mouse, toque, atalhos e foco da câmera
```

## Limitações conhecidas

- **Música:** os sons são gerados em código para não esbarrar em direitos autorais. Para música de verdade, o caminho é usar trilhas com licença livre ou uma integração com serviço de streaming.
- **WindowSwap:** o site bloqueia ser exibido dentro de outros sites (testado com iframe), por isso abre em nova aba. Os vídeos pertencem a quem os enviou e ao WindowSwap; qualquer integração mais profunda pede autorização deles.
- **Celular:** funciona, mas a experiência foi pensada primeiro para desktop.

## Próximos passos sugeridos

1. Refinar as formas: caneca e vaso torneados, post-its com a ponta curvada, páginas do caderno com curvatura, folhas da planta mais orgânicas.
2. Criar uma "janela do mundo" própria, com vídeos de vistas de janelas com licença livre tocando no vidro da janela 3D.
3. Opcional: login e sincronização (por exemplo, com Supabase) para acessar notas e tarefas de qualquer lugar.
