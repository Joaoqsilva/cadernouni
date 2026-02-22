import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { X, ChevronRight, BookOpen, Pencil, Search, Layers, ArrowRight } from 'lucide-react';

const C = {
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
};

const TUTORIAL_STEPS = [
    {
        icon: '📓',
        title: 'Bem-vindo ao CadernoUni!',
        description: 'Seu caderno digital universitário com visual realista. Organize suas anotações como em um caderno físico, mas com superpoderes digitais.',
    },
    {
        icon: '📝',
        title: 'Escrever Anotações',
        description: 'Use o editor para escrever suas anotações diretamente nas linhas pautadas. O texto se ajusta automaticamente às linhas do caderno. Suporta negrito, itálico, listas e checklists.',
    },
    {
        icon: '🎨',
        title: 'Fazer Desenhos',
        description: 'Alterne para o modo desenho na barra inferior. Use caneta, marca-texto e borracha com diversas cores e espessuras. Perfeito para diagramas e anotações visuais.',
    },
    {
        icon: '📄',
        title: 'Navegar Páginas',
        description: 'Use as setas na barra inferior ou as teclas ← → do teclado. Adicione novas páginas automaticamente ao avançar além da última.',
    },
    {
        icon: '🔍',
        title: 'Busca Global',
        description: 'Use Ctrl+K para buscar texto em todos os cadernos. Os resultados mostram snippets e você pode clicar para ir direto à página.',
    },
    {
        icon: '📇',
        title: 'Flashcards & Tarefas',
        description: 'Crie flashcards a partir do texto e gerencie tarefas com datas. Exporte flashcards em formato JSON compatível com Anki.',
    },
    {
        icon: '🧮',
        title: 'Equações LaTeX',
        description: 'Insira fórmulas matemáticas usando LaTeX na barra inferior. Perfeito para Cálculo, Física e outras matérias exatas.',
    },
];

export function Tutorial() {
    const { showTutorial, setShowTutorial } = useAppStore();
    const [step, setStep] = useState(0);

    if (!showTutorial) return null;

    const currentStep = TUTORIAL_STEPS[step];

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '520px', padding: '36px 40px' }} onClick={e => e.stopPropagation()}>
                {/* Close */}
                <button
                    onClick={() => setShowTutorial(false)}
                    className="absolute top-4 right-4 btn-icon"
                >
                    <X size={18} />
                </button>

                {/* Step Content */}
                <div className="text-center animate-fade-in-up" key={step}>
                    <div className="text-5xl mb-4">{currentStep.icon}</div>
                    <h2
                        className="text-2xl font-bold mb-3"
                        style={{ color: C.text }}
                    >
                        {currentStep.title}
                    </h2>
                    <p className="text-sm leading-relaxed mb-6" style={{ color: C.muted }}>
                        {currentStep.description}
                    </p>
                </div>

                {/* Progress Dots */}
                <div className="flex items-center justify-center gap-2 mb-6">
                    {TUTORIAL_STEPS.map((_, i) => (
                        <div
                            key={i}
                            className="rounded-full transition-all cursor-pointer"
                            style={{
                                width: i === step ? 24 : 8,
                                height: 8,
                                background: i === step ? C.primary : C.faint,
                                opacity: i === step ? 1 : 0.3,
                            }}
                            onClick={() => setStep(i)}
                        />
                    ))}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => setShowTutorial(false)}
                        className="btn-ghost text-xs"
                    >
                        Pular tutorial
                    </button>
                    <div className="flex gap-2">
                        {step > 0 && (
                            <button onClick={() => setStep(step - 1)} className="btn-ghost text-xs">
                                ← Anterior
                            </button>
                        )}
                        {step < TUTORIAL_STEPS.length - 1 ? (
                            <button onClick={() => setStep(step + 1)} className="btn-primary text-xs flex items-center gap-1">
                                Próximo <ArrowRight size={14} />
                            </button>
                        ) : (
                            <button onClick={() => setShowTutorial(false)} className="btn-primary text-xs">
                                Começar! 🚀
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
