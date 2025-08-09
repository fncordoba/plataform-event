/* eslint-disable no-console */
import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { diff } from 'json-schema-diff';
import semver from 'semver';

const contractsRoot = path.join(__dirname, '..', 'contracts');

function validateAllSchemas(): void {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (entry === 'schema.json') {
        const data = JSON.parse(fs.readFileSync(full, 'utf-8'));
        ajv.compile(data); // throws if invalid
      }
    }
  };
  if (fs.existsSync(contractsRoot)) walk(contractsRoot);
}

function checkBackwardCompatibility(): void {
  // For each event, sort versions and compare prev->latest. If major bump allows breaking, else fail on breaking.
  const domains = fs.existsSync(contractsRoot) ? fs.readdirSync(contractsRoot) : [];
  const errors: string[] = [];
  for (const domain of domains) {
    const domainDir = path.join(contractsRoot, domain);
    if (!fs.statSync(domainDir).isDirectory()) continue;
    for (const evName of fs.readdirSync(domainDir)) {
      const evDir = path.join(domainDir, evName);
      if (!fs.statSync(evDir).isDirectory()) continue;
      const versions = fs
        .readdirSync(evDir)
        .filter((v) => semver.valid(v))
        .sort(semver.compare);
      if (versions.length <= 1) continue;
      const latest = versions[versions.length - 1];
      const prev = versions[versions.length - 2];
      const latestSchema = JSON.parse(
        fs.readFileSync(path.join(evDir, latest, 'schema.json'), 'utf-8'),
      );
      const prevSchema = JSON.parse(
        fs.readFileSync(path.join(evDir, prev, 'schema.json'), 'utf-8'),
      );
      const breaking = diff(prevSchema, latestSchema).filter((d) => d.type === 'BREAKING');
      const majorChanged = semver.major(latest) > semver.major(prev);
      if (breaking.length > 0 && !majorChanged) {
        errors.push(
          `${domain}/${evName}: ${prev} -> ${latest} contiene cambios breaking sin bump mayor`,
        );
      }
    }
  }
  if (errors.length) {
    console.error('Compatibilidad de contratos falló:\n' + errors.join('\n'));
    process.exit(1);
  }
}

try {
  validateAllSchemas();
  checkBackwardCompatibility();
  console.log('Contratos válidos y compatibles');
} catch (err) {
  console.error(err);
  process.exit(1);
}

