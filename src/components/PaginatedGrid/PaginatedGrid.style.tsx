import styled from 'styled-components';
import { SCREEN_SIZE } from '../../config.js';

export interface IGridContainerProps {
    $gap?: number;
    $gapMobile?: number;
}

export const ListContainer = styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
    height: auto;
    flex: 1;
`;

export const GridContainer = styled.div<IGridContainerProps>`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(calc((100% - ${({ $gap }) => ($gap ?? 20) * 2}px) / 3), 1fr));
    gap: ${({ $gap }) => ($gap ?? 20)}px;
    width: 100%;

    @media (max-width: ${SCREEN_SIZE.projectGrid}) {
        grid-template-columns: repeat(auto-fit, minmax(calc((100% - ${({ $gap }) => $gap ?? 20}px) / 2), 1fr));
    }

    @media (max-width: ${SCREEN_SIZE.mobile}) {
        grid-template-columns: minmax(0, 1fr);
        gap: ${({ $gapMobile, $gap }) => ($gapMobile ?? $gap ?? 20)}px;
    }
`;

export const PaginationContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 15px;
    margin-top: 20px;

    & span {
        font-size: 1.1em;
        cursor: pointer;
        border-radius: 5px;
        transition: all 0.3s ease;
        padding: 5px 10px;

        &.active-page {
            font-weight: bold;
        }
    }
`;
