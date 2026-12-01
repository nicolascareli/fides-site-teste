<?php
/**
 * FIDES BENEFICIOS - ENVIO DE PROPOSTAS EMPRESARIAIS
 * Arquivo: enviar-proposta.php (na mesma pasta de empresas.html)
 *
 * - Envia a mesma mensagem para dois destinatarios internos.
 * - Nao exige servicos externos ou bibliotecas PHP adicionais.
 * - Requer hospedagem PHP com funcao mail() habilitada/configurada.
 * - Valida os dados no servidor; usa honeypot e limite simples de tentativas.
 * - Nao armazena os dados preenchidos em banco de dados.
 */

declare(strict_types=1);

// ==========================================================
// 01. CONFIGURACAO - DESTINATARIOS E REMETENTE
// ==========================================================

$destinatarios = [
    'comercial@fidesbeneficios.com.br',
    'nicolas.careli@fidesbeneficios.com.br'
];

// Precisa ser um e-mail real do dominio, permitido como remetente na hospedagem.
$remetente = 'comercial@fidesbeneficios.com.br';

// ==========================================================
// 02. RESPOSTA PARA JAVASCRIPT OU NAVEGADOR SEM JAVASCRIPT
// ==========================================================

header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

function responder(bool $sucesso, string $mensagem, int $codigo = 200): void
{
    http_response_code($codigo);
    $accept = (string) ($_SERVER['HTTP_ACCEPT'] ?? '');
    $json = stripos($accept, 'application/json') !== false;

    if ($json) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(
            ['ok' => $sucesso, 'message' => $mensagem],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
        );
        exit;
    }

    // Tela de retorno simples para navegadores com JavaScript desativado.
    header('Content-Type: text/html; charset=UTF-8');
    $titulo = $sucesso ? 'Solicitação recebida' : 'Não foi possível enviar';
    $cor = $sucesso ? '#2355bf' : '#b02e3e';
    echo '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">';
    echo '<meta name="viewport" content="width=device-width,initial-scale=1">';
    echo '<title>' . htmlspecialchars($titulo, ENT_QUOTES, 'UTF-8') . ' | Fides Empresas</title>';
    echo '</head><body style="margin:0;background:#eef3fc;color:#0a1f54;font-family:Arial,sans-serif">';
    echo '<main style="max-width:580px;margin:10vh auto;padding:35px;background:white;border-radius:18px">';
    echo '<h1 style="font-size:28px;color:' . $cor . '">' . htmlspecialchars($titulo, ENT_QUOTES, 'UTF-8') . '</h1>';
    echo '<p style="line-height:1.7">' . htmlspecialchars($mensagem, ENT_QUOTES, 'UTF-8') . '</p>';
    echo '<p><a href="empresas.html#proposta" style="color:#2355bf;font-weight:bold">Voltar para Fides Empresas</a></p>';
    echo '</main></body></html>';
    exit;
}

// ==========================================================
// 03. SEGURANCA E LEITURA DOS CAMPOS
// ==========================================================

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    responder(false, 'Este endereço recebe apenas formulários enviados pela página Fides Empresas.', 405);
}

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 24000) {
    responder(false, 'O formulário ultrapassou o tamanho permitido.', 413);
}

/** Le um campo com limite; rejeita arrays e retira caracteres de controle. */
function campo(string $chave, int $maxCaracteres, bool $multilinha = false): string
{
    $valor = $_POST[$chave] ?? '';
    if (!is_string($valor)) {
        responder(false, 'Um dos campos está em formato inválido. Revise os dados.', 422);
    }

    $valor = trim($valor);
    $valor = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $valor) ?? '';
    if (!$multilinha) {
        $valor = preg_replace('/\s+/u', ' ', $valor) ?? '';
    }
    $tamanho = function_exists('mb_strlen') ? mb_strlen($valor, 'UTF-8') : strlen($valor);
    if ($tamanho > $maxCaracteres) {
        responder(false, 'Um dos campos está longo demais. Revise e tente novamente.', 422);
    }
    return $valor;
}

// Campo invisivel para capturar bots. Visitantes normais deixam em branco.
if (campo('website', 200) !== '') {
    responder(true, 'Recebemos sua solicitação. Obrigado pelo contato!');
}

$empresa     = campo('company', 100);
$cnpj        = campo('cnpj', 18);
$colabs      = campo('headcount', 6);
$responsavel = campo('contact', 100);
$cargo       = campo('role', 80);
$segmento    = campo('segment', 100);
$email       = campo('email', 120);
$telefone    = campo('phone', 20);
$atuais      = campo('currentBenefits', 300, true);
$objetivos   = campo('goal', 300, true);
$contato     = campo('method', 20);
$simulacao   = campo('scenarioSummary', 900, true);

if ($empresa === '' || $cnpj === '' || $colabs === '' || $responsavel === '' ||
    $cargo === '' || $email === '' || $telefone === '' || $contato === '') {
    responder(false, 'Preencha todos os campos obrigatórios.', 422);
}

$cnpjLimpo = strtoupper((string) preg_replace('/[^A-Za-z0-9]/', '', $cnpj));
if (!preg_match('/^[A-Z0-9]{14}$/', $cnpjLimpo)) {
    responder(false, 'O CNPJ precisa ter 14 caracteres válidos no formato informado.', 422);
}

if (!ctype_digit($colabs) || (int) $colabs < 1 || (int) $colabs > 100000) {
    responder(false, 'Informe um número de colaboradores entre 1 e 100.000.', 422);
}

if (preg_match('/[\r\n]/', $email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    responder(false, 'Informe um endereço de e-mail válido.', 422);
}

$telefoneNumerico = (string) preg_replace('/\D/', '', $telefone);
if (substr($telefoneNumerico, 0, 2) === '55' && strlen($telefoneNumerico) > 11) {
    $telefoneNumerico = substr($telefoneNumerico, 2);
}
if (strlen($telefoneNumerico) < 10 || strlen($telefoneNumerico) > 11) {
    responder(false, 'Informe um telefone com DDD válido.', 422);
}

if (!in_array($contato, ['WhatsApp', 'Telefone', 'E-mail'], true)) {
    responder(false, 'Selecione uma preferência de contato válida.', 422);
}

if (($_POST['consent'] ?? '') !== 'on') {
    responder(false, 'É necessário aceitar as informações sobre uso dos dados.', 422);
}

// Limite basico: ate 5 envios a cada 15 minutos por IP.
// Guarda somente hash do IP e horarios temporarios (nao salva dados do lead).
$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
if ($ip !== '') {
    $arquivoLimite = sys_get_temp_dir() . '/fides_emp_' . hash('sha256', $ip) . '.json';
    $fp = @fopen($arquivoLimite, 'c+');
    if ($fp) {
        if (flock($fp, LOCK_EX)) {
            $conteudo = stream_get_contents($fp);
            $tentativas = json_decode((string) $conteudo, true);
            $tentativas = is_array($tentativas) ? $tentativas : [];
            $agora = time();
            $tentativas = array_values(array_filter(
                $tentativas,
                static fn ($tempo): bool => is_int($tempo) && $tempo > $agora - 900
            ));
            if (count($tentativas) >= 5) {
                flock($fp, LOCK_UN);
                fclose($fp);
                responder(false, 'Muitas tentativas recentes. Tente novamente mais tarde.', 429);
            }
            $tentativas[] = $agora;
            rewind($fp);
            ftruncate($fp, 0);
            fwrite($fp, json_encode($tentativas));
            fflush($fp);
            flock($fp, LOCK_UN);
        }
        fclose($fp);
    }
}

// ==========================================================
// 04. CONSTRUCAO DO E-MAIL (TEXTO UTF-8)
// ==========================================================

$linhas = [
    'NOVA SOLICITACAO DE PROPOSTA - FIDES EMPRESAS',
    '============================================',
    '',
    'DADOS DA EMPRESA',
    'Empresa: ' . $empresa,
    'CNPJ: ' . $cnpj,
    'Numero de colaboradores: ' . $colabs,
    'Responsavel: ' . $responsavel,
    'Cargo: ' . $cargo,
    'Segmento: ' . ($segmento ?: 'Nao informado'),
    'E-mail para resposta: ' . $email,
    'Telefone: ' . $telefone,
    'Preferencia de contato: ' . $contato,
    '',
    'NECESSIDADES',
    'Beneficios atuais: ' . ($atuais ?: 'Nao informado'),
    'O que deseja melhorar: ' . ($objetivos ?: 'Nao informado'),
    '',
    'Solicitacao enviada pelo formulario em fidesbeneficios.com.br/empresas.html',
];

if ($simulacao !== '') {
    $linhas[] = '';
    $linhas[] = 'SIMULACAO INFORMADA PELO VISITANTE';
    $linhas[] = $simulacao;
    $linhas[] = 'Simulacao ilustrativa; nao e previsao ou economia garantida.';
}

$corpo = implode("\r\n", $linhas);
$assunto = '[Fides Empresas] Nova solicitacao de proposta';
$para = implode(', ', $destinatarios);

// Locaweb Linux recomenda \n para cabecalhos e -r para indicar Return-Path.
$eol = PHP_OS_FAMILY === 'Windows' ? "\r\n" : "\n";
$cabecalhos = implode($eol, [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: Fides Empresas <' . $remetente . '>',
    'Reply-To: ' . $email,
    'Return-Path: ' . $remetente
]);
$parametros = PHP_OS_FAMILY === 'Windows' ? '' : '-r' . $remetente;

// mail() confirma aceitacao pelo servidor, nao entrega definitiva na caixa postal.
$aceitoPeloServidor = @mail($para, $assunto, $corpo, $cabecalhos, $parametros);

if (!$aceitoPeloServidor) {
    error_log('Fides Empresas: mail() nao aceitou uma solicitacao. Confira configuracao PHP/e-mail da hospedagem.');
    responder(false, 'Não conseguimos encaminhar sua solicitação agora. Tente novamente ou fale com a Fides pelo WhatsApp.', 503);
}

responder(true, 'Sua solicitação foi encaminhada para envio. Nossa equipe entrará em contato pelo meio informado.');
