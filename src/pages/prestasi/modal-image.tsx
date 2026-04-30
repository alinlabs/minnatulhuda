import React, { useEffect } from 'react';
import { Icons } from '../unit/shared';

interface ImageViewModalProps {
    imageUrl: string | null;
    onClose: () => void;
}

export const ImageViewModal: React.FC<ImageViewModalProps> = ({ imageUrl, onClose }) => {
    useEffect(() => {
        if (imageUrl) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [imageUrl]);

    if (!imageUrl) return null;

    return (
        <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4" onClick={onClose}>
            <img 
                src={imageUrl} 
                alt="Full View" 
                className="max-w-full max-h-[90vh] object-contain rounded-lg animate-fade-in-zoom" 
                onClick={(e) => e.stopPropagation()} 
            />
            <button onClick={onClose} className="absolute top-4 right-4 text-white p-2">
                <Icons.close />
            </button>
        </div>
    );
};
