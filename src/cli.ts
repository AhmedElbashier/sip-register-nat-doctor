#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { analyzeTrace, DEFAULT_NAT_TIMEOUT, scopeLabel, type Severity } from './analyze.ts';
import { parseUri } from './sip.ts';

const args = process.argv.slice(2);
const json = args.includes('--json');
const color = !args.includes('--no-color') && (process.stdout.isTTY || args.includes('--color'));
const num = (flag: string) => { const i = args.indexOf(flag); return i >= 0 ? Number(args[i + 1]) : undefined; };
const natTimeout = num('--nat-timeout') ?? DEFAULT_NAT_TIMEOUT;
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--nat-timeout');
if (!files.length || !(natTimeout > 0)) {
  console.error(`usage: sip-register-nat-doctor <trace.sip>... [--nat-timeout seconds (default ${DEFAULT_NAT_TIMEOUT}, an assumption)] [--json] [--color|--no-color]`);
  process.exit(64);
}

const paint = (code: string, s: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const TAG: Record<Severity, string> = {
  error: paint('1;31', 'ERROR'), warn: paint('33', 'WARN '), info: paint('36', 'INFO '), ok: paint('32', 'OK   '),
};

let worst = 0;
const out: unknown[] = [];
for (const file of files) {
  const res = analyzeTrace(readFileSync(file, 'utf8'), { natTimeout });
  if (res.bindings.some((b) => b.findings.some((f) => f.severity === 'error'))) worst = 2;
  if (json) { out.push({ file, ...res }); continue; }
  console.log(paint('1', `== ${file}`) + `  (${res.messages} SIP messages, ${res.keepalives} keepalive packets, ${res.bindings.length} AOR${res.bindings.length === 1 ? '' : 's'})`);
  for (const b of res.bindings) {
    const cu = b.contactSent ? parseUri(b.contactSent) : null;
    console.log(`  ${paint('1', 'AOR')} ${b.aor}  ${b.transport} from ${b.client ?? '?'} to registrar ${b.registrar ?? '?'}`);
    console.log(`  Contact sent    <${cu?.raw ?? '?'}>${cu ? `  (${scopeLabel(cu.host)})` : ''}`);
    console.log(`  Contact stored  ${b.stored ?? '(none)'}${b.granted !== undefined ? `  -> granted ${b.granted} s` : ''}`);
    const ka = Object.entries(b.keepalives).map(([k, n]) => `${n}x ${k}`).join(', ') || 'none';
    console.log(`  REGISTER x${b.registers}${b.challenges ? ` (${b.challenges} challenged)` : ''}, 200 OK at ${b.registeredAt.map((t) => t.toFixed(1)).join(', ') || '-'} s  | keepalive evidence: ${ka}`);
    for (const i of b.invites) console.log(`  INVITE at ${i.at.toFixed(1)} s -> ${i.dst ?? '?'}  sent ${i.sends}x, responses: ${i.responses.join(', ') || 'none'}`);
    console.log(`  NAT timeout assumed ${b.natTimeout} s (--nat-timeout)`);
    for (const f of b.findings) console.log(`    ${TAG[f.severity]} ${f.code.padEnd(27)} ${f.message}`);
    console.log(paint('1', '  Diagnosis:'));
    for (const v of b.verdict) console.log(`    -> ${v}`);
    console.log();
  }
}
if (json) console.log(JSON.stringify(out, null, 2));
process.exit(worst);
