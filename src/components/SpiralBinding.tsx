import React from 'react';
import { useAppStore } from '@/store/useAppStore';

interface SpiralBindingProps {
    count?: number;
}

export function SpiralBinding({ count = 28 }: SpiralBindingProps) {
    const { settings } = useAppStore();
    const rings = Array.from({ length: count }, (_, i) => i);
    const spacing = settings.lineSpacing || 26;
    const topOffset = 22;

    return (
        <div className="spiral-binding" style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '45px',
            zIndex: 100,
            pointerEvents: 'none'
        }}>
            {/* Dark strip background where the holes are */}
            <div
                style={{
                    position: 'absolute',
                    left: '32px',
                    top: 0,
                    bottom: 0,
                    width: '12px',
                    background: 'rgba(0,0,0,0.05)',
                    boxShadow: 'inset 0 0 5px rgba(0,0,0,0.1)',
                }}
            />

            {rings.map(i => (
                <React.Fragment key={i}>
                    {/* Paper hole */}
                    <div
                        style={{
                            position: 'absolute',
                            top: `${topOffset + i * spacing + 4}px`,
                            left: '34px',
                            width: '8px',
                            height: '12px',
                            background: '#1a1a1a',
                            borderRadius: '4px',
                            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)',
                        }}
                    />

                    {/* Spiral ring wire */}
                    <div
                        className="spiral-ring-enhanced"
                        style={{
                            position: 'absolute',
                            top: `${topOffset + i * spacing}px`,
                            left: '4px',
                            width: '36px',
                            height: '20px',
                            borderRadius: '10px 4px 4px 10px',
                            background: 'transparent',
                            // Simulando o arame metálico
                            borderLeft: '4.5px solid #bbb',
                            borderTop: '3px solid #ddd',
                            borderBottom: '3.5px solid #777',
                            borderRight: '1px solid transparent',
                            transform: 'rotate(-2deg)',
                            zIndex: 2,
                        }}
                    >
                        {/* Shine on the wire */}
                        <div
                            style={{
                                position: 'absolute',
                                top: '1px',
                                left: '1px',
                                width: '10px',
                                height: '2px',
                                background: 'rgba(255,255,255,0.6)',
                                borderRadius: '50%',
                                filter: 'blur(1px)',
                            }}
                        />
                    </div>

                    {/* Shadow cast by the ring onto the paper */}
                    <div
                        style={{
                            position: 'absolute',
                            top: `${topOffset + i * spacing + 12}px`,
                            left: '12px',
                            width: '28px',
                            height: '4px',
                            background: 'rgba(0,0,0,0.15)',
                            borderRadius: '50%',
                            filter: 'blur(3px)',
                            zIndex: 1,
                        }}
                    />
                </React.Fragment>
            ))}
        </div>
    );
}
