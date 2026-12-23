import { env, guard, hasRole, send } from './_auth.js';

const SCRIPT = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/;
const OPS = { sync: 'device', edit: 'device', cancel: 'teacher', reset: 'teacher' };

// 브라우저 대신 구글 앱스스크립트를 호출한다. 학생 화면에는 시트 주소와 암호를 보여 주지 않는다.
export default guard(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'method' });
  const { op, id, records, have, sheet } = req.body || {};
  if (!Object.hasOwn(OPS, op)) return send(res, 400, { ok: false, error: 'op' });

  // 패드 전용 링크로 연 기기는 시트 주소와 암호를 직접 보낸다. 앱스스크립트 주소만 허용하고, 암호는 앱스스크립트가 확인한다.
  if (sheet !== undefined) {
    if (!SCRIPT.test(sheet?.url) || typeof sheet.token !== 'string') return send(res, 400, { ok: false, error: 'sheet' });
    return relay(res, sheet.url, { token: sheet.token, op, id, records, have });
  }

  if (!hasRole(req, 'device')) return send(res, 401, { ok: false, error: 'auth' });
  if (!hasRole(req, OPS[op])) return send(res, 403, { ok: false, error: 'teacher' });
  await relay(res, env('SHEET_URL'), { token: env('SHEET_TOKEN'), op, id, records, have });
});

async function relay(res, url, payload) {
  // 앱스스크립트에는 수정 기능이 없어, 지운 뒤 같은 순번으로 다시 올린다
  if (payload.op === 'edit') {
    if (!Array.isArray(payload.records) || payload.records.length !== 1 || payload.records[0]?.id !== payload.id)
      return send(res, 400, { ok: false, error: 'op' });
    if (!(await ask(res, url, { ...payload, op: 'cancel', records: undefined }))) return;
    payload = { ...payload, op: 'sync' };
  }
  const data = await ask(res, url, payload);
  if (data) send(res, 200, { ok: true, visits: data.visits });
}

// 실패하면 오류 응답을 보내고 undefined를 돌려준다
async function ask(res, url, payload) {
  let data;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    });
    data = JSON.parse(await r.text());
  } catch (e) {
    console.error('앱스스크립트 호출 실패:', e.message);
    return void send(res, 502, { ok: false, error: 'sheet' });
  }
  if (!data.ok || !Array.isArray(data.visits)) {
    console.error('앱스스크립트 오류:', data.error);
    return void send(res, 502, { ok: false, error: data.error === 'token' ? 'token' : 'sheet' });
  }
  return data;
}
