import React, { useState, useEffect } from 'react';
import { generateScene } from '../services/imagenService';

const introSlides = [
    {
        text: "In the beginning, there were two: The Architect, who gave form to the void, and the Weaver, who gave it life. Their harmony was the song of existence.",
        imagePrompt: "Epic fantasy concept art, atmospheric lighting, detailed, painterly style, wide angle. Two cosmic beings in harmony. One, a being of crystalline light and sharp angles, the other a swirling entity of nebulous color and soft curves. They float in a serene, star-filled void, creating galaxies together."
    },
    {
        text: "But their song turned to discord. The Architect sought perfect, unyielding order. The Weaver craved wild, untamed change. Their conflict was a war that tore the fabric of reality.",
        imagePrompt: "Epic fantasy concept art, atmospheric lighting, detailed, painterly style, wide angle. The two cosmic beings now fighting, clashing in a cataclysm of shattering stars and collapsing nebulae. One fires beams of hard light, the other unleashes tendrils of dark matter. The universe is breaking apart. Epic scale, fantasy art."
    },
    {
        text: "In their final, terrible clash, all that was... was unmade. The song of existence ended, leaving only a silent, formless chaos. An echo of potential.",
        imagePrompt: "Epic fantasy concept art, atmospheric lighting, detailed, painterly style, wide angle. A total void of swirling, chaotic purple and black energy. In the absolute center, a single, tiny, brilliant spark of light, like a lone surviving star. The aftermath of cosmic destruction. Epic scale, abstract."
    },
    {
        text: "You are that echo. A nascent will, born from the ruins of what was. A voice, ancient and weary, now whispers from the chaos, its origin unknown... 'The page is blank. The Word is yours. Speak. Create.'",
        imagePrompt: "Epic fantasy concept art, atmospheric lighting, detailed, painterly style, wide angle. A close-up on a combined, ambiguous face, half-crystalline light, half-shadowy nebula, whispering to a single point of light that represents the player. The background is a formless, chaotic void."
    }
];

interface IntroProps {
    onFinish: () => void;
}

const Intro: React.FC<IntroProps> = ({ onFinish }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [backgrounds, setBackgrounds] = useState<(string | null)[]>(new Array(introSlides.length).fill(null));
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const generateIntroImages = async () => {
            setIsLoading(true);
            const imageUrls: (string | null)[] = [];
            for (const slide of introSlides) {
                const imageUrl = await generateScene(slide.imagePrompt);
                imageUrls.push(imageUrl);
            }
            setBackgrounds(imageUrls);
            setIsLoading(false);
        };
        generateIntroImages();
    }, []);


    const nextSlide = () => {
        if (currentSlide < introSlides.length - 1) {
            setCurrentSlide(currentSlide + 1);
        } else {
            onFinish();
        }
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col items-center justify-center p-4">
                 <div className="w-24 h-24 border-8 border-dashed rounded-full animate-spin border-violet-500"></div>
                 <p className="mt-8 text-violet-300 font-major-mono text-2xl tracking-widest">Forging the epic...</p>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 bg-slate-900 z-50">
            {/* Fullscreen Background Image Container */}
            <div className="absolute inset-0">
                {introSlides.map((slide, index) => (
                    <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                        <div 
                            className="absolute inset-0 bg-cover bg-center"
                            style={{ backgroundImage: backgrounds[index] ? `url(${backgrounds[index]})` : ''}}
                        ></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
                    </div>
                ))}
            </div>

            {/* Overlay for text and buttons */}
            <div className="relative z-10 flex flex-col items-center justify-end h-full p-4">
                <div className="text-center text-slate-200 p-8 mb-24">
                    <p className="text-xl lg:text-2xl font-serif max-w-3xl mx-auto slide-active" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.8)' }}>
                        {introSlides[currentSlide].text}
                    </p>
                </div>
                
                <div className="absolute bottom-10">
                    {currentSlide < introSlides.length - 1 ? (
                        <button onClick={nextSlide} className="px-8 py-3 bg-violet-600 text-white font-bold rounded-lg hover:bg-violet-500 transition-colors text-lg font-roboto-mono shadow-lg">Next</button>
                    ) : (
                        <button onClick={onFinish} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-colors text-lg font-roboto-mono shadow-lg">Answer the Call</button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Intro;