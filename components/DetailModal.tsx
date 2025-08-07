import React, { useEffect, useRef } from 'react';
import type { ModalItem } from '../App';

interface DetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: ModalItem | null;
}

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-violet-400"></div>
    </div>
);

const DetailModal: React.FC<DetailModalProps> = ({ isOpen, onClose, item }) => {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            modalRef.current?.focus();
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);


    if (!isOpen || !item) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 transition-opacity duration-300"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div
                ref={modalRef}
                tabIndex={-1}
                onClick={e => e.stopPropagation()}
                className="relative w-full max-w-lg bg-slate-900/80 backdrop-blur-lg border-2 border-slate-700 rounded-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden focus:outline-none animate-fade-in-up"
            >
                <div className="flex-shrink-0 w-full h-64 bg-slate-800 border-b-2 border-slate-700">
                    {item.imageIsLoading ? <LoadingSpinner /> : item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : <div className="w-full h-full flex items-center justify-center text-slate-500">No Image</div>}
                </div>

                <div className="p-6 overflow-y-auto">
                    <h2 id="modal-title" className="font-cinzel text-3xl text-violet-200 tracking-widest mb-4">{item.name}</h2>
                    <p className="text-slate-300 font-serif whitespace-pre-wrap text-lg leading-relaxed">{item.description}</p>
                </div>

                <button 
                    onClick={onClose}
                    className="absolute top-3 right-3 text-slate-500 hover:text-white transition-colors"
                    aria-label="Close detail view"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default DetailModal;
