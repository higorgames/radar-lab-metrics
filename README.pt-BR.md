# Radar Lab Metrics

Biblioteca JavaScript sem dependências para calcular métricas de campanhas e economia por venda. É um módulo independente do Radar Lab comercial, em fase inicial (0.1.0), sem números de adoção declarados e ainda não publicado no npm.

## Como executar

Com Node.js 20 ou superior:

```sh
npm test
npm run demo
```

Calcula CPM, CTR, CPC, CPA, ROAS bruto, conversões e contribuição estimada, além de CPA de equilíbrio e CPA-alvo. Dados ausentes e denominadores zero retornam `null`. Zeros reais são preservados. Dados incompatíveis são sinalizados e entradas inválidas são rejeitadas.

Use valores da mesma moeda, janela e definição de eventos. Os custos e reservas não devem se sobrepor. A contribuição estimada não equivale ao lucro contábil; não há previsão de vendas, garantia de retorno ou sugestão de investimento. Veja o [README principal](README.md) para fórmulas e exemplos.

Quer contribuir? Consulte [CONTRIBUTING.md](CONTRIBUTING.md). Utilize apenas exemplos sintéticos, sem dados de clientes.
