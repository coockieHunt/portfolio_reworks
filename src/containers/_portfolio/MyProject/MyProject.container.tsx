import React, { useEffect, useState } from 'react';
import * as styled from './MyProject.style';
import { TitleTextComponent } from '@/components/Text/Text.component';
import { PaginatedGrid } from '@/components/PaginatedGrid/PaginatedGrid.component';
import { ControlsComponent } from '@/components/Controls/controls.component';
import { BuildPreview } from './Build/BuildPreview';
import { BuildGalery } from './Build/BuildGalery';
import { BuildTab } from './Build/BuildTab';
import { getProjectsOffset } from '@/api/service/projects.api';
import { getProxyUrl } from '@/utils/image';
import { InfoDataTextComponent } from '@/components/Text/Text.component';
import { SCREEN_SIZE } from '@/config';

import { IProject } from '../MyProject/interface/MyProject.interface';

const BuildProjectCardComponent: React.FC<IProject> = (project) => {
    const [CurrentTab, setCurrentTab] = useState<string>('preview');

    const style: React.CSSProperties = {
        gridColumnEnd: `span ${project.column || 1}`,
        gridRowEnd: `span ${project.row || 1}`,
    };

    if (project.gridPos) {
        style.gridColumnStart = project.gridPos.colStart;
        style.gridRowStart = project.gridPos.rowStart;
    }

    return (
        <styled.ProjectCard
            key={project.id}
            style={style}
            className={`project-card reduce-motion-component${project.favorite ? ' favorite' : ''}`}
        >
            <BuildTab
                project={project}
                currentTab={CurrentTab}
                setCurrentTab={setCurrentTab}
            />
            <div
                id={`panel-preview-${project.id}`}
                role="tabpanel"
                aria-labelledby={`tab-preview-${project.id}`}
                style={{ display: CurrentTab !== 'preview' ? 'none' : 'flex' }}
            >
                <BuildPreview project={project} />
            </div>
            {project.galery && project.galery.length > 0 && (
                <div
                    id={`panel-galerie-${project.id}`}
                    role="tabpanel"
                    aria-labelledby={`tab-galerie-${project.id}`}
                    style={{
                        display: CurrentTab !== 'galerie' ? 'none' : 'flex',
                    }}
                >
                    <BuildGalery project={project} />
                </div>
            )}
        </styled.ProjectCard>
    );
};

const BuildProjectCard = React.memo(BuildProjectCardComponent);

const mobileQuery = `(max-width: ${SCREEN_SIZE.mobile})`;
const mediumQuery = `(max-width: ${SCREEN_SIZE.projectGrid})`;

const getPageSize = () => {
    if (typeof window === 'undefined') return 3;
    if (window.matchMedia(mobileQuery).matches) return 1;
    if (window.matchMedia(mediumQuery).matches) return 2;
    return 3;
};

interface MyProjectContainerProps {
    id?: string;
}

export const MyProjectContainer: React.FC<MyProjectContainerProps> = ({
    id,
}) => {
    const [projects, setProjects] = useState<IProject[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [pageSize, setPageSize] = useState(getPageSize);
    const [firstItemIndex, setFirstItemIndex] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const currentPage = Math.min(Math.floor(firstItemIndex / pageSize) + 1, totalPages);

    useEffect(() => {
        const mobile = window.matchMedia(mobileQuery);
        const medium = window.matchMedia(mediumQuery);
        const updatePageSize = () => setPageSize(getPageSize());

        mobile.addEventListener('change', updatePageSize);
        medium.addEventListener('change', updatePageSize);
        updatePageSize();
        return () => {
            mobile.removeEventListener('change', updatePageSize);
            medium.removeEventListener('change', updatePageSize);
        };
    }, []);

    const mapApiProject = (project: any, index: number): IProject => {
        const gallery = Array.isArray(project.gallery) ? project.gallery : [];
        const resolvedGallery = gallery.map((imgId: string, imgIndex: number) => {
            return {
                img: getProxyUrl(String(imgId), { folder: 'portfolio' }),
                title: `Galerie image ${imgIndex + 1}`,
                alt: `Galerie image ${imgIndex + 1}`,
            };
        });

        const techStack = Array.isArray(project.stack)
            ? project.stack
            : typeof project.stack === 'string'
            ? project.stack.split(',').map((item: string) => item.trim()).filter(Boolean)
            : [];

        const title = project.title || `Projet ${index + 1}`;
        const tabName = project.tabName || 'project';

        return {
            id: project.id ?? `project-${index + 1}`,
            title,
            description: project.description,
            content: project.content,
            techStack,
            favorite: false,
            gitUrl: project.UrlGithub || null,
            webUrl: project.UrlProject || null,
            galery: resolvedGallery,
            fileName: `${tabName}.tsx`,
            column: 1,
            row: 1,
        } as IProject;
    };

    useEffect(() => {
        let isCurrent = true;
        const fetchProjects = async () => {
            setIsLoading(true);
            setHasError(false);

            try {
                const min = (currentPage - 1) * pageSize + 1;
                const max = currentPage * pageSize;
                const res = await getProjectsOffset(min, max);
                if (!isCurrent) return;
                const payload = Array.isArray(res?.data?.projects)
                    ? res.data.projects
                    : Array.isArray(res?.data?.data?.projects)
                    ? res.data.data.projects
                    : null;
                const meta = res?.data?.meta ?? res?.data?.data?.meta ?? null;

                if (!res || res?.error || !Array.isArray(payload)) {
                    setHasError(true);
                    setProjects([]);
                    setTotalCount(0);
                    return;
                }

                const count =
                    typeof meta?.total_count === 'number'
                        ? meta.total_count
                        : (currentPage - 1) * pageSize + payload.length;

                const mapped = payload.map(mapApiProject);
                setProjects(mapped);
                setTotalCount(count);
            } catch (err) {
                if (isCurrent) {
                    setHasError(true);
                    setProjects([]);
                    setTotalCount(0);
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        fetchProjects();
        return () => { isCurrent = false; };
    }, [currentPage, pageSize]);

    const handlePageChange = (pageIndex: number) => {
        if (pageIndex < 1 || pageIndex > totalPages) return;
        setFirstItemIndex((pageIndex - 1) * pageSize);
    };

    return (
        <styled.Container id={id}>
                <TitleTextComponent 
                    subtitle={'Un parti de'} 
                    subtitleOpacity={0.3}
                >
                    Mes projets
                </TitleTextComponent>
            <styled.ContentWrapper>
                <styled.CardsContainer>
                    {hasError ? (
                       <InfoDataTextComponent
                            StrongText="Erreur"
                            text="Impossible de charger les projets."
                            subtitle="Veuillez réessayer plus tard."
                        />
                    ) : isLoading ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem', textAlign: 'center' }}>
                            Chargement...
                        </div>
                    ) : projects.length === 0 ? (
                        <InfoDataTextComponent
                            StrongText="Oops!"
                            text="Aucun projet pour le moment."
                            subtitle='Essayer peut-être plus tard ?'
                        />
                    ) : (
                        <PaginatedGrid
                            items={projects.slice(0, pageSize)}
                            renderItem={BuildProjectCard}
                            gap_desktop={10}
                            gap_mobile={25}
                            hidePagination
                        />
                    )}
                </styled.CardsContainer>
                {!hasError && totalPages > 1 && (
                    <ControlsComponent
                        onPrev={() => handlePageChange(currentPage - 1)}
                        onNext={() => handlePageChange(currentPage + 1)}
                        isPrevDisabled={isLoading || currentPage === 1}
                        isNextDisabled={isLoading || currentPage === totalPages}
                        pageCount={totalPages}
                        activePage={currentPage - 1}
                        indicatorType="number"
                        size={"lg"}
                    />
                )}
            </styled.ContentWrapper>
        </styled.Container>
    );
};
