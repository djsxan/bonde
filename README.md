# Bonde

Corrida de rua em 3D pelo Rio de Janeiro, no navegador. Funciona no celular e no computador.

- 7 percursos: Morro, Orla, Linhas, Centro, Lapa, Barra e Rocinha, com ruas reais e dezenas de caminhos alternativos
- Dupla no carro: um dirige, o outro atira, conserta e lança o gancho
- 7 carros, peças que caem, drift, nitro, trânsito e briga entre os carros: furar pneu, abrir a mala, soltar óleo
- Corrida com até 6 jogadores por código de sala

## Jogar

É um site estático, sem instalação e sem etapa de build. Para publicar no GitHub Pages: Settings, Pages, Deploy from a branch, `main`, pasta `/ (root)`.

Para rodar no computador: `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Com amigos

Quem cria a sala é o anfitrião. A pista e a dificuldade são as escolhidas na tela inicial. Os outros entram com o código ou pelo link do botão Convidar.

- Os aparelhos conversam direto entre si (WebRTC, biblioteca PeerJS). O servidor público do PeerJS só apresenta um ao outro.
- Numa conexão direta, os jogadores da mesma sala podem ver o endereço IP uns dos outros. Jogue com quem você conhece.
- Algumas redes de celular e de empresa bloqueiam conexão direta. Resolver isso exige um servidor de retransmissão (TURN), que ainda não existe aqui.
- O trânsito é próprio de cada aparelho. Carros, óleo e carga na pista são iguais para todos.
- Duas pessoas podem dividir o mesmo carro: na sala, toque em "Ir com ele".
- Se o anfitrião sair, a sala acaba.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `js/pista.js` | percursos, bairros e atalhos |
| `js/cenario.js` | cidade, mata, relevo e céu |
| `js/carro.js`, `js/lataria.js` | física e desenho dos carros |
| `js/frota.js` | ônibus, caminhões e motos da rua |
| `js/batida.js` | física de acidente: choque, lataria, capotagem |
| `js/centro.js`, `js/marcos.js` | Centro e Lapa em escala 1:1 |
| `js/rio.js` | prédios, ruas e morros reais, em dados compactos |
| `js/orla.js` | Copacabana, Ipanema e Leblon reais, em dados compactos |
| `js/gavea.js` | São Conrado, Rocinha e Gávea reais, em dados compactos |
| `js/horizonte.js` | os morros do Rio no fundo, na posição certa |
| `js/choques.js` | colisão entre todos os veículos, inclusive acidentados |
| `js/povo.js` | pedestres que desviam, correm e são atropelados |
| `js/dupla.js`, `js/gente.js` | atirador, armas, gancho e desenho das pessoas |
| `js/ronco.js` | motor e som ambiente gerados por código |
| `js/real.js` | superfícies: sujeira, janelas com fundo, reflexo, poças, gente andando |
| `js/ruas.js` | desenho e relevo das ruas reais |
| `js/corrida.js` | rivais, trânsito e regras |
| `js/briga.js` | furar pneu, carga da mala e óleo |
| `js/rede.js` | salas e jogo em rede |
| `js/luz.js`, `js/som.js`, `js/geo.js` | imagem, som e formas |
| `js/main.js` | telas, câmera e controles |

## Dados

O traçado em `js/ruas.js` e o mapa do menu derivam do OpenStreetMap, © colaboradores do OpenStreetMap, sob a licença ODbL (https://www.openstreetmap.org/copyright). Relevo: missão SRTM, NASA.

Prédios com altura, eixos de rua do Centro e relevo dos morros em `js/rio.js`, `js/orla.js` e `js/gavea.js` derivam de dados abertos do Data.Rio, Instituto Pereira Passos, Prefeitura da Cidade do Rio de Janeiro.
