"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lit = void 0;
const node_fetch_1 = __importDefault(require("node-fetch"));
/**
 * Represents a class with functionalities for analytics integration, session management, and event tracking.
 */
class Litlyx {
    workspace_id;
    settings;
    initialized = false;
    createInstance() {
        return new Litlyx();
    }
    /**
     * Initializes the analytics with workspace ID and optional settings.
     * @param {string} workspace_id - The workspace identifier.
     * @param {Settings} [settings] - Optional settings for initialization.
     */
    init(workspace_id, settings) {
        if (this.initialized)
            return console.warn('Already initialized');
        if (settings?.debug)
            console.log('INIT');
        this.initialized = true;
        this.workspace_id = workspace_id;
        this.settings = {
            debug: false,
            server: {
                host: 'broker.litlyx.com', port: 443, secure: true
            },
            ...settings
        };
    }
    /**
     *
     * @param {string} name - Name of the event to log
     * @param {EventOptions} options - Optional: push options
     */
    async event(name, options) {
        if (!this.initialized)
            return console.error('Not initialized');
        if (!this.workspace_id)
            return console.error('workspace_id is required');
        if (!this.settings)
            return console.error('You must call init before pushing');
        const metadata = options?.metadata ? JSON.stringify(options.metadata) : undefined;
        await this.sendRequest(this.workspace_id, '/event', {
            name,
            metadata,
            website: 'SERVER_SIDE',
            userAgent: 'SERVER_SIDE'
        });
    }
    sendRequest(workspace_id, endpoint, body) {
        const serverSettings = this.settings?.server;
        if (!serverSettings)
            return;
        const protocol = serverSettings.secure ? 'https' : 'http';
        const url = `${protocol}://${serverSettings.host}:${serverSettings.port}${endpoint}`;
        (0, node_fetch_1.default)(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...body, pid: workspace_id })
        }).catch((ex) => {
            console.error('ERROR PUSHING', ex);
        });
    }
}
/**
 * Singleton instance of Litlyx, accessible for import and use in other files.
 */
exports.Lit = new Litlyx();
