/// <reference types="vite/client" />

interface Window {
    Offsprint: {
        open: () => void;
        close: () => void;
        identify: (userId: string, metadata?: Record<string, any>) => void;
    }
    FEEDBACK_CONFIG?: {
        project_id: string;
        external_user_id?: string;
        additional_info?: Record<string, any>;
        hide_default_button?: boolean;
    }
}
