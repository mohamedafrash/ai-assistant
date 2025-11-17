import React from 'react';
import { render, screen } from '@testing-library/react';

import DashboardPage from '@/app/dashboard/page';

jest.mock('next/navigation', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
    }),
}));

jest.mock('@/lib/auth', () => ({
    getToken: () => 'test-token',
}));

jest.mock('@/lib/variables', () => ({
    getVariableStats: jest.fn().mockResolvedValue({
        totalVariables: 0,
        totalFormulasWithVariables: 0,
        topVariables: [],
    }),
    listVariables: jest.fn().mockResolvedValue([]),
    getVariablesExcelDownloadUrl: jest.fn(() => 'http://localhost/csv'),
    getVariablesPdfDownloadUrl: jest.fn(() => 'http://localhost/pdf'),
    getVariableDetail: jest.fn(),
}));

describe('DashboardPage', () => {
    it('renders export buttons', () => {
        render(<DashboardPage />);

        expect(
            screen.getByRole('button', { name: /export csv \(excel\)/i }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /export pdf/i }),
        ).toBeInTheDocument();
    });
});
