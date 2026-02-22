import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { X, Plus, Check, Trash2, Calendar as CalendarIcon, Clock, AlertCircle } from 'lucide-react';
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
    const { showTodos, setShowTodos, todos, createTodo, toggleTodo, deleteTodo, activeNotebookId, activePageId } = useAppStore();
    const [newTodoText, setNewTodoText] = useState('');
    const [newTodoDueDate, setNewTodoDueDate] = useState('');

    if (!showTodos) return null;

    const handleAddTodo = () => {
        if (newTodoText.trim()) {
            createTodo(newTodoText.trim(), activePageId || undefined, activeNotebookId || undefined, newTodoDueDate || undefined);
            setNewTodoText('');
            setNewTodoDueDate('');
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
            <div className="modal-content" style={{ maxWidth: '640px', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '80vh' }} onClick={e => e.stopPropagation()}>

                {/* Header Area */}
                <div style={{ padding: '32px 32px 24px 32px', background: 'linear-gradient(180deg, var(--primary-dim) 0%, transparent 100%)', borderBottom: `1px solid ${C.border}` }}>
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

                    {/* Sophisticated Input Box */}
                    <div style={{
                        background: C.surface,
                        border: `1px solid ${C.border}`,
                        borderRadius: '16px',
                        padding: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}>
                        <input
                            value={newTodoText}
                            onChange={e => setNewTodoText(e.target.value)}
                            placeholder="O que precisa ser feito?"
                            style={{
                                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                                padding: '8px 12px', fontSize: '14px', color: C.text, fontFamily: 'inherit'
                            }}
                            onKeyDown={e => e.key === 'Enter' && handleAddTodo()}
                        />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', borderLeft: `1px solid ${C.border}`, paddingLeft: '8px' }}>
                            <input
                                type="date"
                                value={newTodoDueDate}
                                onChange={e => setNewTodoDueDate(e.target.value)}
                                style={{
                                    background: 'transparent', border: 'none', outline: 'none',
                                    fontSize: '12px', color: C.muted, cursor: 'pointer', fontFamily: 'inherit',
                                    padding: '4px'
                                }}
                            />
                            <button
                                onClick={handleAddTodo}
                                className="btn-primary"
                                style={{ borderRadius: '10px', height: '36px', width: '36px', padding: 0 }}
                            >
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content Area - Scrollable */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px' }} className="custom-scrollbar">

                    {/* Status Summary */}
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
                        <div style={{ flex: 1, padding: '16px', background: 'rgba(76,141,255,0.05)', borderRadius: '16px', border: `1px solid ${C.primary}22` }}>
                            <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, color: C.primary, margin: 0 }}>Pendentes</p>
                            <p style={{ fontSize: '24px', fontWeight: 800, color: C.text, margin: '4px 0 0 0' }}>{pendingTodos.length}</p>
                        </div>
                        <div style={{ flex: 1, padding: '16px', background: 'rgba(52,211,153,0.05)', borderRadius: '16px', border: `1px solid ${C.success}22` }}>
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
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {pendingTodos.map(todo => (
                                    <div key={todo.id} className="group" style={{
                                        display: 'flex', alignItems: 'center', gap: '16px',
                                        padding: '16px', background: C.surface, borderRadius: '16px',
                                        transition: 'all 0.2s ease', border: `1px solid ${C.border}`,
                                        position: 'relative', overflow: 'hidden'
                                    }}>
                                        <button
                                            onClick={() => toggleTodo(todo.id)}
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
                                            <p style={{ fontSize: '14px', fontWeight: 600, color: C.text, margin: 0 }}>{todo.text}</p>
                                            {todo.dueDate && (
                                                <p style={{ fontSize: '12px', color: new Date(todo.dueDate) < new Date() ? C.danger : C.muted, margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <CalendarIcon size={12} /> {formatDate(todo.dueDate)}
                                                    {new Date(todo.dueDate) < new Date() && <span style={{ fontWeight: 700 }}>(Atrasada)</span>}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => deleteTodo(todo.id)}
                                            style={{
                                                width: '32px', height: '32px', borderRadius: '8px',
                                                background: 'rgba(239, 68, 68, 0.08)', color: C.danger,
                                                border: 'none', cursor: 'pointer', opacity: 0,
                                                transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}
                                            className="group-hover:opacity-100"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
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
                                        <p style={{ fontSize: '14px', color: C.text, textDecoration: 'line-through', flex: 1, margin: 0 }}>{todo.text}</p>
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
