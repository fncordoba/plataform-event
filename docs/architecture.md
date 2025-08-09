## Diagramas de arquitectura

### Flujo E2E
```mermaid
flowchart LR
  A[POST /payments/approve] --> B[ApprovePaymentUseCase]
  B --> C[Persistir + Outbox]
  C --> D[Worker publica EventBridge]
  D --> E[EventBus]
  E --> F[Regla -> SQS]
  F --> G[Consumer Nest]
  G --> H[Actualizar loan_projections]
```

### Secuencia Outbox → EventBridge → SQS → Consumer
```mermaid
sequenceDiagram
  participant API as Loans API
  participant Outbox as Outbox Worker
  participant EB as EventBridge
  participant SQS as SQS Queue
  participant C as Consumer
  API->>Outbox: Insert outbox record
  Outbox->>EB: PutEvents(detailType, source, payload)
  EB->>SQS: Entrega por Regla/Target
  C->>SQS: Poll ReceiveMessage
  SQS-->>C: Mensaje con detalle
  C->>C: Validación schema + handler
  C->>DB: Upsert loan_projections (idempotencia por eventId)
```

