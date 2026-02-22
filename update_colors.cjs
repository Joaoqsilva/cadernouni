const fs = require('fs');
const glob = require('glob');

const files = glob.sync('src/components/**/*.tsx');
files.push('src/App.tsx');

let count = 0;

const cDefRegex = /const C = \{[\s\S]*?\};/m;
const newCDef = `const C = {
    bg: 'var(--bg)',
    surface: 'var(--surface)',
    hover: 'var(--hover)',
    border: 'var(--border)',
    text: 'var(--text)',
    muted: 'var(--muted)',
    faint: 'var(--text-faint)',
    primary: 'var(--primary)',
    primaryDim: 'var(--primary-dim)',
    danger: 'var(--danger)',
};`;

for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // Replace strictly C tokens if present
    if (cDefRegex.test(content)) {
        content = content.replace(cDefRegex, newCDef);
        changed = true;
    }

    // Replace hardcoded hex colors that might not be using C directly (like in NotebookPage and App)
    if (content.includes('#121417')) { content = content.replace(/#121417/g, 'var(--bg)'); changed = true; }
    if (content.includes('#1B1F24') || content.includes('#161A1F')) { content = content.replace(/#1B1F24|#161A1F/g, 'var(--surface)'); changed = true; }
    if (content.includes('#232830')) { content = content.replace(/#232830/g, 'var(--hover)'); changed = true; }
    if (content.includes('#2A2F36')) { content = content.replace(/#2A2F36/g, 'var(--border)'); changed = true; }
    if (content.includes('#E1E4E8')) { content = content.replace(/#E1E4E8/g, 'var(--text)'); changed = true; }
    if (content.includes('#9CA3AF')) { content = content.replace(/#9CA3AF/g, 'var(--muted)'); changed = true; }
    if (content.includes('#6B7280')) { content = content.replace(/#6B7280/g, 'var(--text-faint)'); changed = true; }

    if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        count++;
    }
}

console.log('Modified files:', count);
