import * as vscode from 'vscode';
import * as path from 'node:path';

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function markdownToHtml(md: string): string {
  const lines = md.split('\n');
  const html: string[] = [];
  let inList = false;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('### ')) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('- ')) {
      if (!inList) { html.push('<ul>'); inList = true; }
      const body = escapeHtml(line.slice(2)).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      html.push(`<li>${body}</li>`);
    } else if (line.startsWith('_') && line.endsWith('_')) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<p class="muted">${escapeHtml(line.slice(1, -1))}</p>`);
    } else if (line.trim() === '') {
      if (inList) { html.push('</ul>'); inList = false; }
    } else {
      if (inList) { html.push('</ul>'); inList = false; }
      const body = escapeHtml(line).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      html.push(`<p>${body}</p>`);
    }
  }
  if (inList) html.push('</ul>');
  return html.join('\n');
}

function receiptHtml(body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
<style>
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 16px; line-height: 1.5; }
  code { background: var(--vscode-textCodeBlock-background); padding: 1px 5px; border-radius: 4px; font-family: var(--vscode-editor-font-family); }
  h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--vscode-descriptionForeground); margin-top: 20px; }
  .muted { color: var(--vscode-descriptionForeground); font-size: 12px; }
  ul { padding-left: 20px; }
</style></head>
<body>${body}</body></html>`;
}

export function activate(context: vscode.ExtensionContext): void {
  const disposable = vscode.commands.registerCommand('testreceipt.showReceipt', async () => {
    const { loadReceipt, renderMarkdown } = await import('../../dist/core/index.js');
    const workspace = vscode.workspace.workspaceFolders?.[0];
    const receiptPath = workspace
      ? path.join(workspace.uri.fsPath, '.testreceipt', 'receipt.json')
      : path.join(process.cwd(), '.testreceipt', 'receipt.json');

    const panel = vscode.window.createWebviewPanel('testreceipt.receipt', 'TestReceipt', vscode.ViewColumn.One, {
      enableScripts: false,
    });

    let body: string;
    try {
      const receipt = loadReceipt(receiptPath);
      body = receiptHtml(markdownToHtml(renderMarkdown(receipt)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      body = receiptHtml(`<h3>No receipt found</h3><p>${escapeHtml(msg)}</p><p>Run <code>testreceipt run &lt;test-command&gt;</code> first.</p>`);
    }
    panel.webview.html = body;
  });
  context.subscriptions.push(disposable);
}

export function deactivate(): void {}
