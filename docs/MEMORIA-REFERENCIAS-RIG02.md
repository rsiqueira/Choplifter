# RIG 02 · Ideias e explicações recuperadas da conversa com fotos

Complemento de [Continuidade da plataforma](CONTINUIDADE-PLATAFORMA.md). Reconstrução a partir das mensagens de Rodrigo e respostas do assistente de 22/12/2026, incluindo os comentários intermediários sobre as capturas. Os números e identificações abaixo reproduzem o contexto da conversa, sem nova pesquisa ou validação técnica. São referências para uma demonstração fictícia. Não usar como especificação de engenharia, diagnóstico ou procedimento de emergência.

## Como reencontrar o que foi dito

A memória local preserva 222 mensagens visíveis do trecho que vai da proposta de passeio automático até a identificação do vídeo do Manual do Mundo. São 85 comentários intermediários, 40 respostas finais e 97 mensagens de Rodrigo. As imagens aparecem no ponto da conversa em que foram enviadas. Para consultar em um novo chat, procure por uma expressão ou pelo nome do PNG. O trecho termina antes das revisões posteriores do protótipo. O documento de continuidade prevalece para o estado atual.

```
/home/rodrigo/projects/pessoal/choplifter/previas/referencias/conversa-rig02/MEMORIA-VISUAL.md
```

A pasta fica fora do Git. O índice A01–A60 ao final deste arquivo cobre as imagens mais antigas recuperadas. A continuação 01–21 (Manual do Mundo) e 22–38 (protótipo) fica no documento principal. Foram preservadas 98 ocorrências, 95 imagens únicas. As três capturas do jogo 2D anterior a esse projeto ficam fora da contagem. Os endereços das fotos externas continuam como links. O [catálogo de plataformas](plataformas.html) reúne fontes, comparações e exportação JSON.

## Ideias que se perderiam se guardássemos só os modelos

### Missões propostas na conversa

As cenas existentes são pontos de partida. A animação de um equipamento não implica que já exista uma missão jogável para ele.

| Proposta original | História e interação | Referência |
|---|---|---|
| Operação Offloading | Começar na CCR com pouco espaço livre nos tanques. Solicitar o aliviador, acompanhar sua chegada pelo CFTV e ver a transferência da passarela. Mostrar progresso e mudanças nas condições do mar. | A17–A18, A53–A58 |
| Abandono da plataforma | Sirene, mobilização da equipe pela rota verde, conferência dos tripulantes e descida da baleeira. Alternar câmera externa e visão dos passageiros para mostrar a escala. | A19–A20, 15–18 |
| Troca de turno / Night Shift | Alguns saem da CCR em direção ao refeitório, outros assumem as bancadas. Mostrar simultaneamente trabalho, descanso, academia e corredores silenciosos. | A21–A23, 11–13 |
| Emergência médica / MEDEVAC | Ligar enfermaria, apoio médico em terra por vídeo, coordenação pela CCR e chegada do helicóptero para transporte ao continente. | A24, A04 |
| Inspeção das ancoragens | O ROV segue as linhas curvas que se abrem em direções diferentes até o leito marinho. A foto mostra a corrente junto ao casco. O restante seria uma reconstrução. | A38–A40 |
| Alerta durante a transferência | Painel didático sobre atmosfera do tanque e pressão, com tendência histórica e comunicação com a equipe. A conversa também chamou a proposta de “inertização dos tanques”. Manter separadas as duas grandezas. | A46, A49 |
| Da coleta ao laboratório | Seguir o frasco até a bancada, receber resultado simulado, interpretar mudanças e comunicar uma irregularidade à CCR. | A50–A52 |
| Perda de comunicação | Reconhecer o alarme, localizar o ativo no mapa e acompanhar a recuperação pela manutenção. Distinguir leitura antiga de uma leitura atual normal. | A60, 01 |
| Detectar uma anomalia | Comparar duas posições no gráfico de 12 horas, encontrar o início de um desvio e comunicar a ocorrência. O treinamento da P-202 já aproveita parte dessa ideia. | 03 |
| Emergência na plataforma | Apresentar alarmes, iluminação de emergência e a resposta da tripulação. A narração fez distinção entre parada do processo, processo e geração, e parada total. Não deduzir a função de cada botão por sua posição. | 04–05 |
| Abastecimento da plataforma | Receber o apoio, movimentar a carga no guindaste, compensar o balanço no jogo, acertar áreas demarcadas e separar alimentos de equipamentos por destino. | 19–20 |
| Intervalo na sala de música | Escolher um instrumento e participar com a tripulação. A porta fechada abafaria o som ouvido do corredor. | 07–10 |

### A primeira POC proposta era a transferência de petróleo

Antes de escolher a bomba como demonstração principal, a conversa desenhou outra POC. Aproveitar petroleiro, carretel, mangote e CCR. Mostrar os tanques em corte ou transparência, com o nível baixando na origem e subindo no navio. O painel acompanha vazão, pressão, temperatura, volume recebido, progresso, bombas disponíveis, comunicação, tempo decorrido e previsão de fim.

- Simular falha de uma bomba com revisão da previsão, leitura indisponível, perda de comunicação, mudança de tempo, interrupção simulada e término da operação. Aceleração de 10×, 100× ou 1.000×. Em 1.000×, um dia simulado dura 86,4 segundos.
- Na conversa da P-70 foram citados cerca de 6 m de diâmetro do carretel, 90 m de afastamento, 6.600 m³/h e 24 h. O valor de 150 m foi atribuído provisoriamente ao mangote. Conferir a fala antes de usar. O exemplo de 158.400 m³ é o produto de vazão constante por tempo. Não comprova a capacidade de um navio específico. A legenda aos 7:04 citava armazenamento de 234 mil m³ na unidade.
- Para a P-77 foram anotados 1,4 milhão de barris armazenáveis e 150 mil barris/dia de processamento. A razão é cerca de 9,3 dias em hipótese simplificada. “Três dias” pode ser o espaço restante no início do jogo. Capacidade armazenada, produção diária e tempo até encher são conceitos diferentes.
- Um estado comum da operação alimentaria modelo 3D, painel e histórico. Hoje a proposta pode usar dados fictícios. Uma evolução poderia receber dados por API ou WebSocket, com integração industrial e sistema de manutenção validados pelo cliente.

## O que as fotos ensinaram sobre a modelagem

### Escala, unidade e aviação

- P-51 como referência da semissubmersível. A conversa usou pontão de 85 × 85 m e calado de 27,5 m. O catálogo compara também P-52, P-55 e P-56. O modelo trabalha em metros. Sem CAD executivo, não afirmar fidelidade 1:1. Usar portas, pessoas e corrimãos como escala e comparar ângulos para verificar apoios.
- Proposta de **segunda unidade explorável em forma de navio**, inspirada na P-77. Contrapor inspeção submersa na semissubmersível à visita aos interiores, armazenamento e transferência no FPSO. Separar verticalmente casco, convés e módulos em **vista explodida da plataforma inteira**. A vista explodida atual é da bomba.
- A04 inspirou o AW139 azul de rodas e cinco pás. A33 sugeriu, com identificação incerta, um S-92A. Ideia de duas aeronaves pilotáveis e opção de cockpit. Distribuir informações dos motores e sistemas à esquerda, rampa de embarque por câmera ao centro, horizonte e navegação à direita. Acompanhar passageiros embarcando pela tela central.
- A05–A06 formavam duas vistas da mesma embarcação. Compor o horizonte em planos diferentes, preservando a aproximação do helicóptero. O formato do casco e a posição da torre ajudam mais que tentar adivinhar o modelo.
- Na P-77 a narração chama o drone lúdico de “Petrocóptero”. Usá-lo para ligar voo e mergulho seria uma licença narrativa. Os recortes não comprovam que esse equipamento exista na unidade.

### O caminho do óleo e a cena submersa

A escala imaginada foi cerca de 2 km de água e mais 5 km de subsolo, total de até 7 km desde a superfície. O exemplo da P-77 no catálogo tem 1.980 m de lâmina d’água. Os 5 km adicionais atravessam várias formações, incluindo o sal. Separar essa proposta do mergulho atual de aproximadamente 82 m.

No esquema simplificado da conversa, o óleo ocupa espaços de uma rocha porosa. Uma ampliação mostraria a diferença entre volume de poros e facilidade de escoamento pelos caminhos conectados. O trajeto ilustrativo ligaria rocha-reservatório, poço produtor, árvore de Natal molhada (conjunto de válvulas na cabeça do poço), manifold (coletor), duto, riser (trecho de subida) e plataforma. A injeção de água ou gás para manutenção de pressão poderia aparecer em outra cor. Um painel separado explicaria o umbilical e a prevenção de obstruções. A palavra “pasta” da narração não identifica a composição do material.

### Convés e transferência

- A foto com vasos verticais de um lado e horizontais do outro não permite determinar sozinha qual lado trata óleo ou gás. Para dar profundidade, combinar piso de grade, refletores duplos, antenas, curvas de raios distintos, eletrocalhas e corredores em níveis diferentes.
- A referência da P-77 mostra carretel verde de **popa**. A P-70 mostra também um carretel branco de **proa**, com grandes aberturas, escada com gaiola, passarela e cabine. Mangote é a mangueira de transferência. Carretel é onde ela se enrola. Usar a altura da porta para dar escala ao conjunto.
- O EAGLE PETROLINA de A58 tem proa vermelho-alaranjada, duas âncoras recolhidas, conexão no centro da proa e passadiço branco com alas laterais. É a referência fotográfica. Os navios virtuais têm nomes próprios. Na animação, sugeriu-se que o mangote acompanhe as ondas com pequenas faixas de espuma nas laterais.
- Piso verde com setas brancas e junções em T pode orientar quem explora sem sobrepor setas de interface. Na passarela da P-70, imaginar vento e ondas à direita, máquinas à esquerda, passos no metal e horizonte oscilando pouco. Cornetas em direções opostas permitiriam avisos com origem espacial.
- Tubos de diâmetros diferentes, flanges aparafusados, abraçadeiras, códigos e setas de fluxo. A leitura “FW-87-194” e a função da linha são hipóteses da época. Não inferir conteúdo só pela cor. Convés de carga com volumes compridos marcados “FRÁGIL”, cintas, armações, sacos e corredores livres.
- Na coleta, o óleo parece quase preto em volume e âmbar em película fina. Usar brilho, viscosidade, béquer graduado, luvas verdes e bandeja metálica. No flare, distinguir a instalação de queima da chama-piloto. A direção de arte substituiu o halo de “segundo sol” por uma chama irregular curvada pelo vento.

### CCR, instrumentos e vida a bordo

- A primeira foto da Getty foi atribuída na conversa à P-51 em estaleiro em 2008. A outra era de uma estação terrestre no Peru. A25 é uma referência direta de CCR embarcada da P-77. Evitar misturar a procedência dos interiores.
- P-77 com bancada curva clara, duas fileiras de monitores, piso azul quadriculado e divisória envidraçada. P-70 com doze monitores principais, telas superiores inclinadas, trackball, rádios portátil e de mesa. A02 parece um rack técnico. A função exata não pôde ser lida. Na foto da P-51, recriar o diagrama sobre azul-escuro e a janela de eventos com dados fictícios.
- O instrumento de movimento lembrou o horizonte artificial de avião. Pitch indica inclinação longitudinal, roll inclinação lateral, heave deslocamento vertical. A antiga ideia de parar diante de monitores animados foi revista. A preferência atual é atravessar a CCR com fluidez. Para uma visão próxima futura, considerar o custo de renderizar outras câmeras.
- A60 reúne produção de gás e alarmes. 01 mostra comunicação redundante A/B, FCU primária e reserva e tensões próximas de 24 V. 02 marca 40,8 °C na chegada, enquanto a legenda fala em 65 °C na origem. Diferença ilustrativa de 24,2 °C. 03 reúne tendências de 12 h, picos, ciclos, estados ON/OFF e cursores.
- Na P-77, o relato menciona cerca de 200 embarcados, dois turnos de 12 h e oito serviços de refeição por dia. Refeitório com buffet de inox e mesas coletivas, camarotes para quatro, academia de piso amarelo, cinema e jogos. A enfermaria teria apoio médico em terra. A referência ao Albert Einstein vem da narração. Não pressupor vínculo atual.
- A sala de integração tinha cadeiras verdes, TV, corredor central e baú de coletes. Foi retirada do roteiro por preferência de Rodrigo. Portas metálicas poderiam reagir ao visitante, fechar automaticamente e produzir som localizado. No camarote, cortinas e silêncio diurno contam a história de quem trabalha de madrugada.
- Baleeira da P-77 com corredor estreito, cintos vermelhos e amarelos e escotilha superior. Na P-70 aparecem assentos azuis e cintos azuis e laranja, rádio, bússola, manete e partida. A narração menciona água sobre a embarcação para resfriamento. É uma sugestão visual, sem derivar procedimentos.

## Outras ideias das conversas seguintes

- **Acabamento cinematográfico** — névoa do rotor sobre o helideque, piloto e interior da aeronave, ondas na proa, cardume dispersando, tartaruga entre os tubos, incrustações e partículas, soldas, sal nas colunas, oclusão ambiente, reflexos no piso molhado, tempestade distante e distorção do ar pelo flare. Algumas já têm representações parciais. Rodrigo preferiu adiar grandes mudanças no oceano.
- **Domos de antena** — o comentário da imagem 28 registrou 520 triângulos e 315 vértices na esfera 20 × 14, contra 500 triângulos e 1.500 vértices na geodésica de nível 4 testada na época. Ideia de simular juntas com material, variar o branco dos painéis e detalhar o anel de apoio, parafusos, cabos e acesso.
- **Exploração** — planta com “você está aqui”, equipamentos com ficha clicável, linha do tempo para voltar ao início de uma anomalia e visualização das dependências entre ativos.
- **Agente proativo** — avisar antes da pergunta, comparar três horas de vibração e temperatura com períodos de carga semelhante, oferecer Investigar e Ver histórico. Consultar documentação e preparar minuta de ordem de serviço para aprovação humana. Exemplo de cenário “O que muda se a Bomba 2 ficar indisponível por quatro horas?”. A galeria atual usa simulação.
- **Bomba de processo** — a conversa distinguiu a referência NASH para vácuo e gases do exemplo de bomba centrífuga de líquidos Sulzer OHH. Detalhes de interesse incluem aletas, proteção do acoplamento, cabo do sensor de vibração, placa, carcaça, flanges e mancais. O modelo é ilustrativo.
- **Sete prioridades recuperadas** — equipamentos clicáveis com telemetria, vista explodida, assistente com câmera, mapa de saúde, treinamento avaliado, exploração em primeira pessoa e clima. A resposta de implementação citou os commits `a91566d` e `a92d41f`. A lista de desejos completa era maior que esse conjunto.

## Índice dos 60 anexos recuperados

Usar o número A e o identificador para procurar no arquivo local. Os grupos descrevem a sequência da conversa. A38 e A40 repetem o mesmo arquivo.

| Arquivos locais | Assunto |
|---|---|
| A01-GSdC5J.png | Flare do protótipo com aparência de segundo sol |
| A02-5ncBYO.png | Armário técnico e módulos à direita da sala de controle |
| A03-KaZfV7.png | Uniforme dos trabalhadores |
| A04-AwXdIN.png | Helicóptero de referência AW139 |
| A05-TlH622.png | Embarcações próximas, enquadramento parcial |
| A06-hIepG9.png | Complemento da embarcação com helideque |
| A07-e4dc1C.png | Sala de integração e segurança |
| A08-gwb39S.png | Corredor de acesso, primeiro ângulo |
| A09-wcr8cE.png | Corredor de acesso, segundo ângulo |
| A10-PYJ4Zj.png | Chegada à sala de controle |
| A11-JgRxNd.png | Entrada da sala |
| A12-Fa907M.png | Vista interna da CCR e telões |
| A13-nVO4Wi.png | Instrumento de movimento comparado ao ADI |
| A14-qL65nX.png | P-77 em 360°, vista superior |
| A15-VDremn.png | Avenida Brasil, de proa a popa |
| A16-2Cy1LI.png | Risers e tubulações da P-77, 01:29 |
| A17-NuVPlU.png | Módulos industriais e conversa sobre armazenamento |
| A18-2cWH0M.png | Estação de transferência de popa |
| A19-VqKb0P.png | Interior da baleeira |
| A20-U24kXS.png | Baleeiras vistas da passarela, 02:07 |
| A21-wxyOxj.png | Refeitório e turnos, 02:18 |
| A22-FghYyB.png | Camarote para quatro, 02:37 |
| A23-GYfjEu.png | Academia, 02:49 |
| A24-beWS52.png | Atendimento médico a bordo, 02:57 |
| A25-qjsUk4.png | Sala de controle da P-77 |
| A26-VJDavw.png | Helideque e drone, primeiro recorte |
| A27-tNsRni.png | Helideque e drone, segundo recorte |
| A28-mxooY8.png | Representação do FPSO no tour |
| A29-OvJjKB.png | Petrocóptero |
| A30-iOtRE6.png | Ficha da semissubmersível |
| A31-LGm8Me.png | Ficha da autoelevável |
| A32-xiSR9S.png | Ficha do FPSO |
| A33-ts87d2.png | Cockpit de outro helicóptero, identificação incerta |
| A34-4pxZkv.png | Manual do Mundo, início da sequência da P-70 |
| A35-alHHF0.png | Passagem entre módulos, eletrocalhas e escadas |
| A36-WSQ3iB.png | FPSO e grande carretel |
| A37-sTdA31.png | Poste com cornetas e passarela do guindaste |
| A38-HYmWKG.png | P-70, sequência dos poços e ancoragem |
| A39-M0Mkc9.png | Corrente junto à estrutura amarela |
| A40-HYmWKG.png | Reenvio de A38 |
| A41-F6Lj36.png | Boia laranja |
| A42-VNnyUB.png | Área dos risers e umbilical |
| A43-3zv4gj.png | Módulos, escadas e passarelas |
| A44-MTrM3k.png | Vista superior do convés e faixa de circulação |
| A45-SQUuKw.png | Tubulação vermelha, flanges e marcações |
| A46-C7nw7T.png | Tanques, 07:04 |
| A47-yzuUZS.png | Passarela externa coberta |
| A48-07FpTh.png | Passarela com o mar à direita |
| A49-1FUWsf.png | Flare e chama-piloto |
| A50-xQ7EN6.png | Ponto de amostra, primeiro recorte |
| A51-nIJF5y.png | Ponto de amostra, segundo recorte |
| A52-YMmbn6.png | Líquido e recipiente de coleta |
| A53-Zpi8hy.png | Carretel de proa |
| A54-COxnsR.png | Segundo ângulo do carretel |
| A55-HpE1OH.png | Operação de transferência |
| A56-wdtmwb.png | Petroleiro visto do convés |
| A57-kcPcBd.png | Curva do mangote flutuante |
| A58-RfZAmh.png | Eagle Petrolina visto de proa |
| A59-5loMpt.png | Posto do operador da CCR |
| A60-S9pir4.png | Sumário de alarmes e produção de gás, 11:47 |

## Fontes lembradas na conversa

Na ordem, Aviões e Músicas, visita da Petrobras, vídeo 360° da P-77, infográfico de tipos de plataforma, Manual do Mundo, fotografia de comparação da P-77 e referência da bomba. As URLs foram recuperadas do histórico. Disponibilidade atual não verificada.

```
https://www.tiktok.com/@avioesemusicas/video/7527602048116837637
https://petrobras.com.br/quem-somos/vida-na-plataforma#tour
https://www.youtube.com/watch?v=yG9LaLR6T-Y
https://petrobras.com.br/documents/d/f3a44542-113e-11ee-be56-0242ac120002/imagem-plataformas
https://www.youtube.com/watch?v=vOuuZJ5d4Ks
https://images.marinelink.com/images/maritime/for-illustration-only-fpso-p77-122384.jpg
https://www.sulzer.com/en/shared/products/ohh-overhung-single-stage-pumps
```
