import { Injectable, Logger, OnModuleInit, Inject } from '@nestjs/common';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import {
  DeleteMessageCommand,
  ReceiveMessageCommand,
  SQSClient,
} from '@aws-sdk/client-sqs';
import { SchemaValidator } from '../validation/schema-validator.service';
import { SUBSCRIBE_EVENT_METADATA } from './subscribe.decorator';

type Handler = (payload: any, headers: any, raw: any) => Promise<void> | void;

@Injectable()
export class SubscriberRegistry implements OnModuleInit {
  private readonly logger = new Logger(SubscriberRegistry.name);
  private readonly handlersByDetailType = new Map<string, Handler[]>();
  private polling = false;

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly metadataScanner: MetadataScanner,
    private readonly reflector: Reflector,
    private readonly validator: SchemaValidator,
    private readonly sqs: SQSClient,
    @Inject('SQS_QUEUE_URL') private readonly queueUrl?: string,
  ) {}

  onModuleInit(): void {
    // scan providers
    const providers = this.discovery.getProviders();
    for (const wrapper of providers) {
      const instance = wrapper.instance as Record<string, any>;
      if (!instance || typeof instance !== 'object') continue;
      const prototype = Object.getPrototypeOf(instance);
      const meta: string[] = this.reflector.get(SUBSCRIBE_EVENT_METADATA, prototype?.constructor) || [];
      if (!meta.length) continue;
      this.metadataScanner.scanFromPrototype(instance, prototype, (methodName) => {
        const matches = meta.filter((m) => m.startsWith(`${methodName}::`));
        for (const m of matches) {
          const detailType = m.split('::')[1];
          const handler: Handler = async (payload, headers, raw) => {
            await (instance[methodName] as Function).call(instance, payload, headers, raw);
          };
          const arr = this.handlersByDetailType.get(detailType) || [];
          arr.push(handler);
          this.handlersByDetailType.set(detailType, arr);
          this.logger.log(`Registrado handler ${wrapper?.metatype?.name || 'Anonymous'}.${methodName} para ${detailType}`);
        }
      });
    }

    if (this.queueUrl && !this.polling) {
      this.startPolling();
    }
  }

  private async startPolling(): Promise<void> {
    this.polling = true;
    this.logger.log(`Iniciando polling SQS en ${this.queueUrl}`);
    // eslint-disable-next-line no-constant-condition
    while (this.polling) {
      try {
        const cmd = new ReceiveMessageCommand({
          QueueUrl: this.queueUrl,
          MaxNumberOfMessages: 5,
          WaitTimeSeconds: 10,
          MessageAttributeNames: ['All'],
        });
        const res = await this.sqs.send(cmd);
        const messages = res.Messages || [];
        for (const msg of messages) {
          try {
            const body = msg.Body ? JSON.parse(msg.Body) : {};
            // EventBridge -> SQS suele encapsular evento en body entero
            const detailType = body['detail-type'] || body.detailType || body.DetailType;
            const detail = body.detail || body.Detail || {};
            const { payload, headers } = typeof detail === 'string' ? JSON.parse(detail) : detail;
            if (detailType) {
              this.validator.validate(detailType, payload);
              const handlers = this.handlersByDetailType.get(detailType) || [];
              for (const h of handlers) {
                // pasar raw original por si se necesita
                await h(payload, headers, body);
              }
            }
            if (msg.ReceiptHandle) {
              await this.sqs.send(
                new DeleteMessageCommand({ QueueUrl: this.queueUrl, ReceiptHandle: msg.ReceiptHandle }),
              );
            }
          } catch (err) {
            this.logger.error(`Error procesando mensaje: ${String(err)}`);
          }
        }
      } catch (err) {
        this.logger.error(`Error recibiendo de SQS: ${String(err)}`);
      }
    }
  }
}

