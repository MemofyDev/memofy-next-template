// Aturan di sini adalah penegak AGENTS.md dan DESIGN.md. Jangan dilonggarkan; perbaiki kodenya.
import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const OTHER_UI = {
  group: [
    '@mui/*', 'antd', 'antd/*', '@ant-design/*', '@chakra-ui/*', '@mantine/*', '@radix-ui/*',
    '@headlessui/*', '@heroui/*', '@nextui-org/*', 'react-bootstrap', 'bootstrap', 'bootstrap/*',
    'tailwindcss', 'tailwindcss/*', 'styled-components', 'styled-jsx', 'styled-jsx/*', '@emotion/*',
    'class-variance-authority', '**/components/ui/*',
  ],
  message: 'UI hanya boleh memakai @astryxdesign/* (lihat DESIGN.md).',
};
const CHARTS = {group: ['recharts'], message: 'recharts hanya boleh dipakai di presentation/components/charts.'};
const CSS = {group: ['*.css'], message: 'Import CSS hanya di src/app/layout.tsx.'};

const layer = (name) => [`@/${name}`, `@/${name}/**`, `**/${name}/**`];
const restrict = (folder, forbiddenLayers, extra = [], css = [CSS]) => ({
  files: [`src/${folder}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        OTHER_UI,
        ...css,
        ...(forbiddenLayers.length
          ? [{group: forbiddenLayers.flatMap(layer), message: `Melanggar dependency rule: ${folder} tidak boleh mengimpor layer ini.`}]
          : []),
        ...extra,
      ],
    }],
  },
});
const FRAMEWORK = {
  group: ['react', 'react/*', 'react-dom', 'react-dom/*', 'next', 'next/*', '@astryxdesign/*', 'lucide-react'],
  message: 'Layer ini harus TypeScript murni, tanpa framework.',
};

const config = [
  ...next,
  ...typescript,
  restrict('domain', ['application', 'infrastructure', 'presentation', 'app', 'server'], [FRAMEWORK]),
  restrict('application', ['infrastructure', 'presentation', 'app', 'server'], [FRAMEWORK]),
  restrict('infrastructure', ['application', 'presentation', 'app', 'server'], [FRAMEWORK]),
  restrict('server', ['infrastructure', 'presentation', 'app']),
  restrict('presentation', ['infrastructure', 'app', 'server'], [CHARTS]),
  restrict('presentation/components/charts', ['infrastructure', 'app']),
  restrict('app', ['infrastructure'], [CHARTS]),
  {files: ['src/app/layout.tsx'], rules: {'no-restricted-imports': ['error', {patterns: [OTHER_UI, CHARTS]}]}},
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error',
        {
          selector: 'JSXOpeningElement[name.name=/^(div|span|p|h[1-6]|a|button|input|select|textarea|label|form|table|thead|tbody|tr|td|th|ul|ol|li|img|svg|nav|header|footer|main|section|aside|dialog|hr|style)$/]',
          message: 'Elemen HTML mentah dilarang. Pakai komponen Astryx (npx astryx search "<kebutuhan>").',
        },
        {selector: 'JSXAttribute[name.name=/^(className|xstyle)$/]', message: 'Pakai props komponen atau theme, bukan className/xstyle.'},
        {selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b|\\b(rgb|hsl)a?\\(|\\d+px\\b/]', message: 'Warna/ukuran hardcoded dilarang. Pakai token var(--...).'},
      ],
    },
  },
];

export default config;
