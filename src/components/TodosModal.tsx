import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { X, Plus, Check, Trash2, Calendar as CalendarIcon, Clock, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDate } from '@/lib/utils';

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
    success: 'var(--success)',
};

export function TodosModal() {
    const {
        showTodos, setShowTodos, todos, createTodo, toggleTodo,
        deleteTodo, activeNotebookId, activePageId, updateTodo
    } = useAppStore();

    const [newTodoText, setNewTodoText] = useState('');
    const [newTodoDescription, setNewTodoDescription] = useState('');
    const [newTodoDueDate, setNewTodoDueDate] = useState('');
    const [showDescriptionInput, setShowDescriptionInput] = useState(false);
    const [expandedTodoId, setExpandedTodoId] = useState<string | null>(null);

    if (!showTodos) return null;

    const handleAddTodo = () => {
        if (newTodoText.trim()) {
            createTodo(
                newTodoText.trim(),
                activePageId || undefined,
                activeNotebookId || undefined,
                newTodoDueDate || undefined,
                newTodoDescription.trim() || undefined
            );
            setNewTodoText('');
            setNewTodoDescription('');
            setNewTodoDueDate('');
            setShowDescriptionInput(false);
        }
    };

    const pendingTodos = todos.filter(t => !t.completed).sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
    const completedTodos = todos.filter(t => t.completed);

    return (
        <div className="modal-overlay" onClick={() => setShowTodos(false)}>
            <div className="modal-content" style={{ maxWidth: '640px', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '85vh' }} onClick={e => e.stopPropagation()}>

                {/* Header Area */}
                <div style={{ padding: '32px 32px 24px 32px', background: `linear-gradient(180deg, ${C.primaryDim} 0%, transparent 100%)`, borderBottom: `1px solid ${C.border}` }}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 style={{ fontSize: '24px', fontWeight: 800, color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ width: '40px', height: '40px', background: C.primary, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                                    <Clock size={20} />
                                </span>
                                Tarefas & Agenda
                            </h2>
                            <p style={{ fontSize: '13px', color: C.muted, margin: '4px 0 0 52px' }}>Organize seus estudos e prazos importantes.</p>
                        </div>
                        <button onClick={() => setShowTodos(false)} className="btn-icon" style={{ background: C.surface }}>
                            <X size={18} />
                        </button>
                    </div>

                    {/* Enhanced Input Box */}
                    <div style={{
                        background: C.surface,
                        border: `1px solid ${C.border}`,
                        borderRadius: '20px',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input
                                value={newTodoText}
                                onChange={e => setNewTodoText(e.target.value)}
                                placeholder="O que precisa ser feito?"
                                style={{
                                    flex: 1, background: 'transparent', border: 'none', outline: 'none',
                                    padding: '4px 8px', fontSize: '15px', color: C.text, fontWeight: 500, fontFamily: 'inherit'
                                }}
                                onKeyDown={e => e.key === 'Enter' && handleAddTodo()}
                            />
                            <button
                                onClick={() => setShowDescriptionInput(!showDescriptionInput)}
                                style={{
                                    background: showDescriptionInput ? C.primaryDim : 'transparent',
                                    color: showDescriptionInput ? C.primary : C.muted,
                                    border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600
                                }}
                            >
                                <MessageSquare size={14} /> Descrição
                            </button>
                        </div>

                        {showDescriptionInput && (
                            <textarea
                                value={newTodoDescription}
                                onChange={e => setNewTodoDescription(e.target.value)}
                                placeholder="Adicione detalhes extras aqui..."
                                style={{
                                    width: '100%', background: C.bg, border: `1px solid ${C.border}`, borderRadius: '10px',
                                    padding: '10px', fontSize: '13px', color: C.text, minHeight: '60px', outline: 'none',
                                    resize: 'none', fontFamily: 'inherit'
                                }}
                            />
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${C.border}`, paddingTop: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: C.bg, padding: '6px 12px', borderRadius: '10px', border: `1px solid ${C.border}` }}>
                                    <CalendarIcon size={14} color={C.muted} />
                                    <input
                                        type="date"
                                        value={newTodoDueDate}
                                        onChange={e => setNewTodoDueDate(e.target.value)}
                                        style={{
                                            background: 'transparent', border: 'none', outline: 'none',
                                            fontSize: '13px', color: C.text, cursor: 'pointer', fontFamily: 'inherit'
                                        }}
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleAddTodo}
                                className="btn-primary"
                                style={{ borderRadius: '12px', height: '36px', padding: '0 16px', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <Plus size={18} /> Criar Tarefa
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content Area - Scrollable */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }} className="custom-scrollbar">

                    {/* Status Summary */}
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
                        <div style={{ flex: 1, padding: '16px', background: C.primaryDim, borderRadius: '16px', border: `1px solid ${C.primary}33` }}>
                            <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, color: C.primary, margin: 0 }}>Pendentes</p>
                            <p style={{ fontSize: '24px', fontWeight: 800, color: C.text, margin: '4px 0 0 0' }}>{pendingTodos.length}</p>
                        </div>
                        <div style={{ flex: 1, padding: '16px', background: `${C.success}15`, borderRadius: '16px', border: `1px solid ${C.success}33` }}>
                            <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, color: C.success, margin: 0 }}>Concluídas</p>
                            <p style={{ fontSize: '24px', fontWeight: 800, color: C.text, margin: '4px 0 0 0' }}>{completedTodos.length}</p>
                        </div>
                    </div>

                    {/* Pending Section */}
                    <div style={{ marginBottom: '32px' }}>
                        <h3 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: C.faint, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            Próximas Tarefas
                            <div style={{ flex: 1, height: '1px', background: C.border }} />
                        </h3>

                        {pendingTodos.length === 0 ? (
                            <div style={{ padding: '40px 0', textAlign: 'center' }}>
                                <div style={{ fontSize: '40px', marginBottom: '12px' }}>✨</div>
                                <p style={{ color: C.muted, fontSize: '14px' }}>Tudo limpo! Aproveite seu tempo livre.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {pendingTodos.map(todo => {
                                    const isExpanded = expandedTodoId === todo.id;
                                    return (
                                        <div key={todo.id} className="group" style={{
                                            display: 'flex', flexDirection: 'column',
                                            padding: '16px', background: C.surface, borderRadius: '18px',
                                            transition: 'all 0.2s ease', border: `1.5px solid ${isExpanded ? C.primary : C.border}`,
                                            boxShadow: isExpanded ? '0 8px 24px rgba(0,0,0,0.08)' : 'none',
                                            cursor: 'pointer'
                                        }} onClick={() => setExpandedTodoId(isExpanded ? null : todo.id)}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); toggleTodo(todo.id); }}
                                                    style={{
                                                        width: '24px', height: '24px', borderRadius: '50%',
                                                        border: `2px solid ${C.border}`, background: 'transparent',
                                                        cursor: 'pointer', transition: 'all 0.2s ease',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        flexShrink: 0
                                                    }}
                                                    onMouseEnter={e => e.currentTarget.style.borderColor = C.primary}
                                                    onMouseLeave={e => e.currentTarget.style.borderColor = C.border}
                                                />
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <p style={{ fontSize: '14px', fontWeight: 700, color: C.text, margin: 0 }}>{todo.text}</p>
                                                    {todo.dueDate && (
                                                        <p style={{ fontSize: '11px', color: new Date(todo.dueDate) < new Date() ? C.danger : C.muted, margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                                                            <CalendarIcon size={12} /> {formatDate(todo.dueDate)}
                                                            {new Date(todo.dueDate) < new Date() && <span style={{ fontWeight: 800 }}>(Atrasada)</span>}
                                                        </p>
                                                    )}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    {todo.description && !isExpanded && <MessageSquare size={14} color={C.primary} opacity={0.6} />}
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); deleteTodo(todo.id); }}
                                                        style={{
                                                            width: '32px', height: '32px', borderRadius: '10px',
                                                            background: 'rgba(239, 68, 68, 0.08)', color: C.danger,
                                                            border: 'none', cursor: 'pointer',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                        }}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                    {isExpanded ? <ChevronUp size={16} color={C.muted} /> : <ChevronDown size={16} color={C.muted} />}
                                                </div>
                                            </div>

                                            {isExpanded && (
                                                <div style={{ marginTop: '16px', padding: '12px', background: C.bg, borderRadius: '12px', borderLeft: `3px solid ${C.primary}` }}>
                                                    <p style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 800, color: C.primary, margin: '0 0 8px 0', letterSpacing: '0.5px' }}>Descrição / Notas</p>
                                                    <textarea
                                                        value={todo.description || ''}
                                                        onChange={(e) => updateTodo(todo.id, { description: e.target.value })}
                                                        onClick={e => e.stopPropagation()}
                                                        placeholder="Nenhuma descrição adicionada..."
                                                        style={{
                                                            width: '100%', background: 'transparent', border: 'none',
                                                            fontSize: '13px', color: C.text, minHeight: '80px', outline: 'none',
                                                            resize: 'none', fontFamily: 'inherit', lineHeight: '1.5'
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Completed Section */}
                    {completedTodos.length > 0 && (
                        <div>
                            <h3 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: C.faint, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                Concluídas
                                <div style={{ flex: 1, height: '1px', background: C.border }} />
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {completedTodos.map(todo => (
                                    <div key={todo.id} style={{
                                        display: 'flex', alignItems: 'center', gap: '16px',
                                        padding: '12px 16px', background: C.surface, borderRadius: '12px',
                                        opacity: 0.6, border: `1px solid ${C.border}`
                                    }}>
                                        <button
                                            onClick={() => toggleTodo(todo.id)}
                                            style={{
                                                width: '24px', height: '24px', borderRadius: '50%',
                                                background: C.success, border: 'none',
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: '#fff', flexShrink: 0
                                            }}
                                        >
                                            <Check size={14} strokeWidth={3} />
                                        </button>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '14px', color: C.text, textDecoration: 'line-through', margin: 0 }}>{todo.text}</p>
                                            {todo.description && <p style={{ fontSize: '11px', color: C.muted, margin: '2px 0 0 0', fontStyle: 'italic' }}>Com descrição</p>}
                                        </div>
                                        <button
                                            onClick={() => deleteTodo(todo.id)}
                                            style={{ background: 'transparent', border: 'none', color: C.muted, cursor: 'pointer' }}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
