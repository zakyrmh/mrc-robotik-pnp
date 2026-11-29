import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function readPublicPolicy(file: 'kebijakan-privasi.md' | 'syarat-dan-ketentuan.md') {
  const source = readFileSync(join(process.cwd(), 'docs/06-security-compliance/public', file), 'utf8');
  // The approval table is for the internal sign-off workflow.
  return source.split(/^## Persetujuan Dokumen Sebelum Publikasi\s*$/m)[0].trimEnd();
}

export function PolicyDocument({ source }: { source: string }) {
  return (
    <div className="space-y-4 wrap-break-word [&_a]:text-primary [&_a]:underline [&_blockquote]:rounded-lg [&_blockquote]:bg-primary-soft [&_blockquote]:p-4 [&_blockquote]:text-primary [&_h2]:mt-7 [&_h3]:mt-4 [&_h3]:font-bold [&_hr]:border-border [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_td]:border [&_td]:border-border [&_td]:p-3 [&_th]:border [&_th]:border-border [&_th]:bg-secondary [&_th]:p-3">
      <Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
        table: ({ children }) => (
          <div role="region" aria-label="Tabel kebijakan" tabIndex={0} className="overflow-x-auto rounded-md">
            <table className="w-full border-collapse text-sm">{children}</table>
          </div>
        ),
      }}>
        {source}
      </Markdown>
    </div>
  );
}
