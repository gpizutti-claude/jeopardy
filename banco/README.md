# Banco de questões

`questoes.json` é o banco lido pelo menu inicial do jogo. Cada questão tem `id`, `tema`, `categoria`, `dificuldade` (`facil`, `media`, `dificil`), `valor` (do painel original, opcional), `pista`, `resposta`, `explicacao`, `imagem`, `creditoImagem`, `fonte`, `tipo` (`original`, `invertida`, `variacao`), `status` (`revisada`, `rascunho`, `descartada`), `final`, `tags` e `origemId` (questão da qual a variação ou inversão derivou).

Temas: Reumatologia, Síndrome de Sjögren, Pediatria, História da medicina, Conhecimentos gerais, Cultura pop e esporte, Medicina geral e Clínica e metodologia.

A revisão médica é feita na planilha `Banco_Completo_Jeopardy_REVISAO.xlsx` (pasta do projeto). Depois de revisada, `planilha_para_json.py` regenera este arquivo.

Imagens: `imagens/manual1-*` vieram do painel manual 1 do Gustavo (origem a confirmar). As demais imagens apontam para a Wikimedia Commons via `Special:FilePath`; autor e licença de cada uma devem ser conferidos na página do arquivo antes de marcar a questão como revisada.

## Painéis prontos

`paineis.json` traz 10 painéis montados a partir do banco, com categorias e pistas variadas: Reumatologia geral I, II e III, Sjögren, Pediatria e provas, Reumatologia com Sjögren, Básico, História e cultura, Criativo e clínica e Grande mistura. Formato: `{versao, atualizadoEm, paineis: [{id, titulo, descricao, temas, rodadas: [[{nome, tema, pistas: [5 ids, do fácil ao difícil]} ×6], [...]], final: id}]}`. A rodada 1 é o painel único; a rodada 2 é a do painel duplo, com valores dobrados. A pergunta final é opcional no menu.

## Pistas das provas de título da SBR

Desde 28/11/2026, o banco inclui 322 pistas elaboradas a partir das provas de título de especialista da SBR (2012, 2017 e 2019 a 2026). Cada uma tem a tag `prova-titulo` e a tag `sbr-<ano>`, e a `fonte` traz "Prova de título SBR <ano>, questão <n>". A explicação termina citando a prova e a questão. Todas estão em `rascunho` até a revisão médica. Questões anuladas ou com gabarito desatualizado não foram usadas. A prova de 2019 não tem gabarito oficial disponível: as 19 pistas dela usam resposta deduzida e levam também a tag `gabarito-deduzido`.

## Conhecimentos gerais e cultura pop

Desde 28/11/2026, há 170 pistas novas de conhecimentos gerais, em rascunho até a revisão. São 90 no tema Conhecimentos gerais (Literatura brasileira, Literatura mundial, História do Brasil, História geral, Geografia do Brasil, Geografia mundial, Biologia, Química e Física), com a tag `conhecimentos-gerais`, e 80 no tema novo Cultura pop e esporte (Música brasileira, Pop e rock internacional, Grandes turnês e shows, Oscar, Grammy, Cinema e séries, Futebol brasileiro e Copas do Mundo), com a tag `cultura-pop` e IDs `POP-`. Cada categoria tem 10 pistas (4 fáceis, 3 médias e 3 difíceis).

Na planilha de revisão, as abas PROVAS_SBR e GERAIS_NOVAS também aceitam a coluna REVISÃO e correções na pista, na resposta e na explicação; `planilha_para_json.py` aplica essas abas sobre a aba BANCO.
