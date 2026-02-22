import fs from 'fs';

const path = 'src/components/Sidebar.tsx';
let txt = fs.readFileSync(path, 'utf8');

const searchState = `    const [searchQuery, setSearchQuery] = useState('');`;
const replaceState = `    const [searchQuery, setSearchQuery] = useState('');
    const [isPrincipalOpen, setIsPrincipalOpen] = useState(true);
    const [activePrincipalLink, setActivePrincipalLink] = useState('Explorar');`;

const sectionSearch = `<span style={{ fontSize: '11px', fontWeight: 600, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '1.5px', display: 'block', padding: '0 8px', marginBottom: '10px' }}>Principal</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <QuickLink icon={<Compass size={18} />} label="Explorar" count={0} active={true} />
                    <QuickLink icon={<Clock size={18} />} label="Recentes" count={3} />
                    <QuickLink icon={<Star size={18} />} label="Favoritos" count={starredPagesCount} />
                </div>`;

const sectionReplace = `<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', marginBottom: '10px', cursor: 'pointer' }} onClick={() => setIsPrincipalOpen(!isPrincipalOpen)}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '1.5px' }}>Principal</span>
                    {isPrincipalOpen ? <ChevronDown size={14} color={C.textFaint} /> : <ChevronRight size={14} color={C.textFaint} />}
                </div>
                {isPrincipalOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <QuickLink icon={<Compass size={18} />} label="Explorar" count={0} active={activePrincipalLink === 'Explorar'} onClick={() => { setActivePrincipalLink('Explorar'); setSearchQuery(''); }} />
                        <QuickLink icon={<Clock size={18} />} label="Recentes" count={3} active={activePrincipalLink === 'Recentes'} onClick={() => { setActivePrincipalLink('Recentes'); setSearchQuery(''); }} />
                        <QuickLink icon={<Star size={18} />} label="Favoritos" count={starredPagesCount} active={activePrincipalLink === 'Favoritos'} onClick={() => { setActivePrincipalLink('Favoritos'); setSearchQuery(''); }} />
                    </div>
                )}`;

const quickLinkSearch = `function QuickLink({ icon, label, count, active }: { icon: React.ReactNode; label: string; count: number; active?: boolean }) {
    const base: React.CSSProperties = {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 12px', height: '40px', borderRadius: '10px',
        cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative',
        background: active ? C.primaryDim : 'transparent',
        borderLeft: active ? \`3px solid \${C.primary}\` : '3px solid transparent',
    };
    return (
        <div
            style={base}`;

const quickLinkReplace = `function QuickLink({ icon, label, count, active, onClick }: { icon: React.ReactNode; label: string; count: number; active?: boolean; onClick?: () => void }) {
    const base: React.CSSProperties = {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 12px', height: '40px', borderRadius: '10px',
        cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative',
        background: active ? C.primaryDim : 'transparent',
        borderLeft: active ? \`3px solid \${C.primary}\` : '3px solid transparent',
    };
    return (
        <div
            style={base}
            onClick={onClick}`;

txt = txt.replace(searchState, replaceState);
txt = txt.replace(sectionSearch, sectionReplace);
txt = txt.replace(quickLinkSearch, quickLinkReplace);

fs.writeFileSync(path, txt, 'utf8');
