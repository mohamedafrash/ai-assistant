import React from 'react';
import { render, screen } from '@testing-library/react';

import WorkspacePage from '@/app/workspace/page';

jest.mock('next/navigation', () => ({
    useRouter: () => ({
        replace: jest.fn(),
    }),
}));

jest.mock('@/lib/auth', () => ({
    getToken: () => null,
}));

describe('WorkspacePage', () => {
    it('shows loading state when checking auth', () => {
        render(<WorkspacePage />);

        expect(
            screen.getByText(/loading workspace\.+/i),
        ).toBeInTheDocument();
    });
});
