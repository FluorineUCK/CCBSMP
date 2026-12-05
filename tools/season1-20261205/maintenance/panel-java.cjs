const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const root = 'C:/Users/Administrator/Desktop/CCBSMP';
const dir = root + '/maintenance/java21-20261130';
const id = '4195d4232ede4ab98a871c993e4ee382';
const action = process.argv[2];
if (!['inspect', 'prepare', 'stop', 'switch', 'start', 'restore-events', 'rollback-path'].includes(action)) throw Error('Unknown action');
const read = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const global = read('C:/MCSManager/daemon/data/Config/global.json');
const backup = dir + '/instance-before.json';
const ws = new WebSocket('ws://127.0.0.1:24444/socket.io/?EIO=4&transport=websocket');
const pending = new Map();
const timer = setTimeout(() => { console.error('Operation timed out; inspect state before retry'); process.exit(1); }, 60000);
const send = (event, data) => new Promise((resolve, reject) => {
  const uuid = randomUUID(); pending.set(uuid, { resolve, reject });
  ws.send('42' + JSON.stringify([event, { uuid, data }]));
});
async function main() {
  if (await send('auth', global.key) !== true) throw Error('Authentication failed');
  const detail = await send('instance/detail', { instanceUuid: id });
  const cfg = detail.config;
  if (cfg.cwd.replaceAll('\\', '/').toLowerCase() !== root.toLowerCase()) throw Error('Wrong instance directory');
  const update = config => send('instance/update', { instanceUuid: id, config });
  if (action === 'prepare') {
    fs.writeFileSync(backup, JSON.stringify(cfg, null, 2), { flag: 'wx' });
    const args = fs.readFileSync(root + '/user_jvm_args.txt');
    fs.writeFileSync(dir + '/user_jvm_args-before.txt', args, { flag: 'wx' });
    await update({ eventTask: { ...cfg.eventTask, autoRestart: false } });
  } else if (action === 'stop') {
    if (cfg.eventTask.autoRestart) throw Error('Automatic restart must first be disabled');
    await send('instance/stop', { instanceUuids: [id] });
  } else if (action === 'switch' || action === 'rollback-path') {
    if (detail.status !== 0) throw Error('Instance must be stopped: ' + detail.status);
    const old = read(backup);
    let command = old.startCommand;
    if (action === 'switch') {
      const names = fs.readdirSync(dir + '/runtime').filter(n => fs.existsSync(path.join(dir, 'runtime', n, 'bin/java.exe')));
      if (names.length !== 1) throw Error('Ambiguous runtime');
      const java = path.join(dir, 'runtime', names[0], 'bin/java.exe');
      const oldJava = '"C:\\Program Files\\Java\\jdk-21.0.11\\bin\\java.exe"';
      if (!command.startsWith(oldJava)) throw Error('Unexpected old Java');
      if (cfg.startCommand !== command) throw Error('Start command concurrently changed');
      command = '"' + java + '"' + command.slice(oldJava.length);
    }
    await update({ startCommand: command });
  } else if (action === 'start') {
    if (detail.status !== 0) throw Error('Instance must be stopped: ' + detail.status);
    await send('instance/open', { instanceUuids: [id] });
  } else if (action === 'restore-events') {
    await update({ eventTask: read(backup).eventTask });
  }
  const now = await send('instance/detail', { instanceUuid: id });
  console.log(JSON.stringify({ action, status: now.status, startCommand: now.config.startCommand, eventTask: now.config.eventTask,
    jvmArgsSHA256: createHash('sha256').update(fs.readFileSync(root + '/user_jvm_args.txt')).digest('hex') }));
  clearTimeout(timer); ws.close();
}
ws.addEventListener('error', () => { console.error('WebSocket failure'); process.exit(1); });
ws.addEventListener('message', ({ data }) => {
  const msg = String(data);
  if (msg === '2') { ws.send('3'); return; }
  if (msg.startsWith('0')) { ws.send('40'); return; }
  if (msg.startsWith('40')) { main().catch(e => { console.error(e.message); process.exit(1); }); return; }
  if (!msg.startsWith('42')) return;
  const [event, packet] = JSON.parse(msg.slice(2));
  const item = pending.get(packet.uuid);
  if (!item) return;
  pending.delete(packet.uuid);
  if (packet.status !== 200) item.reject(Error(event + ' failed: ' + JSON.stringify(packet.data)));
  else item.resolve(packet.data);
});
