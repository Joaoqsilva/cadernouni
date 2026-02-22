import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { DrawingStroke } from '@/types';
import { generateId } from '@/lib/utils';

interface DrawingCanvasProps {
    pageId: string;
}

export function DrawingCanvas({ pageId }: DrawingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { pages, updatePage, drawingColor, penSize, drawingTool } = useAppStore();
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);
    const page = pages.find(p => p.id === pageId);

    const getPos = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top,
        };
    };

    const redraw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas || !page) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (const stroke of page.drawings) {
            if (stroke.points.length < 2) continue;
            ctx.beginPath();
            ctx.strokeStyle = stroke.tool === 'highlighter'
                ? stroke.color + '60'
                : stroke.color;
            ctx.lineWidth = stroke.width;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';

            ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
            for (let i = 1; i < stroke.points.length; i++) {
                const midX = (stroke.points[i - 1].x + stroke.points[i].x) / 2;
                const midY = (stroke.points[i - 1].y + stroke.points[i].y) / 2;
                ctx.quadraticCurveTo(stroke.points[i - 1].x, stroke.points[i - 1].y, midX, midY);
            }
            ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
    }, [page?.drawings]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const parent = canvas.parentElement;
        if (!parent) return;
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        redraw();
    }, [redraw]);

    useEffect(() => {
        redraw();
    }, [page?.drawings]);

    const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        setIsDrawing(true);
        const pos = getPos(e);
        setCurrentStroke([pos]);
    };

    const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        e.preventDefault();
        const pos = getPos(e);
        setCurrentStroke(prev => [...prev, pos]);

        // Live draw preview
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const points = [...currentStroke, pos];
        if (points.length < 2) return;

        ctx.beginPath();
        ctx.strokeStyle = drawingTool === 'highlighter' ? drawingColor + '60' :
            drawingTool === 'eraser' ? '#ffffff' : drawingColor;
        ctx.lineWidth = penSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalCompositeOperation = drawingTool === 'eraser' ? 'destination-out' : 'source-over';

        const p1 = points[points.length - 2];
        const p2 = points[points.length - 1];
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
    };

    const handleEnd = () => {
        if (!isDrawing || !page) return;
        setIsDrawing(false);

        if (currentStroke.length >= 2) {
            const stroke: DrawingStroke = {
                id: generateId(),
                points: currentStroke,
                color: drawingColor,
                width: penSize,
                tool: drawingTool === 'highlighter' ? 'highlighter' : drawingTool === 'eraser' ? 'eraser' : 'pen',
            };
            updatePage(pageId, { drawings: [...page.drawings, stroke] });
        }
        setCurrentStroke([]);
    };

    return (
        <canvas
            ref={canvasRef}
            className="drawing-canvas-overlay"
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            style={{
                cursor: drawingTool === 'eraser' ? 'cell' : 'crosshair',
            }}
        />
    );
}
