---
to: services/loans-api/src/interfaces/<%= module %>/consumers/<%= name %>.consumer.ts
---
import { Injectable } from '@nestjs/common';
import { SubscribeEvent } from '@packages/events-sdk';

@Injectable()
export class <%= h.changeCase.pascal(name) %>Consumer {
  @SubscribeEvent('<%= detailType %>')
  async handle(payload: any, headers: any) {
    // TODO: implementar lógica
    console.log('Evento recibido', headers?.eventId, payload);
  }
}

