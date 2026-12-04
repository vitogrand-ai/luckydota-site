<?php
// API LuckyDraft на PHP: замена server.js для обычного хостинга (Hostinger и т.п.).
// Те же адреса: /api/me, /api/login, /api/doc, /api/col, /api/asset, /_blob/<id> (их пробрасывает .htaccess).
// Данные лежат в папке data/: db.json, ver.txt, assets/. Доступ к data/ из браузера закрыт.
declare(strict_types=1);

const MAX_BODY = 31457280;   // 30 МБ
$DATA = __DIR__ . '/data';
@mkdir($DATA . '/assets', 0755, true);
$OWNER_KEY = trim((string)@file_get_contents($DATA . '/owner.key'));
if (strlen($OWNER_KEY) < 16) out(500, ['error' => 'owner.key не задан']);

function out(int $code, $obj): void {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($obj, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

// ---------- хранилище: один файл db.json + блокировка ----------
function lockDb(int $mode) {
  global $DATA;
  $h = fopen($DATA . '/db.lock', 'c');
  flock($h, $mode);
  return $h;
}
function loadDb(): object {
  global $DATA;
  $s = @file_get_contents($DATA . '/db.json');
  $db = $s ? json_decode($s) : null;
  if (!is_object($db)) $db = (object)['docs' => new stdClass(), 'counter' => 0];
  if (!isset($db->docs) || !is_object($db->docs)) $db->docs = new stdClass();
  return $db;
}
function saveDb(object $db): void {
  global $DATA;
  $tmp = $DATA . '/db.json.tmp';
  file_put_contents($tmp, json_encode($db, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  rename($tmp, $DATA . '/db.json');
  file_put_contents($DATA . '/ver.txt', (string)$db->counter);
}
function docBody(object $db, string $p): array {
  $d = $db->docs->{$p} ?? null;
  return $d ? ['exists' => true, 'data' => $d->data, 'v' => $d->v] : ['exists' => false, 'v' => 0];
}
function colBody(object $db, string $p): array {
  $out = []; $v = 0; $pre = $p . '/';
  foreach ($db->docs as $k => $d) {
    $k = (string)$k;
    if (strncmp($k, $pre, strlen($pre)) === 0 && strpos($k, '/', strlen($pre)) === false) {
      $out[] = ['id' => substr($k, strlen($pre)), 'data' => $d->data, 'v' => $d->v];
      $v = max($v, $d->v);
    }
  }
  return ['docs' => $out, 'v' => $v];
}

// ---------- права ----------
function isOwner(): bool {
  global $OWNER_KEY;
  $k = (string)($_SERVER['HTTP_X_OWNER'] ?? '');
  return $k !== '' && hash_equals($OWNER_KEY, $k);
}
function codeTeam(object $db, $code): int {
  $c = strtoupper(trim((string)$code)); if ($c === '') return 0;
  $d = $db->docs->{'live/caps'} ?? null;
  $t = $d->data->codes->{$c} ?? 0;
  return ((int)$t === 1 || (int)$t === 2) ? (int)$t : 0;
}
function canRead(string $p): bool { return $p !== 'live/caps' || isOwner(); }
function canWrite(object $db, string $p): bool {
  if (isOwner()) return true;
  $t = codeTeam($db, $_SERVER['HTTP_X_CODE'] ?? '');
  return $t > 0 && $p === 'cap/t' . $t;   // капитан пишет только в свою ячейку
}
// защита от подбора кода: не больше 20 попыток в минуту с одного IP
function throttled(): bool {
  global $DATA;
  $ip = $_SERVER['REMOTE_ADDR'] ?? '';
  $f = $DATA . '/hits.json';
  $h = fopen($f, 'c+'); flock($h, LOCK_EX);
  $all = json_decode((string)stream_get_contents($h), true) ?: [];
  $now = time();
  foreach ($all as $k => $list) { $all[$k] = array_values(array_filter($list, fn($t) => $now - $t < 60)); if (!$all[$k]) unset($all[$k]); }
  $all[$ip][] = $now;
  ftruncate($h, 0); rewind($h); fwrite($h, json_encode($all));
  flock($h, LOCK_UN); fclose($h);
  return count($all[$ip]) > 20;
}

// ---------- маршруты ----------
$route = (string)($_GET['route'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$p = (string)($_GET['p'] ?? '');

if ($route === 'me') out(200, ['owner' => isOwner()]);

if ($route === 'login') {
  if (throttled()) out(429, ['error' => 'too_many']);
  $l = lockDb(LOCK_SH); $t = codeTeam(loadDb(), $_GET['code'] ?? ''); flock($l, LOCK_UN);
  $t ? out(200, ['team' => $t]) : out(404, ['error' => 'bad_code']);
}

if ($route === 'doc' || $route === 'col') {
  $col = $route === 'col';
  if (!preg_match('#^[A-Za-z0-9_\-/]{1,120}$#', $p)) out(400, ['error' => 'bad_path']);
  if ($method === 'GET') {
    if (!canRead($p)) out(403, ['code' => 'permission-denied']);
    // быстрый ответ: с момента «after» ничего не записывали — db.json не читаем
    $after = isset($_GET['after']) ? (int)$_GET['after'] : -1;
    if ($after > 0 && (int)@file_get_contents($DATA . '/ver.txt') <= $after) out(200, ['v' => $after]);
    $l = lockDb(LOCK_SH); $db = loadDb(); flock($l, LOCK_UN);
    out(200, $col ? colBody($db, $p) : docBody($db, $p));
  }
  if ($method === 'POST' && !$col) {
    $raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
    if (strlen((string)$raw) > MAX_BODY) out(413, ['error' => 'too large']);
    $msg = json_decode($raw ?: '{}');
    if (!is_object($msg)) out(400, ['error' => 'bad_json']);
    $l = lockDb(LOCK_EX); $db = loadDb();
    if (!canWrite($db, $p)) { flock($l, LOCK_UN); out(403, ['code' => 'permission-denied']); }
    $op = $msg->op ?? '';
    $cur = $db->docs->{$p} ?? null;
    if ($op === 'delete') {
      unset($db->docs->{$p}); $db->counter++;
    } elseif ($op === 'set' || $op === 'update') {
      if (!isset($msg->data) || !is_object($msg->data)) { flock($l, LOCK_UN); out(400, ['error' => 'bad_data']); }
      $data = $msg->data;
      if ($op === 'update' && $cur && is_object($cur->data)) {   // как Object.assign: ключи не перенумеровываются
        $data = clone $cur->data;
        foreach ($msg->data as $k => $val) $data->{$k} = $val;
      }
      $db->docs->{$p} = (object)['data' => $data, 'v' => ++$db->counter];
    } else { flock($l, LOCK_UN); out(400, ['error' => 'bad_op']); }
    saveDb($db); flock($l, LOCK_UN);
    out(200, ['ok' => true, 'v' => isset($db->docs->{$p}) ? $db->docs->{$p}->v : 0]);
  }
}

if ($route === 'asset' && $method === 'POST') {
  if (!isOwner()) out(403, ['code' => 'permission-denied']);
  $type = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
  if (!preg_match('#^image/(png|jpeg|webp)$#', $type)) out(415, ['error' => 'only_images']);
  $buf = (string)file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
  if (strlen($buf) > MAX_BODY) out(413, ['error' => 'too large']);
  $id = substr(sha1($buf), 0, 24);
  file_put_contents("$DATA/assets/$id", $buf);
  file_put_contents("$DATA/assets/$id.type", $type);
  out(200, ['id' => $id, 'url' => '/_blob/' . $id]);
}

if ($route === 'blob') {
  $id = (string)($_GET['id'] ?? '');
  $type = preg_match('/^[0-9a-f]{24}$/', $id) ? @file_get_contents("$DATA/assets/$id.type") : false;
  if ($type === false) { http_response_code(404); exit; }
  header('Content-Type: ' . $type);
  header('Cache-Control: public, max-age=31536000, immutable');
  header('X-Content-Type-Options: nosniff');
  header('Content-Length: ' . filesize("$DATA/assets/$id"));
  readfile("$DATA/assets/$id");
  exit;
}

out(404, ['error' => 'not_found']);
