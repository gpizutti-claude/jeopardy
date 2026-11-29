# Banco de questões

`questoes.json` é o banco lido pelo menu inicial do jogo. Cada questão tem `id`, `tema`, `categoria`, `dificuldade` (`facil`, `media`, `dificil`), `valor` (do painel original, opcional), `pista`, `resposta`, `explicacao`, `imagem`, `creditoImagem`, `imagemResposta` e `creditoImagemResposta` (imagem exibida só depois de revelar a resposta), `fonteImagem` (página de origem), `fonte`, `tipo` (`original`, `invertida`, `variacao`), `status` (`revisada`, `rascunho`, `descartada`), `final`, `tags` e `origemId` (questão da qual a variação ou inversão derivou).

Grandes grupos (campo `tema`): Reumatologia, Medicina geral e Conhecimentos gerais. As categorias são as subcategorias de cada grupo, e o menu do painel sorteado permite ligar e desligar cada uma (opção `categorias` de `gerarJogo`). Os nomes de categoria não se repetem entre grupos.

A revisão médica é feita na planilha `Banco_Completo_Jeopardy_REVISAO.xlsx` (pasta do projeto). Depois de revisada, `planilha_para_json.py` regenera este arquivo.

Imagens: `imagens/manual1-*` vieram do painel manual 1 do Gustavo (origem a confirmar). As imagens `imagens/reu-*`, `med-*`, `ped-*` e `ger-*` são cópias de arquivos de licença livre da Wikimedia Commons, baixadas pelo fluxo `.github/workflows/imagens.yml` (ferramentas em `ferramentas/imagens/`); autor, licença e página de origem de cada uma estão em `imagens/creditos_commons.json` e no campo de crédito da questão. Imagens que ainda apontam para a Commons via `Special:FilePath` devem ter autor e licença conferidos antes de marcar a questão como revisada.

## Painéis prontos

`paineis.json` traz 10 painéis montados a partir do banco, com categorias e pistas variadas: Reumatologia geral I, II e III, Sjögren, Pediatria e provas, Reumatologia com Sjögren, Básico, História e cultura, Criativo e clínica e Grande mistura. Formato: `{versao, atualizadoEm, paineis: [{id, titulo, descricao, temas, rodadas: [[{nome, tema, pistas: [5 ids, do fácil ao difícil]} ×6], [...]], final: id}]}`. A rodada 1 é o painel único; a rodada 2 é a do painel duplo, com valores dobrados. A pergunta final é opcional no menu.

## Pistas das provas de título da SBR

Desde 28/11/2026, o banco inclui 322 pistas elaboradas a partir das provas de título de especialista da SBR (2012, 2017 e 2019 a 2026). Cada uma tem a tag `prova-titulo` e a tag `sbr-<ano>`, e a `fonte` traz "Prova de título SBR <ano>, questão <n>". A explicação termina citando a prova e a questão. Todas estão em `rascunho` até a revisão médica. Questões anuladas ou com gabarito desatualizado não foram usadas. A prova de 2019 não tem gabarito oficial disponível: as 19 pistas dela usam resposta deduzida e levam também a tag `gabarito-deduzido`.

## Conhecimentos gerais e cultura pop

Desde 28/11/2026, há 170 pistas novas de conhecimentos gerais, em rascunho até a revisão. São 90 no tema Conhecimentos gerais (Literatura brasileira, Literatura mundial, História do Brasil, História geral, Geografia do Brasil, Geografia mundial, Biologia, Química e Física), com a tag `conhecimentos-gerais`, e 80 no tema novo Cultura pop e esporte (Música brasileira, Pop e rock internacional, Grandes turnês e shows, Oscar, Grammy, Cinema e séries, Futebol brasileiro e Copas do Mundo), com a tag `cultura-pop` e IDs `POP-`. Cada categoria tem 10 pistas (4 fáceis, 3 médias e 3 difíceis).

Na planilha de revisão, as abas PROVAS_SBR e GERAIS_NOVAS também aceitam a coluna REVISÃO e correções na pista, na resposta e na explicação; `planilha_para_json.py` aplica essas abas sobre a aba BANCO.

## Medicina geral e recategorização (28/11/2026)

Entraram 159 pistas de medicina geral, com a tag `medicina-geral`, por disciplina da faculdade: Fisiologia, Farmacologia geral, Cardiologia, Pneumologia, Gastroenterologia e fígado, Nefrologia, Endocrinologia, Neurologia, Hematologia, Ginecologia e obstetrícia, Cirurgia e trauma, Emergência e UTI, Psiquiatria, Dermatologia, Semiologia e Saúde pública e SUS, além de reforços em Anatomia e histologia e Doenças infecciosas.

O banco foi reorganizado em 3 grupos, sem mudar nenhum ID:
- Reumatologia: a antiga Reumatologia; Sjögren, em duas subcategorias ("Sjögren: clínica e diagnóstico" e "Sjögren: manifestações e tratamento"); as categorias criativas de conteúdo reumatológico (Olho clínico, Malhação, Sobrenome de remédio, Letra por letra, Cardápio clínico, Na ponta do lápis, Sinal de quem?, Aperto no nervo); Síndromes e Medidas de desfecho.
- Medicina geral: as disciplinas novas; o restante da antiga Medicina geral; Clínica e metodologia; História da medicina; Pediatria.
- Conhecimentos gerais: a antiga Conhecimentos gerais e Cultura pop e esporte.

Por isso os prefixos dos IDs (REU, SJO, MED, CLI, HIS, PED, GER, POP) indicam a origem da pista, não o grupo atual.

## Revisão geral (28/11/2026)

Revisão de todas as 1.488 pistas, sem mudar nenhum ID. Foram corrigidas 105 pistas: a pergunta final do estudo RACAT, que tinha sido extraída com o texto da tela do jogo; o recorde de artilharia das Copas, atualizado para Mbappé, com 22 gols após a Copa de 2026; pistas fora do formato (lacunas, "Cite", "Qual o diagnóstico"); erros factuais; pistas que entregavam a resposta; pistas longas demais; e as explicações que faltavam nas 60 primeiras pistas de Reumatologia. O antes e o depois de cada mudança estão na aba REVISAO_GERAL da planilha de revisão.
