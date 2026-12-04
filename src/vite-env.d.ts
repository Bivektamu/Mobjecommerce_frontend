/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_DEV_URI: string
    readonly VITE_PROD_URI: string
    readonly VITE_GOOGLE_CLIENT_ID: string
    readonly VITE_STRIPE_PUBLISHABLE_KEY: string
    readonly VITE_GTM_ID: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
