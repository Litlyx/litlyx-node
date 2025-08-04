import type { LitlyxEventOptions, LitlyxSettings } from "./types.d.ts";
import fetch from 'node-fetch';

/**
 * Represents a class with functionalities for analytics integration, session management, and event tracking.
 */
class Litlyx {

    private workspace_id?: string;
    private settings?: Required<LitlyxSettings>;
    private initialized: boolean = false;

    public createInstance() {
        return new Litlyx();
    }

    /**
     * Initializes the analytics with workspace ID and optional settings.
     * @param {string} workspace_id - The workspace identifier.
     * @param {Settings} [settings] - Optional settings for initialization.
     */
    init(workspace_id: string, settings?: LitlyxSettings) {
        if (this.initialized) return console.warn('Already initialized');

        if (settings?.debug) console.log('INIT');

        this.initialized = true;
        this.workspace_id = workspace_id;

        this.settings = {
            debug: false,
            server: {
                host: 'broker.litlyx.com', port: 443, secure: true
            },
            ...settings
        }
    }

    /**
     * 
     * @param {string} name - Name of the event to log
     * @param {EventOptions} options - Optional: push options
     */
    public async event(name: string, options?: LitlyxEventOptions) {

        if (!this.initialized) return console.error('Not initialized');
        if (!this.workspace_id) return console.error('workspace_id is required');
        if (!this.settings) return console.error('You must call init before pushing');

        const metadata = options?.metadata ? JSON.stringify(options.metadata) : undefined;

        await this.sendRequest(this.workspace_id, '/event', {
            name,
            metadata,
            website: 'SERVER_SIDE',
            userAgent: 'SERVER_SIDE'
        });

    }

    private sendRequest(workspace_id: string, endpoint: string, body: Record<string, any>) {
        const serverSettings = this.settings?.server;
        if (!serverSettings) return;
        const protocol = serverSettings.secure ? 'https' : 'http';
        const url = `${protocol}://${serverSettings.host}:${serverSettings.port}${endpoint}`
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...body, pid: workspace_id })
        }).catch((ex: any) => {
            console.error('ERROR PUSHING', ex);
        });
    }


}

/**
 * Singleton instance of Litlyx, accessible for import and use in other files.
 */
export const Lit = new Litlyx();