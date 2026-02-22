import React from 'react';

interface SpiralBindingProps {
    count?: number;
}

export function SpiralBinding({ count = 30 }: SpiralBindingProps) {
    const rings = Array.from({ length: count }, (_, i) => i);
    const spacing = 32;

    return (
        <div className="spiral-binding" style={{ width: '42px' }}>
            {/* Spiral strip background */}
            <div
                className="absolute left-0 top-0 bottom-0 w-10"
                style={{
                    background: 'linear-gradient(to right, #555 0%, #888 30%, #666 60%, #555 100%)',
                    borderRadius: '4px 0 0 4px',
                    boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.3), 2px 0 6px rgba(0,0,0,0.2)',
                }}
            />

            {/* Individual rings */}
            {rings.map(i => (
                <div
                    key={i}
                    className="spiral-ring"
                    style={{
                        top: `${20 + i * spacing}px`,
                        left: '7px',
                        width: '26px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '2.5px solid transparent',
                        background: `linear-gradient(180deg, #c0c0c0 0%, #909090 40%, #707070 100%)`,
                        boxShadow: `
              0 1px 3px rgba(0,0,0,0.4),
              inset 0 1px 1px rgba(255,255,255,0.3),
              0 -1px 2px rgba(0,0,0,0.2)
            `,
                    }}
                >
                    {/* Metal shine effect */}
                    <div
                        className="absolute top-0 left-1/4 w-1/2 h-1/3 rounded-full"
                        style={{
                            background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
                        }}
                    />
                </div>
            ))}
        </div>
    );
}
