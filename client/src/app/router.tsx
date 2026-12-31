import {
    createBrowserRouter,
    createMemoryRouter,
    type RouteObject,
} from 'react-router-dom'
import { AuthPage } from '../pages/AuthPage'
import { HomePage } from '../pages/HomePage'
import { HousePage } from '../pages/HousePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RoomDetailsPage } from '../pages/RoomDetailsPage'
import { RoomsPage } from '../pages/RoomsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { StepPage } from '../pages/StepPage'
import { WarrantiesPage } from '../pages/WarrantiesPage'
import { AppLayout } from './AppLayout'
import { isPreview } from './mode'

const routes: RouteObject[] = [
    { index: true, element: <HomePage /> },
    { path: 'auth', element: <AuthPage /> },
    {
        element: <AppLayout />,
        children: [
            { path: 'dashboard', element: <HousePage /> },
            { path: 'rooms', element: <RoomsPage /> },
            { path: 'rooms/:roomId', element: <RoomDetailsPage /> },
            { path: 'palier', element: <StepPage /> },
            { path: 'garanties', element: <WarrantiesPage /> },
            { path: 'settings', element: <SettingsPage /> },
        ],
    },
    { path: '*', element: <NotFoundPage /> },
]

export const router = isPreview
    ? createMemoryRouter(routes)
    : createBrowserRouter(routes)
