import React, {
    createContext,
    useContext,
    useState,
    useMemo,
    useCallback,
    useEffect,
} from 'react';
import { COLOR_SETTING } from '../config';
import {
    ISettingContext,
    ISettingProviderProps,
    ISettings,
} from './interface/Setting.interface';

type ThemeKey = keyof typeof COLOR_SETTING;
type StoredSettings = ISettings & { reducedMotionOverride: boolean | null };
const SettingContext = createContext<ISettingContext | undefined>(undefined);

export const useSettingContext = (): ISettingContext => {
    const context = useContext(SettingContext);
    if (!context) {
        throw new Error(
            'useSettingContext must be used within SettingProvider',
        );
    }
    return context;
};

const DEFAULT_SETTINGS: ISettings = {
    theme: 'default',
    light: 'dark',
    highContrast: false,
    reducedMotion: false,
    openDyslexic: false,
};

export const SettingProvider: React.FC<ISettingProviderProps> = ({
    children,
}) => {
    const [settings, setSettings] = useState<StoredSettings>(() => {
        if (typeof window !== 'undefined') {
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const defaults = {
                ...DEFAULT_SETTINGS,
                reducedMotion: prefersReduced,
                reducedMotionOverride: null,
            };
            const savedSettings = localStorage.getItem('app-settings');
            if (savedSettings) {
                try {
                    const saved: unknown = JSON.parse(savedSettings);
                    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
                        const values = saved as Record<string, unknown>;
                        const validTheme = typeof values.theme === 'string'
                            && Object.prototype.hasOwnProperty.call(COLOR_SETTING, values.theme);

                        if (!validTheme) {
                            console.warn('Thème enregistré invalide, retour au thème par défaut');
                        }

                        const reducedMotionOverride = typeof values.reducedMotionOverride === 'boolean'
                            ? values.reducedMotionOverride : null;

                        return {
                            theme: validTheme ? values.theme as ThemeKey : defaults.theme,
                            light: values.light === 'light' || values.light === 'dark'
                                ? values.light : defaults.light,
                            highContrast: typeof values.highContrast === 'boolean'
                                ? values.highContrast : defaults.highContrast,
                            reducedMotion: reducedMotionOverride ?? prefersReduced,
                            reducedMotionOverride,
                            openDyslexic: typeof values.openDyslexic === 'boolean'
                                ? values.openDyslexic : defaults.openDyslexic,
                        };
                    }
                    console.warn('Paramètres enregistrés invalides, retour aux valeurs par défaut');
                } catch (e) {
                    console.error('Erreur lecture settings', e);
                }
            }
            return defaults;
        }
        return { ...DEFAULT_SETTINGS, reducedMotionOverride: null };
    });

    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updatePreference = () => {
            setSettings((prev) => (
                prev.reducedMotionOverride === null && prev.reducedMotion !== preference.matches
                    ? { ...prev, reducedMotion: preference.matches }
                    : prev
            ));
        };

        preference.addEventListener('change', updatePreference);
        updatePreference();
        return () => preference.removeEventListener('change', updatePreference);
    }, []);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('app-settings', JSON.stringify(settings));

            const root = document.documentElement;

            root.classList.remove('light', 'dark');
            root.classList.add(settings.light);

            root.setAttribute('data-theme', settings.theme);

            //global class for config
            if (settings.highContrast) {
                root.classList.add('high-contrast');
            } else {
                root.classList.remove('high-contrast');
            }

            if (settings.reducedMotion) {
                root.classList.add('reduced-motion');
            } else {
                root.classList.remove('reduced-motion');
            }

            if (settings.openDyslexic) {
                root.classList.add('open-dyslexic');
            } else {
                root.classList.remove('open-dyslexic');
            }
        }
    }, [settings]);

    useEffect(() => {
        if (!settings.openDyslexic) return;

        import('@fontsource/opendyslexic/index.css').catch((error) => {
            console.error('Erreur chargement police OpenDyslexic', error);
        });
    }, [settings.openDyslexic]);


    // change

    const changeTheme = useCallback((theme: ThemeKey): void => {
        setSettings((prev) => ({ ...prev, theme }));
    }, []);

    const changeLight = useCallback((light: string): void => {
        setSettings((prev) => ({ ...prev, light }));
    }, []);

    const changeHighContrast = useCallback((highContrast: boolean): void => {
        setSettings((prev) => ({ ...prev, highContrast }));
    }, []);

    const changeReducedMotion = useCallback((reducedMotion: boolean): void => {
        setSettings((prev) => ({ ...prev, reducedMotion, reducedMotionOverride: reducedMotion }));
    }, []);

    const changeOpenDyslexic = useCallback((openDyslexic: boolean): void => {
        setSettings((prev) => ({ ...prev, openDyslexic }));
    }, []);

    const value = useMemo(
        () => ({
            settings,
            changeTheme,
            changeLight,
            changeHighContrast,
            changeReducedMotion,
            changeOpenDyslexic
        }),
        [settings, changeTheme, changeLight, changeHighContrast, changeReducedMotion, changeOpenDyslexic],
    );

    return (
        <SettingContext.Provider value={value}>
            {children}
        </SettingContext.Provider>
    );
};
