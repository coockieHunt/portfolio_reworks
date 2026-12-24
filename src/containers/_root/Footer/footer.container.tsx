import { useState, useEffect, useRef, JSX } from 'react';
// style
import * as Footer from './footer.style';
// components
import { IconButton } from '@/components/Button/IconButton';
import { LogoComponent } from '@/components/Logo/Logo.components';
import { LegalNoticeContent } from '../LegalNotice/LegalNotice.container';
// icon
import { ChevronDown, Image } from 'lucide-react';
import { FaGithub as Github, FaLinkedin as Linkedin } from 'react-icons/fa';
// url
import { URL } from '@/data';
// utils
import { launchEasterEgg } from '@/utils/rb';

const SCROLL_DELAY = 500;
export const FooterContainer = ({ id }): JSX.Element => {
    const [legalOpen, setLegalOpen] = useState(false);
    const legalContentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!legalOpen) return;
        let observer: IntersectionObserver | null = null;
        const timer = setTimeout(() => {
            if (legalContentRef.current) {
                const rect = legalContentRef.current.getBoundingClientRect();
                const offset = 200;

                window.scrollTo({
                    top: window.scrollY + rect.top - offset,
                    behavior: 'smooth',
                });

                observer = new IntersectionObserver(
                    ([entry]) => {
                        if (!entry.isIntersecting) {
                            setLegalOpen(false);
                        }
                    },
                    { threshold: 0 },
                );

                observer.observe(legalContentRef.current);
            }
        }, SCROLL_DELAY);

        return () => {
            clearTimeout(timer);
            observer?.disconnect();
        };
    }, [legalOpen]);

    const handleSecretClick = () => {
        launchEasterEgg();

        const notification = document.createElement('div');
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#000',
            color: '#00ff41',
            padding: '15px 25px',
            borderRadius: '5px',
            border: '1px solid #00ff41',
            fontFamily: 'monospace',
            fontSize: '13px',
            zIndex: '10000',
            boxShadow: '0 0 15px #00ff41',
            textAlign: 'center',
        });
        notification.innerHTML = `<div style="font-weight:bold;margin-bottom:5px">> SYSTEM_OVERRIDE</div><div>DECRYPTOR ACTIVATED. Wake up, developer... Check your F12 console.</div>`;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.transition = 'opacity 0.5s';
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 500);
        }, 5000);
    };

    const handleToggleLegal = () => {
        setLegalOpen((prev) => !prev);
    };

    return (
        <Footer.Container id={id}>
            <Footer.Aurora />
            <div className="content-wrapper">
                <div className="header-text">
                    <h3 className="catch">
                        <div className="left">
                            <span className="creative">Creative</span> <br />
                            <span className="font_code indus">industry</span>
                        </div>

                        <div className="right">
                            <LogoComponent
                                version="animated"
                                style={{ maxWidth: '60px', height: 'auto' }}
                            />
                        </div>
                    </h3>
                </div>

                <div className="josbnfgbhibc">
                    <p
                        onClick={handleSecretClick}
                        style={{ cursor: 'pointer' }}
                        role="button"
                        tabIndex={0}
                        aria-label="Accéder à l'easter egg du footer"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSecretClick();
                            }
                        }}
                    >
                        [ Le footer contient la réponse. Ou peut-être pas. Un
                        seul moyen de savoir... ]
                    </p>
                </div>

                <Footer.BottomBar>
                    <div className="copyright">
                        <p>
                            © {new Date().getFullYear()} Jonathan. All Rights
                            Reserved.
                        </p>
                    </div>

                    <div className="social-links">
                        <IconButton
                            icon={<Github />}
                            iconSize={'1.5rem'}
                            to={URL.github}
                            ariaLabel={'GitHub'}
                        />
                        <IconButton
                            icon={<Linkedin />}
                            iconSize={'1.5rem'}
                            to={URL.linkedin}
                            ariaLabel={'LinkedIn'}
                        />
                        <IconButton
                            icon={<Image />}
                            iconSize={'1.5rem'}
                            to={URL.DeviantArt}
                            ariaLabel={'DeviantArt'}
                        />
                    </div>

                    <div className="legal-links">
                        <Footer.BackToTop
                            onClick={() =>
                                window.scrollTo({ top: 0, behavior: 'smooth' })
                            }
                            className="backToTop"
                            aria-label="retour en haut de page"
                        >
                            Retour haut de page
                        </Footer.BackToTop>

                        <button
                            onClick={handleToggleLegal}
                            aria-expanded={legalOpen}
                            aria-controls="legal-content"
                            id="footer-legal"
                            aria-label={legalOpen ? 'Masquer les mentions légales' : 'Afficher les mentions légales'}
                        >
                            Mentions Légales{' '}
                            <ChevronDown
                                className={legalOpen ? 'opened' : ''}
                                aria-hidden="true"
                                focusable={false}
                            />
                        </button>
                    </div>
                </Footer.BottomBar>

                <Footer.LegalContent
                    id="legal-content"
                    className={legalOpen ? 'open' : 'closed'}
                    ref={legalContentRef}
                >
                    <LegalNoticeContent />

                    <Footer.BackToTop
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                        }
                        className="backToTop"
                        aria-label="retour en haut de page"
                    >
                        Retour haut de page
                    </Footer.BackToTop>
                </Footer.LegalContent>
            </div>
        </Footer.Container>
    );
};
