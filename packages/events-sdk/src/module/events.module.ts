import { DynamicModule, Global, Module } from '@nestjs/common';
import { DiscoveryModule, DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import { EventBridgeClient } from '@aws-sdk/client-eventbridge';
import { SQSClient } from '@aws-sdk/client-sqs';
import { EventPublisher } from '../publisher/event-publisher.service';
import { SchemaValidator } from '../validation/schema-validator.service';
import { SubscriberRegistry } from '../subscriber/subscriber.registry';

export type EventsModuleOptions = {
  region?: string;
  endpoint?: string; // LocalStack override
  eventBusName: string;
  sqsQueueUrl?: string; // if provided, will poll for subscribed events
};

@Global()
@Module({ imports: [DiscoveryModule] })
export class EventsModule {
  static forRoot(options: EventsModuleOptions): DynamicModule {
    const eventBridgeProvider = {
      provide: EventBridgeClient,
      useFactory: () =>
        new EventBridgeClient({
          region: options.region || process.env.AWS_REGION || 'us-east-1',
          endpoint: options.endpoint || process.env.AWS_ENDPOINT,
        }),
    };
    const sqsProvider = {
      provide: SQSClient,
      useFactory: () =>
        new SQSClient({
          region: options.region || process.env.AWS_REGION || 'us-east-1',
          endpoint: options.endpoint || process.env.AWS_ENDPOINT,
        }),
    };
    return {
      module: EventsModule,
      providers: [
        DiscoveryService,
        MetadataScanner,
        Reflector,
        eventBridgeProvider,
        sqsProvider,
        SchemaValidator,
        SubscriberRegistry,
        { provide: 'EVENT_BUS_NAME', useValue: options.eventBusName },
        { provide: 'SQS_QUEUE_URL', useValue: options.sqsQueueUrl || process.env.SQS_QUEUE_URL },
        EventPublisher,
      ],
      exports: [EventPublisher, SchemaValidator, SubscriberRegistry],
    };
  }
}

