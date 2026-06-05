import { useState, useEffect, useCallback, useRef } from 'react';

interface MousePosition {
  x: number;
  y: number;
  deltaX: number;
  deltaY: number;
}

export function useMouseMove(throttleMs: number = 16) {
  const [mousePos, setMousePos] = useState<MousePosition>({
    x: 0,
    y: 0,
    deltaX: 0,
    deltaY: 0,
  });
  
  const lastPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const throttleTimer = useRef<NodeJS.Timeout | null>(null);

  const updateMousePos = useCallback((e: MouseEvent) => {
    const newX = e.clientX - window.innerWidth / 2;
    const newY = e.clientY - window.innerHeight / 2;
    
    setMousePos({
      x: newX,
      y: newY,
      deltaX: newX - lastPos.current.x,
      deltaY: newY - lastPos.current.y,
    });
    
    lastPos.current = { x: newX, y: newY };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (throttleMs > 0) {
        if (throttleTimer.current) return;
        
        throttleTimer.current = setTimeout(() => {
          updateMousePos(e);
          throttleTimer.current = null;
        }, throttleMs);
      } else {
        updateMousePos(e);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (throttleTimer.current) {
        clearTimeout(throttleTimer.current);
      }
    };
  }, [updateMousePos, throttleMs]);

  return mousePos;
}

export function useMouseMoveSimple() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return mousePos;
}

export function useMouseParallax(intensity: number = 50) {
  const { x, y, deltaX, deltaY } = useMouseMove();
  
  return {
    transformX: (x * intensity) / window.innerWidth,
    transformY: (y * intensity) / window.innerHeight,
    rotateX: (y / window.innerHeight) * intensity * 0.1,
    rotateY: (x / window.innerWidth) * intensity * 0.1,
    velocityX: deltaX * 0.5,
    velocityY: deltaY * 0.5,
  };
}

export function useMouseFollow<T extends HTMLElement>(options: {
  scale?: number;
  speed?: number;
  radius?: number;
} = {}) {
  const { scale = 1.1, speed = 0.1, radius = 100 } = options;
  const elementRef = useRef<T>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const targetPosition = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number>();

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      if (distance < radius) {
        setIsHovered(true);
        targetPosition.current = {
          x: deltaX * 0.3,
          y: deltaY * 0.3,
        };
      } else {
        setIsHovered(false);
        targetPosition.current = { x: 0, y: 0 };
      }
    };

    const animate = () => {
      setPosition(prev => ({
        x: prev.x + (targetPosition.current.x - prev.x) * speed,
        y: prev.y + (targetPosition.current.y - prev.y) * speed,
      }));
      animationFrame.current = requestAnimationFrame(animate);
    };

    animate();
    element.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [speed, radius]);

  return {
    ref: elementRef,
    position,
    isHovered,
    scale: isHovered ? scale : 1,
  };
}
