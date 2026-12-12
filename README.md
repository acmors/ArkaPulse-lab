# ArkaPulse

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4-6DB33F?logo=springboot)
![NestJS](https://img.shields.io/badge/NestJS-TypeScript-E0234E?logo=nestjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.13-FF6600?logo=rabbitmq)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis)
![Kubernetes](https://img.shields.io/badge/Kubernetes-K3s-326CE5?logo=kubernetes)
![Zabbix](https://img.shields.io/badge/Zabbix-8.0-D40000?logo=zabbix)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=githubactions)

**Demo em produção:** https://acmors-developer.com.br/arkapulse

Uma plataforma de assessoria financeira que cruza o perfil de risco do cliente, suas metas e o cenário real do mercado (Dólar, Euro, Bitcoin, Selic e ações da B3) para gerar recomendações de alocação personalizadas com IA — tudo rodando em Kubernetes com observabilidade e alertas validados via Chaos Test.

---

## Sobre o projeto

Em vez de o cliente ter que acompanhar cotação todo dia ou receber dicas genéricas, o sistema cruza **quem é o cliente, qual é a meta e como está o mercado no momento atual**. Assim, entrega uma estratégia explicada com avisos do que evitar e histórico auditável.

Na prática funciona assim:

- Antes de qualquer recomendação, o cliente define seu perfil de risco (`CONSERVATIVE`, `MODERATE` ou `AGGRESSIVE`) e as sugestões respeitam esse perfil e o prazo do objetivo
- Nessa V1 da aplicação, as metas são divididas em viagem (`TRAVEL`), reserva de emergência (`EMERGENCY`) ou aposentadoria (`RETIREMENT`)
- Cada recomendação gerada salva junto a foto exata do mercado naquele instante (`marketSnapshotJson`), permitindo auditar depois por que aquela alocação foi sugerida naquela data
- Em caso de choque de mercado (ex: queda brusca do Dólar ou Euro), o sistema identifica clientes com metas impactadas e reprocessa a recomendação automaticamente

## Como funciona

1. O cliente cria a conta, define seu perfil de risco e cadastra uma meta no frontend
2. O **Core (Java)** salva a meta no PostgreSQL, devolve resposta rápida pro usuário e publica um evento no **RabbitMQ**
3. O **Advisor (NestJS)** consome a mensagem da fila e consulta o termômetro de mercado (AwesomeAPI e Brapi), usando cache de 5 minutos no **Redis**
4. Com o contexto completo (perfil + meta + mercado atual), o Advisor chama a IA (**Groq Cloud**) exigindo resposta em JSON estruturado
5. O Advisor devolve a recomendação pronta na fila de retorno e envia um e-mail de aviso via SMTP
6. O Core consome a resposta, salva no PostgreSQL com o snapshot de mercado e libera no histórico do cliente

---

## Arquitetura

| Serviço | Stack | O que faz |
|---|---|---|
| `arkapulse-core` | Java 21, Spring Boot 4, Spring Security, JPA, Flyway | Dono dos dados: clientes, autenticação JWT RSA, metas, histórico e mensageria |
| `arkapulse-advisor` | NestJS 11, TypeScript, Redis, Groq SDK, Nodemailer | Termômetro de mercado, motor de IA com fallback e disparo de e-mails |
| `arkapulse-frontend` | React 19, TypeScript, Vite, Tailwind CSS, Nginx | Interface web servida no subpath `/arkapulse` |
| `postgres` / `rabbitmq` / `redis` | PostgreSQL 16, RabbitMQ 3.13, Redis 7 | Persistência, filas duráveis bidirecionais e cache-aside de cotações |
| `infra & SRE` | K3s, Docker Multi-Stage, GitHub Actions, Zabbix 8, Telegraf, InfluxDB, Grafana | Deploy automatizado, probes de saúde e monitoramento completo |

---

## Algumas decisões e desafios que foram resolvidos no caminho

### Não travar o usuário esperando IA
Chamar uma LLM e APIs de cotação dentro da requisição HTTP trava o frontend e quebra a experiência se qualquer serviço externo oscilar. O Java só persiste a meta, responde na hora e delega o trabalho pesado pro NestJS via **RabbitMQ** com filas duráveis (`durable: true`). Se o Advisor cair no meio do processo, a mensagem não se perde.

### Cache-Aside no Redis + fallback automático de modelo
O termômetro de mercado consulta cotações externas (AwesomeAPI e Brapi) e classifica cada ativo em `BULL`, `BEAR` ou `NEUTRAL`. Pra não estourar limite de requisições e manter o carregamento rápido, o resultado fica em cache no **Redis por 5 minutos**. No motor de IA, se o modelo principal da Groq falhar ou ficar indisponível, o serviço troca automaticamente pro modelo de fallback sem quebrar o fluxo.

### Autenticação stateless com JWT assimétrico (RSA)
As senhas são salvas com **BCrypt** e o token é assinado com par de chaves RSA (`app.key` privada e `app.pub` pública). Em produção no K3s, as chaves não entram na imagem Docker — são montadas via Kubernetes Secret em `/app/keys`. A listagem de metas (`GET /api/v1/goal`) lê o `customerId` direto do token, evitando acesso indevido a dados de outros usuários.

### O bug silencioso do Kubernetes (`RABBITMQ_PORT`)
Ao subir o Core no K3s, o Spring Boot quebrava na inicialização tentando converter `tcp://10.43.x.x:5672` pra `Integer`. O motivo: quando existe um Service chamado `rabbitmq`, o Kubernetes injeta automaticamente variáveis legadas como `RABBITMQ_PORT=tcp://...`, que colidem com as variáveis do Spring. Resolvido adicionando `enableServiceLinks: false` nos Deployments do `k8s/apps.yaml`.

### Convivência na mesma VPS com outro projeto em produção
A VPS já roda o [Liquidador de CDB](https://acmors-developer.com.br) nas portas `80`/`443` e `8080`. Pra subir o ArkaPulse sem conflito e sem pagar outro servidor:
- Usei **K3s** (consome bem menos RAM que o Kubernetes tradicional) isolado no namespace `arkapulse`
- O Nginx principal do domínio faz proxy reverso por subpath (`/arkapulse/`, `/arkapulse/api/v1/`, `/arkapulse/market/`) apontando pras portas internas do K3s (`8082`, `8081` e `3002`)
- A JVM roda com limite explícito de memória (`-Xmx350m -Xms128m`) e containers `non-root` em imagens Docker multi-stage

### Observabilidade real + Chaos Test no Zabbix 8
Em vez de só dizer que "tem monitoramento", configurei o **Zabbix 8** cobrindo três camadas:
- **Infraestrutura:** CPU, memória, disco e rede da VPS via `zabbix-agent2`
- **Kubernetes (K3s):** `UserParameters` customizados monitorando **Container Restarts** e **Pods OOMKilled** no namespace `arkapulse`
- **Aplicação (APM via Spring Actuator):** disponibilidade do Java e do NestJS, taxa de erros HTTP 5xx, latência máxima, uso de **JVM Heap** e pausas longas de **Garbage Collection**

Pra validar tudo de verdade, rodei um **Chaos Test** na VPS: um script derrubou os serviços e subiu um pod temporário estourando memória (`16Mi`) pra forçar um `OOMKilled` controlado no cluster. Os alertas (`Disaster` e `High`) dispararam no Zabbix e voltaram pra `RESOLVED` assim que o ambiente se recuperou.

A coleta de séries temporais com **Telegraf + InfluxDB** já está ativa e conectada ao **Grafana** (os dashboards customizados no Grafana entram na V2).

### Nada de segredo no código
Senhas de banco, RabbitMQ, chaves de API (`GROQ_API_KEY`, `BRAPI_TOKEN`), credenciais de SMTP e tokens de observabilidade ficam no **GitHub Secrets**. A cada `git push` na `main`, o GitHub Actions compila Java e NestJS em paralelo, publica as imagens no GHCR, atualiza os Secrets no K3s e faz o rollout automático na VPS.

---

## Endpoints

Rotas privadas do Core exigem o header `Authorization: Bearer <token>`.

| Método | Rota | O que faz |
|---|---|---|
| `POST` | `/api/v1/customer` | Cria a conta do cliente |
| `POST` | `/api/v1/customer/{id}/verify-customer` | Verifica a conta |
| `POST` | `/api/v1/auth/login` | Autentica e devolve o JWT |
| `POST` | `/api/v1/customer/{id}/suitability` | Define o perfil de risco do investidor |
| `POST` | `/api/v1/goal` | Cria uma meta e dispara a recomendação assíncrona |
| `GET` | `/api/v1/goal` | Lista as metas do cliente autenticado |
| `GET` | `/api/v1/recommendations/recommendation/latest/{id}` | Retorna a última recomendação de uma meta |
| `GET` | `/api/v1/recommendations/history/{id}` | Retorna o histórico auditável de recomendações da meta |
| `GET` | `/market/thermometer` | Consulta o termômetro de mercado ao vivo (com cache Redis) |
| `POST` | `/market/simulate-alert` | Simula um choque de mercado pra disparar reprocessamento proativo |

---

## Como rodar o projeto localmente

Você vai precisar de Docker, Java 21 e Node 22.

```bash
git clone https://github.com/acmors/ArkaPulse-lab.git
cd ArkaPulse-lab
```

Crie um `.env` na raiz com as credenciais locais:

```env
DB_PASSWORD=123456
RABBITMQ_USER=kali
RABBITMQ_PASS=kali
INFLUX_PASSWORD=senha_influx
INFLUX_TOKEN=token_influx
GRAFANA_PASSWORD=admin
ZABBIX_DB_PASSWORD=zabbix_pwd
```

Suba a infraestrutura local (Postgres, Redis e RabbitMQ):

```bash
docker compose up -d postgres_db redis_cache rabbitmq
```

Suba o Core Java (`:8081`), o Advisor NestJS (`:3001`) e o Frontend (`:5173`):

```bash
# Core Java
cd core-java/Arkpulse && ./mvnw spring-boot:run

# Advisor NestJS (configure GROQ_API_KEY, BRAPI_TOKEN, MAIL_USER e MAIL_PASS no .env da pasta)
cd advisor-nestjs && npm install && npm run start:dev

# Frontend React
cd frontend && npm install && npm run dev
```

---

## Próximos passos (V2)

- Dashboards customizados no Grafana consumindo as métricas já coletadas no InfluxDB
- Cobertura de testes unitários e de integração rodando na pipeline de CI
- Isolamento das portas de observabilidade (Zabbix, Grafana e InfluxDB) via Tailscale VPN

---

## Desenvolvido por:

**Marcos Antonio**, desenvolvedor back-end

[LinkedIn](https://www.linkedin.com/in/marcos-antonioo/) · [GitHub](https://github.com/acmors)

Se tiver alguma sugestão de melhoria na arquitetura, nas regras de negócio ou nos alertas de SRE, abre uma issue ou me chama no LinkedIn.
