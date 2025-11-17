import React from 'react';
import { render, screen } from '@testing-library/react';

import ChatPage from '@/app/chat/page';

jest.mock('next/navigation', () => ({
    useRouter: () => ({
        replace: jest.fn(),
    }),
}));

jest.mock('@/lib/auth', () => ({
    getToken: () => null,
}));

jest.mock('@/lib/chat', () => ({
    listConversations: jest.fn().mockResolvedValue([]),
    loadConversation: jest.fn(),
    sendChatMessage: jest.fn(),
}));

describe('ChatPage', () => {
    it('shows loading state when checking auth', () => {
        render(<ChatPage />);

        expect(
            screen.getByText(/loading chat\.+/i),
        ).toBeInTheDocument();
    });
});
