# Tiny World

**Voe sobre cidades de verdade em pixel art isométrica, direto no navegador.**

### ▶ [Jogar agora](https://elvismoraes.com/tinyworldcity/)

[![Alfama, em Lisboa, desenhada pelo Tiny World](tinyworldcity/img/partilha.jpg)](https://elvismoraes.com/tinyworldcity/)

Ruas, prédios, rios e relevo vêm de mapas abertos. Não há imagens prontas do mapa: o navegador
baixa vetores compactos e pinta cada pedaço da cidade na hora. Não precisa instalar nem criar conta.

*[English below](#english)*

## Cidades

| Cidade | Situação | O que tem |
|---|---|---|
| [Lisboa](https://elvismoraes.com/tinyworldcity/lisboa/) | No ar | 128 mil prédios, as colinas, as duas pontes do Tejo, elétricos, aeroporto e 50 azulejos |
| [Dois Córregos](https://elvismoraes.com/tinyworldcity/doiscorregos/) | No ar | O interior de São Paulo, com Jaú, Pederneiras, Bauru, o Rio Tietê e lavouras |
| [Campinas](https://elvismoraes.com/tinyworldcity/campinas/) | No ar | O caminho do trem do café: Brotas, Rio Claro, Limeira, Americana, Campinas, Viracopos e Jundiaí |
| [São Paulo](https://elvismoraes.com/tinyworldcity/saopaulo/) | No ar | A capital, o ABC, Guarulhos e Osasco: 4,3 milhões de prédios, os dois aeroportos, a Ponte Estaiada e as represas |
| [Santos](https://elvismoraes.com/tinyworldcity/santos/) | No ar | O porto, a orla, Guarujá, São Vicente, Praia Grande, Cubatão, Bertioga, Itanhaém, Peruíbe e a serra do Mar |
| [Vale do Paraíba](https://elvismoraes.com/tinyworldcity/valedoparaiba/) | No ar | Mogi das Cruzes, São José dos Campos, Taubaté, Aparecida, Campos do Jordão e Cruzeiro |
| [Sorocaba e Itu](https://elvismoraes.com/tinyworldcity/sorocaba/) | No ar | Barueri, São Roque, Sorocaba, Itu, Salto, Indaiatuba e Piracicaba |
| [Araraquara e Barretos](https://elvismoraes.com/tinyworldcity/araraquara/) | No ar | São Carlos, Araraquara, Matão, Taquaritinga, Bebedouro e o Parque do Peão |
| [Marília e Araçatuba](https://elvismoraes.com/tinyworldcity/marilia/) | No ar | Garça, Marília, Assis, Ourinhos, Lins, Penápolis, Birigui e Araçatuba |

Todas, menos Lisboa, são entradas para **um mapa só**: quase 25 mil km² contínuos, de Araçatuba e Barretos ao mar e a Cruzeiro,
com mais de 10 milhões de prédios e 245 peças para encontrar. O plano é completar o estado aos poucos.

## Como jogar

No celular, pilote pelo manche na tela. No computador, pelo teclado:

| Tecla | Ação |
|---|---|
| `P` | decolar e pousar |
| `←` `→` | virar |
| `↑` `↓` | subir e descer |
| `1` a `4` | velocidade |
| `5` | cruzeiro, 10×, para ir de cidade em cidade (mapa de São Paulo) |
| `R` · `L` | giro no eixo · looping |
| `V` | trocar de aeronave: biplano, hidroavião ou disco voador |
| `C` | coleção e ranking |
| `N` · `T` | noite · efeito maquete |
| `F` | tela cheia |
| `/` | procurar um lugar |
| `M` | escolher outra cidade |

Em cada lugar histórico gira uma peça da cidade. Entre no círculo dourado para guardar a peça e
ler a história do lugar. A coleção e o ranking ficam salvos só no seu navegador.

## Como funciona

- **Dados:** um pipeline em Python lê os mapas abertos, projeta tudo em metros e grava blocos
  binários de 1 km. O navegador só baixa os blocos que aparecem na tela.
- **Desenho:** Canvas 2D e JavaScript puro, sem framework, sem biblioteca e sem etapa de build.
- **Relevo:** células de 20 m em Lisboa e 40 m em São Paulo, onde vem em folhas de 10 km conforme se voa, e tudo se apoia nele: prédios, ruas, trilhos e aviões.
- **Vida:** carros, trens, barcos, aviões e pássaros são simulados sobre a rede real de cada cidade.

## Rodar no seu computador

```bash
git clone https://github.com/kinucris/tinylisbon.git
cd tinylisbon
python3 -m http.server 8000
```

Abra `http://localhost:8000/tinyworldcity/`. É preciso um servidor: abrir o `index.html` direto do disco não funciona.

## Estrutura

O jogo fica dentro de `tinyworldcity/`; a raiz é a página de elvismoraes.com.

| Caminho | Conteúdo |
|---|---|
| `index.html` | página inicial, em português e inglês |
| `js/` · `css/` | o motor, comum a todas as cidades |
| `<cidade>/cidade.js` | o que é próprio dela: ponto de partida, peça da coleção, bandeira |
| `<cidade>/lugares.js` | os lugares históricos e seus textos |
| `lisboa/data/` · `sp/data/` | os mapas em blocos, o relevo e a rede de ruas e trilhos |
| `sp/estado.js` | o mapa contínuo de São Paulo, comum às entradas `doiscorregos/`, `campinas/`, `saopaulo/`, `santos/`, `valedoparaiba/`, `sorocaba/`, `araraquara/` e `marilia/` |

Este repositório guarda o site publicado. O pipeline que gera os mapas ainda não está aqui.

## Dados e créditos

- Mapas © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), sob a ODbL.
- Relevo: Copernicus GLO-30 © DLR e.V. 2010–2014 e © Airbus Defence and Space GmbH 2014–2018,
  fornecido no âmbito do programa Copernicus pela União Europeia e pela ESA.
- Prédios do interior e da Grande São Paulo: [Overture Maps Foundation](https://docs.overturemaps.org/attribution/) (ODbL), com contornos
  do OpenStreetMap, do Google Open Buildings (CC BY 4.0) e da Microsoft. Na Grande São Paulo, cerca de 43% dos prédios trazem a altura na fonte; as outras são estimadas.
- Mata, lavoura e pasto do interior e da Grande São Paulo: © ESA WorldCover project 2021, com dados Copernicus
  Sentinel modificados (CC BY 4.0). O desenho dos talhões é ilustrativo.
- Inspirado no [tinygyn](https://tinygyn.com), que faz isso com Goiânia.

Encontrou um erro no mapa? O melhor conserto é no próprio
[OpenStreetMap](https://www.openstreetmap.org): a correção entra na próxima geração dos dados.
Para problemas no jogo, abra uma [issue](https://github.com/kinucris/tinylisbon/issues).

O código ainda não tem uma licença de uso definida.

---

## English

**Fly over real cities in isometric pixel art, right in your browser.**
**[Play now](https://elvismoraes.com/tinyworldcity/)**

Streets, buildings, rivers and hills come from open maps. There are no pre-rendered map images: your browser
downloads compact vectors and paints the city as you go. You can fly over Lisbon and over
the countryside of São Paulo state, Brazil, in one continuous map from Araçatuba, Marília and Barretos to the sea at Santos and Peruíbe and up the Paraíba Valley to Cruzeiro, through Dois Córregos, Campinas and São Paulo.

On a phone, use the on-screen stick. On a computer: `P` to take off, arrows to steer and climb, `1` to `4` for speed (`5` to cruise at 10x on the São Paulo map), `R` and
`L` for a roll and a loop, `V` to switch aircraft. Fly into the golden ring over each historic
place to keep its piece and read its story. The home page is in Portuguese and English; the game
itself is still in Portuguese.

To run it locally, clone the repository and serve the folder with `python3 -m http.server`.
Map data © OpenStreetMap contributors (ODbL). Terrain: Copernicus GLO-30. Dois Córregos also uses
Overture Maps buildings and ESA WorldCover 2021.
