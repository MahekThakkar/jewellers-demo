<?php
header('Content-Type: application/json');
$key = getenv('GOLDAPI_KEY');            // set on the server, never in JavaScript
$cache = sys_get_temp_dir() . '/metal-rates.json';
$ttl = 3600;                             // lower only if your API plan allows
if (is_file($cache) && time() - filemtime($cache) < $ttl) { readfile($cache); exit; }

function fail() { http_response_code(502); exit('{"error":"rates unavailable"}'); }
function get($metal, $key) {
  $c = curl_init("https://www.goldapi.io/api/$metal/INR");
  curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_HTTPHEADER => ["x-access-token: $key"]]);
  $d = json_decode(curl_exec($c), true);
  if (curl_getinfo($c, CURLINFO_HTTP_CODE) !== 200 || empty($d['price'])) fail();
  return $d;
}
if (!$key) fail();
$g = get('XAU', $key); $s = get('XAG', $key);
$oz = 31.1034768;
function row($label, $unit, $d, $factor) {
  return ['label' => $label, 'unit' => $unit, 'price' => $d['price'] * $factor, 'change' => $d['ch'] * $factor, 'percent' => $d['chp']];
}
$out = json_encode(['updated' => min($g['timestamp'], $s['timestamp']), 'rates' => [
  row('24K Gold', 'per 10 grams', $g, 10 / $oz),
  row('22K Gold', 'per 10 grams', $g, 10 / $oz * 22 / 24),
  row('18K Gold', 'per 10 grams', $g, 10 / $oz * 18 / 24),
  row('Silver', 'per kilogram', $s, 1000 / $oz)
]]);
file_put_contents($cache, $out, LOCK_EX);
echo $out;
