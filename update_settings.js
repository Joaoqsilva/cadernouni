import fs from 'fs';

const pt = 'src/components/SettingsModal.tsx';
let txt = fs.readFileSync(pt, 'utf8');

txt = txt.replace('reducedMotion: false,', 'reducedMotion: false,\n            darkPaper: false,');

const searchToggle = `<Toggle
                                    checked={settings.spellCheck}`;

const replaceToggle = `<Toggle
                                    checked={settings.darkPaper}
                                    onChange={v => updateSettings({ darkPaper: v })}
                                    label="Papel Modo Escuro"
                                    description="Aplicar aspecto escuro no fundo da folha"
                                />
                                <Toggle
                                    checked={settings.spellCheck}`;

txt = txt.replace(searchToggle, replaceToggle);
fs.writeFileSync(pt, txt, 'utf8');
