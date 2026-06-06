import {create} from 'zustand';
import {authFetch, callBuilder as apiCallBuilder} from './builderApi';
import type {
    CardEntry,
    SuitEntry,
    MemberEntry,
    NaviVoiceEntry,
    UserInfo,
    BackgroundEntry,
    ModalConfig,
    StoryEntry,
} from './types';

const BASE_USER = '/webui/user';
const B = (path: string) => `${BASE_USER}/${path}`;

export interface DataEntry<T> {
    data: T;
    loading: boolean;
    error: string | null;
}

function emptyEntry<T>(initial: T): DataEntry<T> {
    return {data: initial, loading: false, error: null};
}

type DataKey =
    | 'cards'
    | 'suits'
    | 'members'
    | 'voices'
    | 'main_story_chapters'
    | 'member_story_chapters'
    | 'event_story_chapters'
    | 'userInfo'
    | 'backgrounds';

interface FetchConfig {
    endpoint: string;
    params?: Record<string, string>;
}

const PLATFORM = import.meta.env.VITE_PLATFORM ?? 'a';

const FETCH_CONFIG: Record<DataKey, FetchConfig> = {
    cards: {endpoint: B('card'), params: {l: 'en'}},
    suits: {endpoint: B('suit'), params: {l: 'en'}},
    members: {endpoint: B('member'), params: {l: 'en'}},
    voices: {endpoint: B('voice'), params: {l: 'en'}},
    main_story_chapters: {endpoint: B('list_main_story'), params: {l: 'en'}},
    member_story_chapters: {endpoint: B('list_member_story'), params: {l: 'en'}},
    event_story_chapters: {endpoint: B('list_event_story'), params: {l: 'en'}},
    userInfo: {endpoint: B('info'), params: {}},
    backgrounds: {endpoint: B('background'), params: {l: 'en'}},
};

interface DataSlice {
    cards: DataEntry<CardEntry[]>;
    suits: DataEntry<SuitEntry[]>;
    members: DataEntry<MemberEntry[]>;
    voices: DataEntry<NaviVoiceEntry[]>;
    main_story_chapters: DataEntry<StoryEntry[]>;
    member_story_chapters: DataEntry<StoryEntry[]>;
    event_story_chapters: DataEntry<StoryEntry[]>;
    userInfo: DataEntry<UserInfo | null>;
    backgrounds: DataEntry<BackgroundEntry[]>;

    locale: string;
    setLocale: (locale: string) => void;

    /** POST to a builder endpoint, injecting current locale and platform. */
    callBuilder: (endpoint: string, body?: object) => Promise<string>;
    /** Fetch a single data key. */
    refetch: (key: DataKey) => void;
    /** Fetch all data keys in parallel. */
    fetchAll: () => void;
}

interface Toast {
    open: boolean;
    message: string;
    severity: 'success' | 'error';
}

interface UISlice {
    modal: ModalConfig | null;
    toast: Toast;

    openModal: (cfg: ModalConfig) => void;
    closeModal: (cancel: boolean) => void;
    showToast: (message: string, severity?: 'success' | 'error') => void;
    hideToast: () => void;
}

type BuilderStore = DataSlice & UISlice;

export const useBuilderStore = create<BuilderStore>((set, get) => {
    // Generic fetch action for a single key
    function refetch(key: DataKey) {
        const {endpoint, params = {}} = FETCH_CONFIG[key];
        const locale = get().locale;
        const mergedParams = 'l' in params
            ? {...params, l: locale, p: PLATFORM}
            : {...params, p: PLATFORM};
        set(state => ({
            [key]: {...state[key as keyof DataSlice] as DataEntry<unknown>, loading: true, error: null},
        }));
        authFetch(endpoint, mergedParams)
            .then(data => set({[key]: {data, loading: false, error: null}}))
            .catch((e: unknown) => {
                const error = e instanceof Error ? e.message : 'Failed to load';
                set(state => ({
                    [key]: {...(state[key as keyof DataSlice] as DataEntry<unknown>), loading: false, error},
                }));
            });
    }

    return {
        cards: emptyEntry<CardEntry[]>([]),
        suits: emptyEntry<SuitEntry[]>([]),
        members: emptyEntry<MemberEntry[]>([]),
        voices: emptyEntry<NaviVoiceEntry[]>([]),
        main_story_chapters: emptyEntry<StoryEntry[]>([]),
        member_story_chapters: emptyEntry<StoryEntry[]>([]),
        event_story_chapters: emptyEntry<StoryEntry[]>([]),
        userInfo: emptyEntry<UserInfo | null>(null),
        backgrounds: emptyEntry<BackgroundEntry[]>([]),

        locale: 'en',
        setLocale(locale: string) {
            set({locale});
            get().fetchAll();
        },

        callBuilder(endpoint: string, body: object = {}) {
            const {locale} = get();
            return apiCallBuilder(endpoint, body, {l: locale, p: PLATFORM});
        },

        refetch,
        fetchAll() {
            const keys: DataKey[] = ['cards', 'suits', 'members', 'voices', 'main_story_chapters', 'member_story_chapters', 'event_story_chapters', 'userInfo', 'backgrounds'];
            for (const key of keys) refetch(key);
        },

        modal: null,
        toast: {open: false, message: '', severity: 'success'},

        openModal(cfg) {
            set({modal: cfg});
        },
        closeModal(cancel) {
            set({modal: null});
            if (!cancel) {
                get().showToast('Done!', 'success');
            }
        },
        showToast(message, severity = 'success') {
            set({toast: {open: true, message, severity}});
        },
        hideToast() {
            set(state => ({toast: {...state.toast, open: false}}));
        },
    };
});

export const selectCards = (s: BuilderStore) => s.cards;
export const selectSuits = (s: BuilderStore) => s.suits;
export const selectMembers = (s: BuilderStore) => s.members;
export const selectVoices = (s: BuilderStore) => s.voices;
export const selectUserInfo = (s: BuilderStore) => s.userInfo;
export const selectBackgrounds = (s: BuilderStore) => s.backgrounds;
export const selectModal = (s: BuilderStore) => s.modal;
export const selectToast = (s: BuilderStore) => s.toast;

export type {DataKey};
