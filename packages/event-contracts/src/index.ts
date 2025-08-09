import path from 'node:path';
import fs from 'node:fs';

export type EventContractInfo = {
  domain: string;
  name: string;
  version: string; // semver e.g. 1.0.0
};

export function parseDetailType(detailType: string): EventContractInfo | null {
  // Format: corp.ar.<domain>.<event_name>.v<major>
  const parts = detailType.split('.');
  if (parts.length < 5) return null;
  const domain = parts[3];
  const name = parts[4];
  const versionTag = parts[5] || '';
  const match = versionTag.match(/^v(\d+)$/);
  const version = match ? `${match[1]}.0.0` : '1.0.0';
  return { domain, name, version };
}

export function getSchemaPath(info: EventContractInfo): string {
  return path.join(__dirname, '..', 'contracts', info.domain, info.name, info.version, 'schema.json');
}

export function resolveSchemaByDetailType(detailType: string): any | null {
  const info = parseDetailType(detailType);
  if (!info) return null;
  const schemaPath = getSchemaPath(info);
  if (!fs.existsSync(schemaPath)) return null;
  const raw = fs.readFileSync(schemaPath, 'utf-8');
  return JSON.parse(raw);
}

export function listAllContracts(): string[] {
  const base = path.join(__dirname, '..', 'contracts');
  if (!fs.existsSync(base)) return [];
  const result: string[] = [];
  for (const domain of fs.readdirSync(base)) {
    const domainDir = path.join(base, domain);
    if (!fs.statSync(domainDir).isDirectory()) continue;
    for (const evName of fs.readdirSync(domainDir)) {
      const evDir = path.join(domainDir, evName);
      if (!fs.statSync(evDir).isDirectory()) continue;
      for (const version of fs.readdirSync(evDir)) {
        const vDir = path.join(evDir, version);
        const schema = path.join(vDir, 'schema.json');
        if (fs.existsSync(schema)) result.push(schema);
      }
    }
  }
  return result;
}

