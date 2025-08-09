import 'reflect-metadata';
export const SUBSCRIBE_EVENT_METADATA = Symbol('SUBSCRIBE_EVENT_METADATA');

export function SubscribeEvent(detailType: string): MethodDecorator {
  return (target, propertyKey, descriptor) => {
    const existing: string[] =
      Reflect.getMetadata(SUBSCRIBE_EVENT_METADATA, target.constructor) || [];
    existing.push(`${String(propertyKey)}::${detailType}`);
    Reflect.defineMetadata(SUBSCRIBE_EVENT_METADATA, existing, target.constructor);
    return descriptor;
  };
}

