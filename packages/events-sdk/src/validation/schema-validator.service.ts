import { Injectable } from '@nestjs/common';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { parseDetailType, resolveSchemaByDetailType, type EventContractInfo } from '@packages/event-contracts/src';

@Injectable()
export class SchemaValidator {
  private readonly ajv: Ajv;

  constructor() {
    this.ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(this.ajv);
  }

  validate(detailType: string, payload: unknown): { schemaVersion: string } {
    const info: EventContractInfo | null = parseDetailType(detailType);
    const schema = resolveSchemaByDetailType(detailType);
    if (!info || !schema) {
      throw new Error(`No se encontró contrato para detailType=${detailType}`);
    }
    const validate = this.ajv.compile(schema);
    const ok = validate(payload);
    if (!ok) {
      const errors = (validate.errors || []).map((e) => `${e.instancePath} ${e.message}`).join(', ');
      throw new Error(`Payload inválido para ${detailType}: ${errors}`);
    }
    return { schemaVersion: info.version };
  }
}

