<?php
// روابط الشاشات من ClickERP من غير اتصال بقاعدة البيانات (بيستخدمها parity.py). التشغيل: php routes.php <مسار ClickERP>
error_reporting(0);
foreach (['DB_CONNECTION' => 'sqlite', 'DB_DATABASE' => ':memory:', 'CACHE_DRIVER' => 'array', 'SESSION_DRIVER' => 'array', 'QUEUE_CONNECTION' => 'sync', 'MAIL_MAILER' => 'array', 'LOG_CHANNEL' => 'null'] as $k => $v) { putenv("$k=$v"); $_ENV[$k] = $_SERVER[$k] = $v; }
chdir($argv[1]);
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$o = [];
foreach ($app['router']->getRoutes() as $r) {
    if (!in_array('GET', $r->methods())) continue;
    $o[] = [$r->uri(), $r->getName(), class_basename(strtok($r->getActionName(), '@')) . '@' . ($r->getActionMethod() ?: '')];
}
echo json_encode($o, JSON_UNESCAPED_SLASHES);
