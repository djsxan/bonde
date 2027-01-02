# Bonde

Corrida de rua em 3D pelo Rio de Janeiro, no navegador. Funciona no celular e no computador.

- 9 percursos: Morro, Orla, Linha Amarela, Centro, Lapa, Barra, Rocinha, Floresta da Tijuca e Santa Teresa, com ruas reais e dezenas de caminhos alternativos
- Carreira: 12 corridas, prêmio, conserto, oficina, garagem e rivais que lembram das batidas
- Quatro câmeras, uma delas de dentro do carro, e replay no fim da corrida
- Com amigos: cada um no seu carro, por si ou em equipe
- Peso, freio que trava e aderência diferente em cada piso e na chuva
- 7 carros, peças que caem, drift, nitro, trânsito e briga entre os carros: empurrar, fechar a porta, soltar óleo
- Corrida com até 6 jogadores por código de sala

## Jogar

É um site estático, sem instalação e sem etapa de build. Para publicar no GitHub Pages: Settings, Pages, Deploy from a branch, `main`, pasta `/ (root)`.

Para rodar no computador: `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Com amigos

Quem cria a sala é o anfitrião. A pista e a dificuldade são as escolhidas na tela inicial. Os outros entram com o código ou pelo link do botão Convidar.

- Os aparelhos conversam direto entre si (WebRTC, biblioteca PeerJS). O servidor público do PeerJS só apresenta um ao outro.
- Numa conexão direta, os jogadores da mesma sala podem ver o endereço IP uns dos outros. Jogue com quem você conhece.
- Algumas redes de celular e de empresa bloqueiam conexão direta. Resolver isso exige um servidor de retransmissão (TURN), que ainda não existe aqui.
- O trânsito é próprio de cada aparelho. Carros e óleo na pista são iguais para todos.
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
| `js/floresta.js`, `js/mirante.js` | Horto, Vista Chinesa, Mesa do Imperador e Alto da Boa Vista |
| `js/penha.js`, `js/alemao.js` | Morro: Complexo do Alemão, Serra da Misericórdia, Vila Cruzeiro e Penha, com ruas, relevo e casas reais |
| `js/oeste.js` | Barra e Rocinha: placas de esquina com nome real, voo livre, kitesurf, feirinha e mototáxi |
| `js/garagem.js` | a garagem 3D do menu e da carreira |
| `js/linha.js` | Linha Amarela: placas das saídas, viadutos, passarelas, pedágio e túnel |
| `js/modos.js` | contra o relógio com fantasma, eliminação e passeio livre |
| `js/vida.js` | vida na rua: bares, camelôs, guarda-chuvas, vira-latas, pipas e passageiros do bonde |
| `js/volante.js` | volante e pedais no computador, com configuração guiada |
| `js/teresa.js`, `js/santa.js` | Santa Teresa do Silvestre à Lapa, bondes e paradas |
| `js/clima.js` | horário e chuva |
| `js/estrago.js`, `js/pancadas.js` | vidro trincado, faísca, peça pendurada e o som de cada batida |
| `js/carreira.js` | dinheiro, peças, garagem e memória dos rivais |
| `js/cabine.js` | painel, volante e retrovisor vistos de dentro |
| `js/replay.js` | gravação da corrida e câmeras de beira de pista |
| `js/horizonte.js` | os morros do Rio no fundo, na posição certa |
| `js/choques.js` | colisão entre todos os veículos, inclusive acidentados |
| `js/povo.js` | pedestres que desviam, correm e são atropelados |
| `js/gente.js` | corpos, rostos e roupas das pessoas |
| `js/avaria.js` | carro que quebra e volta |
| `js/capricho.js` | detalhes de perto: casas da Rocinha, prédios, casarões, bares e bancas |
| `js/comercio.js` | lojas do Saara, camelôs, feira do Lavradio e gente no Centro |
| `js/praia.js` | quiosques, postos, ciclovia e feirinha da orla |
| `js/noite.js` | letreiros, fachos de farol e água das poças |
| `js/brasil.js` | Linha Vermelha e Avenida Brasil: traçado e prédios reais |
| `js/avbrasil.js` | placas, passarelas, pontos e marcos da Avenida Brasil |
| `js/eventos.js` | blitz, obra, bloco e dia de jogo fechando faixa ou rua |
| `js/pecas.js` | peças da oficina que aparecem no carro |
| `js/tijuca.js` | dados reais da Volta do Maracanã: ruas, relevo e prédios da Prefeitura |
| `js/maracana.js` | o estádio, o Maracanãzinho, a estação, os trens e o canal |
| `js/bairros.js` | som de cada bairro e eco nos prédios e no túnel, com gravações |
| `js/niteroi.js` | dados reais da Travessia de Niterói: ruas, costa, relevo, lotes e prédios (dados abertos da Prefeitura de Niterói) |
| `js/baia.js` | a Ponte, navios, barca, o museu, Itapuca e Icaraí |
| `js/sinais.js` | sinal de trânsito que abre e fecha, faixa e gente atravessando |
| `js/festa.js` | público na largada e na chegada, paredão e o pódio |
| `js/narra.js` | narração em texto da corrida |
| `js/bairro.js` | as ruas paralelas de perto: toldo, boteco, hortifrúti, moto e gente |
| `js/vivo.js` | reflexo da rua de verdade na lataria e no vidro, na qualidade máxima |
| `js/largo.js` | Canteiros, cafés, bancas, pracinhas e estacionamentos entre a calçada e o prédio |
| `js/rotas.js` | Desenha os caminhos por baixo (galeria, metrô, garagem, mergulhão), por cima (viaduto) e pelas lajes, seguindo a rua real |
| `js/andares.js` | Constrói esses caminhos: rampas, túneis, viadutos, lajes e bocas na praia |
| `js/gravacoes.js` | Gravações reais em domínio público (autores em SONS.md) |
| `js/fita.js` | Toca as gravações: laços, golpes e trechos |
| `js/secreta.js` | Passagens secretas: a construção por fora e por dentro, e as portas que arrebentam |
| `js/vitrines.js` | Pintura das lojas e portarias no térreo dos prédios |
| `js/fundos.js` | Casas, bosques e estacionamentos no miolo vazio das quadras |
| `js/predios.js` | Caminhos por dentro dos prédios da orla: vitrine, garagem, escritório e lajes |
| `js/descida.js` | Pista Descida da Rocinha: a Estrada da Gávea ao contrário, até a praia |
| `js/campeonato.js` | Campeonato: copas, pontos, tabela e rival principal |
| `js/calcada.js` | Objetos da calçada que voam e quebram, vitrine que trinca |
| `js/noturna.js` | Pista Centro à Noite: ruas reais da Lapa ao Castelo, com chuva |
| `js/provoca.js` | Campeonato: falas e jogada própria de cada rival |
| `js/salas.js` | O que existe dentro de cada prédio atravessado, por tema |
| `js/estilo.js` | Estilo de cada carro: rodas, adesivos, escapamento e interior |
| `js/cinema.js` | Cenas da largada e da chegada, gestos dos pilotos |
| `js/elenco.js` | Rosto, roupa e corpo de cada piloto |
| `js/turno.js` | O que muda em cada bairro de manhã, à tarde e à noite |
| `js/fuga.js` | Modo fuga: viaturas, cerco, bloqueios e rotas |
| `js/helicoptero.js` | Helicóptero da polícia, com holofote, no modo fuga |
| `js/humano.js` | Cabeça dos rivais: pressão, erro, bronca, troco e duelo |
| `js/oficina.js` | Elevador, mecânicos e estante de peças da garagem |
| `js/corpo.js` | Pessoas esculpidas: rosto, cabelo, mãos e roupa |
| `js/equipe.js` | Corrida em dupla: ordens e parceiro |
| `js/final.js` | Foto da chegada e melhores momentos |
| `js/gentes.js` | As pessoas da rua já esculpidas, compactadas |
| `js/multidao.js` | Abre as pessoas da rua e escolhe o detalhe pela distância |
| `js/miolo.js` | Motor, bancos, forro das portas, freios e raios das rodas |
| `js/cobertura.js` | cobertura do programa inventado Cidade no Talo: frases da corrida e manchetes |
| `js/tv.js` | televisão da garagem, com estúdio e apresentador próprios |
| `js/quintal.js` | garagem de morro: paredão de som, mesa de plástico, beco, vizinhos e caramelo |
| `js/arma.js` | pistola de quatro tiros em dois pontos do percurso e a viatura que ela chama |
| `js/ocupantes.js` | motoristas e passageiros do trânsito, feitos com as pessoas da calçada |
| `js/fachada.js` | relevo das lojas de perto e mercadoria na calçada |
| `js/rua.js` | fios, postes com transformador e pontos de ônibus com cartaz |
| `js/aguaceiro.js` | cortina de chuva, respingos e guarda-chuvas |
| `js/aberta.js` | Rio Aberto: Santa Teresa, Lapa e Centro num mapa só, com as ruas ligadas |
| `js/livre.js` | rodar livre: trânsito que vira nos cruzamentos, caminho traçado e pontos de corrida |
| `js/mapag.js` | mapa grande e mapinha do Rio Aberto |
| `js/reportagem.js` | equipe de TV na calçada e helicóptero filmando a corrida |
| `js/morro.js` | casas do morro de perto: portas, escadas, lajes, varais, becos e moradores |
| `js/zonasul.js` | Rio Aberto, zona sul: ruas, prédios, relevo e costa do Aterro ao Leblon (cadastro da Prefeitura, DATA.RIO / IPP) |
| `js/aterro.js` | parque do Aterro, passarelas, campos, barcos, Túnel Novo e calçadão de Copacabana |
| `js/lagoa.js` | Rio Aberto, Lagoa: Epitácio Pessoa, Borges de Medeiros, Jardim de Alah e Corte do Cantagalo (cadastro da Prefeitura, DATA.RIO / IPP) |
| `js/gavea2.js` | Rio Aberto, Jardim Botânico, Gávea, Estrada da Gávea (Rocinha), Avenida Niemeyer (Vidigal), Estrada do Joá, Ivan Lins e Avenida do Pepê na Barra: ruas, prédios e relevo do cadastro da Prefeitura (DATA.RIO / IPP) |
| `js/vidasul.js` | zona sul de perto: ciclovia e ciclistas, mesas de bar, feiras, postos e vôlei na praia, quiosques da Lagoa, casas da Estrada da Gávea e a noite (reflexo na água, bar cheio) |
| `js/tutor.js` | dicas da primeira corrida |
| `tex/` | fotos de superfícies: relevo e luz de asfalto, muro, pedra e chão |
| `js/ronco.js` | motor e som ambiente gerados por código |
| `js/real.js` | superfícies: sujeira, janelas com fundo, reflexo, poças, gente andando |
| `js/ruas.js` | desenho e relevo das ruas reais |
| `js/corrida.js` | rivais, trânsito e regras |
| `js/briga.js` | óleo na pista e pneu furado na pancada |
| `js/rede.js` | salas e jogo em rede |
| `js/luz.js`, `js/som.js`, `js/geo.js` | imagem, som e formas |
| `js/main.js` | telas, câmera e controles |

## Dados

O traçado em `js/ruas.js` e o mapa do menu derivam do OpenStreetMap, © colaboradores do OpenStreetMap, sob a licença ODbL (https://www.openstreetmap.org/copyright). Relevo: missão SRTM, NASA.

Prédios com altura, eixos de rua e relevo dos morros em `js/rio.js`, `js/penha.js`, `js/teresa.js`, `js/orla.js`, `js/gavea.js`, `js/barra.js` e `js/amarela.js` derivam de dados abertos do Data.Rio, Instituto Pereira Passos, Prefeitura da Cidade do Rio de Janeiro.

As fotos de `tex/` derivam de texturas do [Poly Haven](https://polyhaven.com), licença CC0: asphalt_02, cobblestone_01, worn_mossy_plasterwall, dirty_concrete, rock_face_03, forrest_ground_01 e red_laterite_soil_stones.
