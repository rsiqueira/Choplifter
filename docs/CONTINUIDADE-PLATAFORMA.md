# RIG 02 · Continuidade da plataforma 3D

Registro de 23/12/2026. Base de código inspecionada em `23e47b7`, branch `main`. Este documento resume o histórico disponível e o código local. A publicação e a aparência de cada cena em cada dispositivo precisam de verificação própria. As imagens antigas registram momentos do desenvolvimento.

**Leia também** [Memória das fotos e vídeos](MEMORIA-REFERENCIAS-RIG02.md) para recuperar as 12 missões sugeridas, comentários técnicos, números ilustrativos e imagens anteriores. O arquivo inclui o caminho da conversa ilustrada local.

## Leia primeiro

Rodrigo Siqueira quer uma apresentação comercial que dê vontade de explorar. A mesma plataforma mostra um passeio cinematográfico em 3D de verdade, exploração livre, Digital Twin, aplicações de IA e treinamento. O público inclui arquitetos, estúdios de modelagem e clientes de outras indústrias. O argumento comercial é que o estúdio pode oferecer também a integração do modelo com dados, simulação, assistência e treinamento com Astra. Usar linguagem acessível e começar pela experiência visual.

A RIG 02 é uma semissubmersível fictícia. Mistura referências de unidades diferentes, inclusive P-51 e FPSOs P-70 e P-77. Os dados, a IA e a manutenção são simulações locais. Rodrigo autorizou explicitamente usar respostas pré-programadas. Não prometer telemetria de produção, diagnóstico validado, réplica fiel de um fabricante ou treinamento certificado.

**Ponto de retomada** — A abertura melhorou. A última mensagem foi “recarreguei agora em 12 segundos foi!”, sobre quando aparecem as sombras. Na execução anterior foram 30 s. Rodrigo prefere movimento fluido desde o começo e aceita ver a plataforma sem acabamento por alguns segundos. O pedido atual é guardar contexto. A lista abaixo não autoriza iniciar todas as ideias nem publicar.

## O que ficou para depois

| Estado | Tema | Próximo passo útil |
|---|---|---|
| Aberto e prioritário se voltarmos à performance | Variação de 12 a 30 s para sombras | Identificar qual etapa espera e qual trabalha. Medir também clique imediato em Iniciar passeio e entrada na CCR. Preservar a fluidez conquistada. |
| Ideia para depuração | Progresso no painel `?` | Mostrar etapa atual, tempo por etapa, tarefas concluídas/total onde existir contagem real, espera por quadros estáveis ou GPU. Hoje já há FPS, tempo total e instante das sombras. |
| Adiado a pedido | Animação nos monitores da sala | O passeio é rápido demais para notar. Manter painéis variados e estáticos no passeio. Se voltar, testar só em exploração próxima, com atualização econômica. O histórico dinâmico do Twin é outra função. |
| Parcial | Realismo das pessoas | Houve revisões de postura, mãos, rosto e gestos. Rever mãos no tablet e no mouse, articulações, uniforme e silhueta sentada em close. Comparar com imagens 32–35 antes de mexer. |
| Parcial | Fidelidade das bombas 1 a 4 | Referência visual de bomba de processo OH2, tipo Sulzer OHH. Não há correspondência verificada com equipamento do cliente. Pedir fotos, escala, desenho e ficha se uma réplica for contratada. A NASH surgiu como pergunta, sem escolha desse fabricante. |
| Conferir no navegador | Artefatos visuais históricos | Usar o índice 22–38 como lista de regressão. Conferir também H do navio de longe, estrelas pequenas sem cintilar, brilho de nomes à noite, sombras e reflexo lunar. Não tratar todos os prints como bugs atuais. |
| Conferir com áudio | Mar e sincronização | Rodrigo quer mar orgânico, menos chiado, mais baixo no alto, carretel audível, buzinas junto aos navios e fade final. Ouvir após saltos no slider e em computador lento. |
| Se for necessário apresentar números | Peso por tipo de recurso | Medir o HTML atual, parcelas embutidas e transferência comprimida. A cena é procedural. Não somar o renderizador novamente ao tamanho do Three.js. |
| Futuro comercial opcional | POC com dados reais | Começar pela P-202 em leitura, com identificação de ativo, unidades, timestamps, qualidade, histórico, dados ausentes e limites validados pelo cliente. Separar observação, hipótese e confirmação humana. |
| Antes de compartilhar uma versão nova | Conferir publicado versus local | Há pedidos históricos de publicação. Não presumir que o servidor já tenha as últimas otimizações. Fazer deploy só mediante pedido e conferir o resultado. |

### O que não encontrei modelado como ambiente ou experiência completa

- Sala de música acústica, banda, guitarra, bateria, teclado, baixo e percussão. Rodrigo se animou especialmente com essa descoberta.
- Vestiário com armários azuis, circulação dos alojamentos e interior do camarote com dois beliches. Refeitório, enfermaria e academia também aparecem como referências no catálogo anterior.
- Reprodução integral do painel físico de emergência Altus e da tela de comunicação redundante. Há sinalização, alarmes e telas inspiradas no material. Não há uma lógica real de parada da unidade.
- Laboratório e missão “Da coleta ao laboratório”. A amostragem com líquido no recipiente existe. Acompanhamento da amostra até uma análise seria uma extensão.
- Embarque e lançamento completos da baleeira, visita a todos os compartimentos e reprodução integral de uma plataforma específica. A baleeira já tem interior visível.
- Integrações com sensores reais, APIs industriais, IA conectada e ordem de serviço externa. São possibilidades de produto.

Essas são lacunas em relação às referências e ideias, sem compromisso de construir tudo. A sala de treinamento com público foi excluída do passeio por escolha estética. O modo Treinamento continua importante. Os sete itens recuperados são telemetria clicável, vista explodida, assistente com câmera, mapa de saúde, treinamento avaliado, exploração em primeira pessoa e clima.

### Sugestões adicionais após a revisão das fotos e vídeos

Ideias para avaliar com Rodrigo. Algumas ampliam modelos existentes. As referências visuais estão no catálogo `docs/plataformas.html`. Os movimentos de câmera, personagens e modos de visualização abaixo são propostas criativas.

**Primeira sugestão para o passeio — Avenida Brasil.** Inspirada na passarela da P-77, seria uma passagem industrial longa e coberta, com faixa verde, setas brancas, marcações amarelas, luminárias e tubulações suspensas. A câmera passaria à altura dos olhos. Dois trabalhadores de macacão laranja viriam em sentido contrário para dar escala. Pelas laterais, o mar e a luz do sol entre as vigas, com sombras compridas atravessando o piso.

| Outras cenas e detalhes | O que mostrar |
|---|---|
| Sistema de ancoragem | Correntes de elos gigantes sobre guias amarelas junto ao costado, desaparecendo nas profundezas. |
| Corredor de válvulas | Fileiras de volantes, instrumentos, etiquetas e tubos identificados, com iluminação alinhada no teto. |
| Bandejas de cabos | Feixes paralelos junto às paredes, curvas de 90° e descidas entre níveis. |
| Estação de abastecimento do helicóptero | Armário JET A-1 visto junto ao helideque, complementado por mangueiras enroladas e instrumentos. |
| Passarela circular do guindaste | Plataforma de manutenção em volta do pedestal, com escadas, guarda-corpos, painéis e cabos. |
| Comunicação externa | Duas cornetas em direções diferentes, caixas elétricas, sinalizadores e cabos aparentes. |
| Laboratório de petróleo | Bancadas, vidrarias, amostras de várias tonalidades e instrumentos de análise para continuar a cena da coleta. |
| Sala de música | Trabalhadores tocando juntos na folga, com os instrumentos das imagens 07–10. |

**Experiência educativa independente — Da rocha à plataforma.** Depois do encontro com o ROV, acompanhar um duto na descida até a luz natural desaparecer. Os faróis revelam os equipamentos e as linhas no leito marinho. Passar para um corte geológico ilustrativo através das camadas de rocha e sal até o reservatório. Ampliar os poros conectados da rocha, mostrar o petróleo entre eles e acompanhar o percurso de volta à plataforma. Sinalizar a mudança de escala e distinguir o corte didático de um poço real.

**Três demonstrações de Digital Twin para outras indústrias**

- **Inspeção por drone** — aproveitar o drone existente para percorrer a estrutura e destacar uma região com corrosão simulada.
- **Visão térmica** — alternar a visualização das bombas para um mapa de temperaturas simulado e localizar o componente superaquecido.
- **Visão de raio X** — tornar a estrutura semitransparente e animar o fluxo dos fluidos pelas tubulações.

## Abertura e performance

1. A capa começa com oceano e céu em WebGL, com continente distante. A câmera recua e sobe para revelar a plataforma, depois orbita devagar em sentido anti-horário. O recuo dura cerca de 6,4 s após a preparação inicial. Não confundir isso com o tempo desde a navegação. O dourado de abertura e o mar diurno do passeio usam o mesmo sistema sob iluminações diferentes.
2. A imagem fixa de baixa resolução seguida de salto foi rejeitada. A presença de arquivos `sunset*.webp` na árvore não significa que a abertura atual seja um vídeo ou foto parada. Não voltar a bloquear a câmera para preparar tudo. A fachada, o radar e o helideque podem aparecer simplificados antes dos detalhes.
3. Em `scene.js` procurar `openingDetail`. Materiais simples, cilindros reduzidos e detalhes adiados permitem iniciar mais cedo. Há preparação assíncrona quando suportada, tarefas em tempo ocioso, checagem de GPU e aplicação progressiva em órbita. Sombras chegam no fim. A fila exige três quadros consecutivos abaixo de 42 ms. Uma máquina lenta pode permanecer na prévia por tempo indeterminado. Ao trocar de modo, `finish()` restaura referências sem drenar toda a fila no clique.
4. `735bc37` introduziu simplificações e testes isolados. `3df850d` escalonou acabamentos e espera da GPU. `23e47b7` adicionou Tempo total e Sombras ao `?`. O primeiro usa o relógio da página, inclusive antes de abrir o painel. O segundo registra o primeiro quadro da capa renderizado com sombras habilitadas. Não mede apresentação física no monitor. Sair da capa cedo pode impedir o registro.
5. Rodrigo observou antes quedas de 60 para 2 FPS na passagem radar/heliporto, engasgos ao começar a órbita, demora no clique de início e no corredor. Depois relatou melhora, estimou 15 s para sombras e mediu 30 s e 12 s. Cache, carga do computador e ritmo da fila são hipóteses. Não afirmar causa sem isolar. Houve alterações concorrentes em outra aba tmux, inclusive a 51. Consultar o Git antes de atribuir regressões.

**Método preferido de Rodrigo** — Começar pela câmera com uma referência mínima. Acrescentar mar, geometria e acabamento em grupos. Se travar, dividir o grupo ao meio e repetir. Comparar execuções frias e recargas com mesma resolução e GPU. Registrar tempo até movimento, primeira parte visível, órbita, sombras, latência do clique, pior quadro e quantos passam de 50/150 ms. A média de FPS esconde pausas.

Em ensaio anterior com renderização por software, antes do último escalonamento, foram observados 0, 0, 13 e 16 intervalos acima de 150 ms em 64 intervalos nos modos `reference`, `sea`, `geometry` e `full`. A janela curta não cobria toda a órbita. Não extrapolar para o computador do usuário. Repetir com `orbit` e GPU real antes de concluir. Compilação assíncrona não garante que criação de objetos, envio de texturas e primeira utilização sejam gratuitos.

## O que já existe

### Passeio em plano contínuo de 10 minutos

Tempos aproximados no slider atual. O passeio destaca as cenas mais bonitas. Evitar paradas em telas, no rack ou em sala de aula.

| Tempo | O que procurar |
|---|---|
| 0:00–0:22 | Helicóptero chega em voo, pousa por volta de 0:09. Câmera acompanha o caminho de desembarque pelo helideque e sobe a escada de frente. |
| 0:22–0:38 | Corredor, porta com visor e entrada da CCR. Passagem pelas cadeiras, operadores, telas diferentes e rack de vídeo. Vira à esquerda e sai pela porta estanque com volante e travas. |
| 0:45–1:05 | Torre de comunicação, radar giratório, domos, área de carga, galeria elevada com acesso, motores e bombas, amostragem de petróleo no vidro. |
| 1:16–1:35 | Área dos risers e umbilical, baleeira com janelas, bancos, cintos e comando. Transição pela linha d’água com ar e água simultâneos. |
| 1:35–2:39 | Peixe curioso, ROV com faróis e dois braços, dutos com desgaste e abraçadeiras, descida a cerca de 82 m em 2:08, perda de luminosidade, vista sob o casco em 2:19 e subida. Verificar oclusão dos raios e gotas já na parte emersa, secando rápido. |
| 2:43–3:29 | Guindaste com carga suspensa e leve balanço, carretel, engrenagens, cabo guia e mangote laranja até o petroleiro. |
| 3:46–4:20 | Entardecer, fogo do flare junto à estrutura e chegada da noite. |
| 4:20–5:26 | Decolagem, acompanhamento aéreo, pouso no navio menor em 4:46 e reenquadramento da plataforma entre os navios. |
| 5:26–8:16 | Volta em sentido horário pelo guindaste e helideque. Noite escurece gradualmente com leve luar sobre o mar. |
| 8:16–10:00 | Enquadramento fixo com mar e chama em movimento. Menu retorna em 8:40 sem desfazer a noite. Uma janela do Alvorada apaga em 9:00. Áudio desvanece nos últimos quatro segundos. |

**Duas armadilhas de continuidade**

- Em `traffic.js`, HORIZONTE é o petroleiro vermelho, ALVORADA recebe o pouso final e MAR AZUL é o apoio azul de suprimentos. Mensagens e textos antigos chamam o vermelho de MAR AZUL. O trecho reto e aberto do apoio mostrado na imagem 30 é a popa. Os 90 m são referência da transferência para o petroleiro. Não aplicar essa distância a todos os navios.
- O mergulho foi estendido. Em `tour.js` distinguir o relógio visível `time` do relógio de eventos `t = time - 36 * clamp((time - 115) / 42, 0, 1)`. As buzinas pedidas originalmente para 2:10 e 3:03 correspondem agora a cerca de 2:46 e 3:39. A mais grave se repete após uma pausa de 2 s. Conferir em relação à imagem antes de mudar.

Os dez destaques pedidos estão representados no passeio — guindaste, baleeira, flare, carretel, amostragem, bombas, torre, carga, ROV e porta estanque. O nível de interação varia. A galeria elevada faz o papel da casa de bombas. Não pressupor uma simulação física completa.

### Controles e outras experiências

- Capa dourada com Iniciar passeio, Explorar, Digital Twin, IA e Treinamento. Português e inglês. Crédito de Rodrigo Siqueira com LinkedIn e InBot. Em telas estreitas conferir o menu disponível.
- `F` tela cheia, `?` diagnóstico, `T` traçado da câmera, espaço ou `P` pausa, botão de reprodução, som, slider com tempo e capítulos. Arrastar muda o olhar com retorno suave e a roda aproxima/afasta. Evitar pausa deliberada ao perder foco. O navegador pode limitar abas em segundo plano.
- Explorar permite caminhar com WASD na região helideque/CCR e na galeria das bombas. A versão interativa separada inclui exercícios de helicóptero, drone e ROV.
- Digital Twin começa guiado, com explicação para outros setores, legendas, cursor, capítulos e pausa. Mapa com oito ativos — P-201 a P-204, amostragem AM-01, guindaste GR-01, radar RD-01 e flare FL-01. Revisar também navegação manual, voltar pelo navegador e saída da vista explodida.
- P-202 demonstra vibração RMS, temperatura do mancal, vazão, rotação, sucção e descarga, históricos simulados, ajuda contextual e aproximação animada dos manômetros com ponteiros. Vista explodida destaca motor, acoplamento, eixo, rolamento, selo mecânico, rotor e carcaça. A sequência remonta, retorna, mostra guindaste, assistente e treinamento.
- IA abre uma galeria ilustrada em 3D. Evitar receber o visitante com uma bomba vibrando e uma tela técnica. Exemplos de alerta, consulta operacional, manutenção preditiva, análise de impacto, consulta técnica e tutoria. Perguntas selecionáveis e respostas simuladas. A ideia é explicar o significado dos dados e possíveis próximos passos.
- Treinamento usa a anomalia da P-202. O roteiro passa por alerta, confirmação, liberação simulada, inspeção, substituição do rolamento, teste e fechamento da OS 042. Há prática e avaliação. A vibração é um indício na narrativa. A inspeção confirma a causa no cenário. Não usar o roteiro como instrução de manutenção real.

## Imagens enviadas e fontes

A coleção completa tem 98 ocorrências e 95 imagens distintas. As primeiras 60 aparecem no [índice A01–A60](MEMORIA-REFERENCIAS-RIG02.md). Abaixo estão os 38 anexos finais, 36 imagens distintas. Os pares 32/33 e 36/37 são idênticos byte a byte. Cópias locais no dragon, fora do Git e da publicação. Em outra máquina, transferir a pasta à parte se precisar dos pixels. O sufixo retém o identificador do arquivo original.

```
/home/rodrigo/projects/pessoal/choplifter/previas/referencias/conversa-rig02/
```

Há também um catálogo anterior em `docs/plataformas.html`, com notas de outras conversas e vídeos, inclusive referências de helicóptero, P-51, P-70 e P-77. Renders de desenvolvimento ficam em `previas/passeio/` na pasta de trabalho. Não confundir esses renders com anexos de Rodrigo.

Na captura recuperada A60-S9pir4.png, Rodrigo transcreveu “Falha de comunicação com o host”, “Defeito no Driver de comunicação” e “Defeito Posição 2J1B 00 Canal 2” do sumário de alarmes. Último código incerto.

### 01 a 21 · Referências reais do passeio do Manual do Mundo

```
https://www.youtube.com/watch?v=vOuuZJ5d4Ks
```

| Arquivo | Conteúdo |
|---|---|
| 01-k17jB1.png | Sumário de Comunicação do Projeto Pré-Sal, redundância MCS/EPU A e B, aviso SQL |
| 02-X8M9fc.png | Indicador de 40,8 °C na chegada. A legenda cita 65 °C na origem |
| 03-EUbG4F.png | Tendências em fundo escuro, séries coloridas, cursores e horários |
| 04-GhUbVh.png | Painel vermelho em detalhe, com ESD-2, 3P, 3T e 4 |
| 05-lPgkon.png | Vista geral do painel Altus com botoeiras |
| 06-WU6Xc9.png | Porta metálica, placas de zona e de manter fechada, telefone ao lado |
| 07-a1MB72.png | Letreiro da sala de música e guitarra |
| 08-YlWoxQ.png | Ensaio com bateria eletrônica, teclado e baixo |
| 09-m4etPh.png | Detalhe da guitarra e uniforme laranja |
| 10-Qz2Xxw.png | Percussão de mão |
| 11-fuVgHH.png | Vestiário com armários azuis, bancos de madeira e pia de inox |
| 12-bnF9dP.png | Corredor de camarotes, corrimãos e silêncio para quem dorme de dia |
| 13-R6bAGa.png | Camarote de quatro camas, beliches, cortinas, mesa e roupa de cama azul |
| 14-8NkIX3.png | Porta estanque com volante, engrenagem, hastes e travas |
| 15-7t02Na.png | Baleeira laranja nº 4 e turcos amarelos |
| 16-L20uiM.png | Interior da baleeira com assentos azuis e cintos de duas cores |
| 17-RYAXGU.png | Posto de comando com timão, rádio, bússola e manete |
| 18-1d84BD.png | Instrumentos cromados, indicadores e chave da baleeira |
| 19-moqnQx.png | Convés visto do alto, contêineres, tambores, sacos e bandejas de tubulação |
| 20-5GmIPq.png | Guindaste içando suprimentos sobre o mar |
| 21-nDJJBJ.png | Torre, mastros listrados, antenas e domos brancos |

### 22 a 38 · Capturas do protótipo, em versões anteriores

| Arquivo | Detalhe sinalizado |
|---|---|
| 22-XV0dHl.png | Entrada CONTROLE, janelas, corredor e piso junto ao helideque |
| 23-jGyuQB.png | Peixe estilizado e dutos lisos ao fundo |
| 24-qlKpDw.png | Linha d’água neon e parte emersa da lente ainda seca |
| 25-RAb4fR.png | Radar aparentemente flutuando, acesso ausente à plataforma da torre |
| 26-Ej1Uzw.png | Piso inferior hachurado por superfícies sobrepostas. Degrau zero também relatado |
| 27-TYQU2G.png | Tampas dos tambores piscando |
| 28-Y3KPvj.png | Domos brancos e dúvida sobre esfera versus malha geodésica |
| 29-VF50HA.png | Rack VÍDEO / 01–04 antes da saída |
| 30-6KU2eA.png | Popa aberta do apoio com contêiner de suprimentos, chamada de “sem frente” |
| 31-2abVi5.png | Porta CCR 02, visor circular, batente e equipamento vermelho simples |
| 32-0rki1t.png | Operador com tablet, mãos, dedos, nariz e headset |
| 33-1SARwA.png | Segunda captura do operador com tablet |
| 34-7wFJGo.png | Guindaste amarelo do petroleiro à noite |
| 35-hvAXDA.png | Operadores sentados com aspecto de “Playmobil” |
| 36-kc1sdw.png | Abertura dourada e emendas retangulares no mar |
| 37-CtU080.png | Segunda captura das emendas no oceano |
| 38-wTsNxS.png | Raios subaquáticos parecendo nascer sob um casco opaco |

Na imagem 28, os domos usam `SphereGeometry` em `scene.js`. É uma primitiva que o Three.js converte em triângulos. Comparar custo por quantidade de vértices, triângulos e chamadas de desenho para a mesma qualidade visual.

Outros links enviados por Rodrigo, primeiro a dúvida sobre bombas e depois uma referência estética para o acabamento dos dutos. O segundo é uma miniatura externa que pode expirar.

```
https://www.nashpumps.com/pt-br/industries/oil-and-gas/offshore-platforms-fpso/
https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHy2-k4-vRqDaQ9mUI4TL4F6CI1XTu-TUjiafSac6KUCAl-wHKQP60douL&s=10
```

## Mapa para o próximo chat

Pasta de trabalho, repositório Git e fontes, nessa ordem.

```
/home/rodrigo/projects/pessoal/choplifter
/home/rodrigo/projects/pessoal/choplifter/jogo
/home/rodrigo/projects/pessoal/choplifter/jogo/offshore/3d
```

| Arquivos em `offshore/3d` | Onde procurar |
|---|---|
| `scene.js`, `graphics.js`, `weathering.js` | Montagem procedural, abertura progressiva, renderização, materiais e desgaste |
| `tour.js`, `environment.js` | Câmera, eventos, som, mar, céu, noite e mergulho |
| `aircraft.js`, `traffic.js`, `equipment.js`, `operations.js` | Voo, embarcações, máquinas, carga, baleeira e amostragem |
| `control.js`, `instruments.js` | CCR, pessoas, instrumentos, dashboards e vídeo. A capa inclui duas imagens de CFTV pré-renderizadas |
| `hub.js`, `pump.js`, `twin.js`, `ai-gallery.js` | Navegação, visita guiada, ativos, bomba, treinamento e galeria |
| `index.html`, `shortcuts.js`, `language.js`, `portable.cjs` | Interface, atalhos, idiomas e geração dos HTML portáteis com Three.js 0.160.1 |

Trabalhar nas fontes. Os três comandos Node abaixo geram respectivamente `Plataforma.html` (capa pública local), `Passeio-Rig-02.html` (passeio direto) e `Rig-02-3D.html` (interativo). Gerar apenas a variante pertinente.

```bash
cd /home/rodrigo/projects/pessoal/choplifter
git -C jogo status -sb
git -C jogo log -5 --oneline
node jogo/offshore/3d/portable.cjs --cover
node jogo/offshore/3d/portable.cjs --tour
node jogo/offshore/3d/portable.cjs
```

Testes por área, a partir da pasta de trabalho no dragon. No Sunfyre remover o prefixo. Seguir as instruções AGENTS vigentes, inclusive sobre alterações simultâneas e publicação.

```bash
pesado_em_sunfyre node jogo/offshore/3d/intro.test.cjs
pesado_em_sunfyre node jogo/offshore/3d/cover.test.cjs
pesado_em_sunfyre node jogo/offshore/3d/opening-bench.cjs orbit
pesado_em_sunfyre node jogo/offshore/3d/hub.test.cjs
pesado_em_sunfyre node jogo/offshore/3d/twin.test.cjs
pesado_em_sunfyre node jogo/offshore/3d/ai-gallery.test.cjs
pesado_em_sunfyre node jogo/offshore/3d/missions.test.cjs
```

Endereços de referência para conferir a publicação quando solicitado.

```
https://js.do/3d/plataforma/
https://js.do/3d/plataforma/?lang=en
https://js.do/3d/plataforma/#passeio
```
