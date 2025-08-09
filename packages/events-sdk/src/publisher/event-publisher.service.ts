import { Inject, Injectable } from '@nestjs/common';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import { v4 as uuidv4 } from 'uuid';
import { SchemaValidator } from '../validation/schema-validator.service';

export type PublishHeaders = {
  eventId: string;
  occurredAt: string;
  traceparent?: string;
  schemaVersion?: string;
};

@Injectable()
export class EventPublisher {
  constructor(
    private readonly eb: EventBridgeClient,
    private readonly validator: SchemaValidator,
    @Inject('EVENT_BUS_NAME') private readonly busName: string,
  ) {}

  async publish(detailType: string, source: string, payload: unknown): Promise<PublishHeaders> {
    const { schemaVersion } = this.validator.validate(detailType, payload);
    const headers: PublishHeaders = {
      eventId: uuidv4(),
      occurredAt: new Date().toISOString(),
      traceparent: (global as any).__TRACEPARENT__ || undefined,
      schemaVersion,
    };
    const detail = JSON.stringify({ headers, payload });
    const cmd = new PutEventsCommand({
      Entries: [
        {
          Detail: detail,
          DetailType: detailType,
          EventBusName: this.busName,
          Source: source,
          Time: new Date(),
        },
      ],
    });
    await this.eb.send(cmd);
    return headers;
  }
}

