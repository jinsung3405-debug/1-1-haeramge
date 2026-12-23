import { boothKey, checkBoothKey, checkPassword, deviceCookies, guard, loginCookies, logoutCookies, send } from './_auth.js';

export default guard(async (req, res) => {
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', logoutCookies());
    return send(res, 200, { ok: true });
  }
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'method' });
  if (req.body?.key !== undefined && checkBoothKey(req.body.key)) {
    res.setHeader('Set-Cookie', deviceCookies());
    return send(res, 200, { ok: true });
  }
  if (!checkPassword(req.body?.password)) {
    await new Promise((r) => setTimeout(r, 800)); // 무작위 대입을 늦춘다
    return send(res, 401, { ok: false, error: 'password' });
  }
  res.setHeader('Set-Cookie', loginCookies());
  send(res, 200, { ok: true, key: boothKey() }); // 선생님 메뉴의 부스 링크 복사용
});
