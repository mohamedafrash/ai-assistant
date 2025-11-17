import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import { AuthForm } from '@/components/auth-form';
import * as authModule from '@/lib/auth';

jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
}));

jest.mock('@/lib/auth');

describe('AuthForm', () => {
    it('renders login form', () => {
        render(<AuthForm mode="login" />);

        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /sign in/i }),
        ).toBeInTheDocument();
    });

    it('calls login on submit', async () => {
        const loginMock = jest
            .spyOn(authModule, 'login')
            .mockResolvedValue({
                token: 'test-token',
                user: {
                    id: '1',
                    email: 'test@example.com',
                    name: null,
                },
            } satisfies authModule.AuthResponse);

        render(<AuthForm mode="login" />);

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'test@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'password123' },
        });

        fireEvent.submit(
            screen.getByRole('button', { name: /sign in/i }).closest('form')!,
        );

        await waitFor(() => {
            expect(loginMock).toHaveBeenCalled();
        });
    });
});
